import { describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cmdRecall, cmdRemember, cmdStats, runCli, withMemory } from "@oh-my-pi/pi-mnemopi/cli";
import { BeamMemory } from "@oh-my-pi/pi-mnemopi/core/beam";
import {
	type ResolvedMnemopiRuntimeOptions,
	withMnemopiRuntimeOptions,
} from "@oh-my-pi/pi-mnemopi/core/runtime-options";
import { TempDir } from "@oh-my-pi/pi-utils";
import { capture as captureContext, owned } from "./helpers/Umnemopi1";

function tempRoot(): string {
	return mkdtempSync(join(tmpdir(), "mnemopi-ts-cli-"));
}

function capture() {
	let stdout = "";
	let stderr = "";
	return {
		context(dataDir: string) {
			return {
				dataDir,
				stdout: { write: (data: string) => (stdout += data) },
				stderr: { write: (data: string) => (stderr += data) },
			};
		},
		get stdout() {
			return stdout;
		},
		get stderr() {
			return stderr;
		},
	};
}

/** Deterministic embedding provider: "alpha" texts map to `[1, 0, 0, 0]`, everything else to `[0, 0, 0, 1]`. */
function fakeProvider() {
	let callCount = 0;
	const provider = {
		// fastembed shape: async generator yielding batches of rows.
		async *embed(texts: readonly string[]) {
			callCount += 1;
			yield texts.map(text => (text.toLowerCase().includes("alpha") ? [1, 0, 0, 0] : [0, 0, 0, 1]));
		},
	};
	return { provider, calls: () => callCount };
}

function readEmbeddingRows(dbPath: string): { memory_id: string; embedding_json: string }[] {
	const fresh = new BeamMemory({ dbPath });
	try {
		return fresh.db.query("SELECT memory_id, embedding_json FROM memory_embeddings").all() as {
			memory_id: string;
			embedding_json: string;
		}[];
	} finally {
		fresh.close();
	}
}

describe("CLI command handlers", () => {
	it("stores, recalls and manages scratchpad and banks in the configured directory", async () => {
		using temp = TempDir.createSync();
		for (const [args, output] of [
			[["store", "Project Alpha prefers terse answers", "cli", "0.7"], "Stored:"],
			[["recall", "Alpha", "5"], "Project Alpha prefers terse answers"],
			[["scratchpad", "write", "portable note"], "Scratchpad stored:"],
			[["scratchpad", "read"], "portable note"],
			[["bank", "create", "project_a"], "Created bank: project_a"],
			[["bank", "list"], "project_a"],
			[["bank", "delete", "project_a"], "Deleted bank: project_a"],
		] as const) {
			const io = captureContext({ dataDir: temp.path() });
			expect(await runCli(args, io.context)).toBe(0);
			expect(io.stdout).toContain(output);
			expect(io.stderr).toBe("");
		}
	});

	it("awaits the MCP server until stdin closes", async () => {
		const originalStream = Bun.stdin.stream;
		const ready = Promise.withResolvers<void>();
		let controller: ReadableStreamDefaultController<Uint8Array<ArrayBuffer>> | undefined;
		let closed = false;
		const input = new ReadableStream<Uint8Array<ArrayBuffer>>({
			start(streamController) {
				controller = streamController;
				ready.resolve();
			},
		});
		Bun.stdin.stream = () => input;
		try {
			let resolved = false;
			const cliPromise = runCli(["mcp"]).then(code => {
				resolved = true;
				return code;
			});
			await ready.promise;
			await Promise.resolve();
			expect(resolved).toBe(false);
			const activeController = controller;
			if (activeController === undefined) throw new Error("expected stdin stream controller");
			activeController.close();
			closed = true;
			expect(await cliPromise).toBe(0);
			expect(resolved).toBe(true);
		} finally {
			Bun.stdin.stream = originalStream;
			if (!closed) controller?.close();
		}
	});

	it.each(["store", "throw"] as const)("drains pending embeddings on %s before closing the bank", async mode => {
		using temp = TempDir.createSync();
		const dbPath = temp.join("mnemopi.db");
		const content = "alpha checklist for a short-lived CLI owner";
		const provider = {
			async *embed(texts: readonly string[]) {
				yield texts.map(text => [text.length]);
			},
		};
		await withMnemopiRuntimeOptions({ embeddings: { provider } }, async () => {
			if (mode === "store") expect(await cmdRemember([content, "cli"], captureContext({ dbPath }).context)).toBe(0);
			else
				await expect(
					withMemory({ dbPath }, async memory => {
						memory.remember(content, { source: "cli" });
						throw new Error("simulated CLI handler failure");
					}),
				).rejects.toThrow("simulated CLI handler failure");
		});
		using fresh = owned(new BeamMemory({ dbPath }));
		expect(fresh.db.query("SELECT embedding_json FROM memory_embeddings").all()).toEqual([
			{ embedding_json: `[${content.length}]` },
		]);
	});
});

describe("CLI embedding drain on close", () => {
	it("flushes pending embeddings before close so short-lived `mnemopi store` owners persist them", async () => {
		// `cmdRemember` (via `withMemory`) closes the SQLite handle immediately after the
		// synchronous `remember()` call. Without a drain, the background `embed()` lands
		// on a closed DB and silently drops the row. Going through the real CLI handler
		// pins `withMemory`'s flush-before-close invariant, not just `flushExtractions()`.
		const { provider, calls } = fakeProvider();
		const root = tempRoot();
		const dbPath = join(root, "mnemopi.db");
		const captured: string[] = [];
		const stdout = { write: (s: string) => captured.push(s) };
		const stderr = { write: (s: string) => captured.push(s) };
		const runtimeOptions: ResolvedMnemopiRuntimeOptions = {
			embeddings: { provider },
		};

		try {
			await withMnemopiRuntimeOptions(runtimeOptions, async () => {
				const exit = await cmdRemember(["alpha checklist for short-lived owner", "cli", "0.5"], {
					dbPath,
					stdout,
					stderr,
				});
				expect(exit).toBe(0);
			});

			// Re-open as a separate session to verify the embedding survived `withMemory`'s close.
			const rows = readEmbeddingRows(dbPath);
			expect(rows).toHaveLength(1);
			expect(JSON.parse(rows[0]?.embedding_json ?? "[]")).toEqual([1, 0, 0, 0]);
			expect(calls()).toBeGreaterThanOrEqual(1);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});

	it("drains pending embeddings before close even when the CLI handler throws", async () => {
		// A handler that calls remember() and then throws must still drain the in-flight
		// embed() before `withMemory` closes its OWNED file-backed DB.
		const { provider, calls } = fakeProvider();
		const root = tempRoot();
		const dbPath = join(root, "mnemopi.db");
		const runtimeOptions: ResolvedMnemopiRuntimeOptions = {
			embeddings: { provider },
		};

		try {
			let thrown: unknown;
			await withMnemopiRuntimeOptions(runtimeOptions, async () => {
				try {
					await withMemory({ dbPath }, async memory => {
						memory.remember("alpha cli throw-path regression", { source: "test", importance: 0.5 });
						throw new Error("simulated CLI handler failure");
					});
				} catch (error) {
					thrown = error;
				}
			});
			// The CLI reports a handler failure to the user, so `withMemory` must
			// rethrow; assert that first, before the persistence check below.
			expect(thrown).toBeInstanceOf(Error);
			expect(thrown instanceof Error ? thrown.message : undefined).toBe("simulated CLI handler failure");

			// Re-open as a separate session to verify the embedding survived the throw.
			const rows = readEmbeddingRows(dbPath);
			expect(rows).toHaveLength(1);
			expect(JSON.parse(rows[0]?.embedding_json ?? "[]")).toEqual([1, 0, 0, 0]);
			expect(calls()).toBeGreaterThanOrEqual(1);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
});
