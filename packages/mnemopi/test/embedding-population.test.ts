<<<<<<< HEAD
import type { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import "./setup";
import { BeamMemory } from "@oh-my-pi/pi-mnemopi/core/beam";
import { Mnemopi } from "@oh-my-pi/pi-mnemopi/core/memory";
import { withMnemopiRuntimeOptions } from "@oh-my-pi/pi-mnemopi/core/runtime-options";
import { withBeam } from "@oh-my-pi/pi-mnemopi/mcp";
import { TempDir } from "@oh-my-pi/pi-utils";
import { environment, owned } from "./helpers/Umnemopi1";

const ALPHA = [1, 0, 0, 0];
const BETA = [0, 1, 0, 0];
const GAMMA = [0, 0, 1, 0];
const OTHER = [0, 0, 0, 1];
const ORIGINAL = "alpha facts about migration";
const UPDATED = "gamma postmortem";

function vector(text: string): number[] {
	if (text.includes("alpha")) return ALPHA;
	if (text.includes("beta")) return BETA;
	if (text.includes("gamma")) return GAMMA;
	return OTHER;
}

async function* embed(texts: readonly string[]): AsyncGenerator<number[][]> {
	yield texts.map(vector);
}

function embeddingStore(provider = embed) {
	return owned(new Mnemopi({ dbPath: ":memory:", embeddings: { provider } }));
}

function stored(db: Database): Map<string, number[]> {
	const rows = db
		.query<{ memory_id: string; embedding_json: string }, []>(
			"SELECT memory_id, embedding_json FROM memory_embeddings ORDER BY memory_id",
		)
		.all();
	return new Map(rows.map(row => [row.memory_id, JSON.parse(row.embedding_json) as number[]]));
}

function gate(text: string) {
	const started = Promise.withResolvers<void>();
	const release = Promise.withResolvers<void>();
	return {
		started: started.promise,
		release: release.resolve,
		async *provider(texts: readonly string[]): AsyncGenerator<number[][]> {
			if (texts.includes(text)) {
				started.resolve();
				await release.promise;
			}
			yield* embed(texts);
		},
	};
}

describe("Mnemopi embedding population", () => {
	it("indexes embedText for embeddings and lexical recall without changing stored content", async () => {
		const sent: string[] = [];
		using memory = embeddingStore(async function* (texts) {
			sent.push(...texts);
			yield* embed(texts);
		});
		const raw = "[role: user]\nI prefer tabs\n[user:end]\n[role: assistant]\nThe parser never initializes";
		const embedText = "alpha clean projection about parser";
		const id = memory.remember(raw, { source: "coding-agent-transcript", memoryType: "episode", embedText });
		await memory.flushExtractions();
		expect(sent).toEqual([embedText]);
		expect(stored(memory.conn)).toEqual(new Map([[id, ALPHA]]));
		const lexicalOnly = { queryEmbedding: null };
		const [hit] = await memory.recall("clean projection", 5, lexicalOnly);
		expect(hit).toMatchObject({ id, content: raw });
		expect(await memory.recall("role", 5, lexicalOnly)).toEqual([]);
	});

	it("writes all batch vectors in one call and embeds the consolidated episode separately", async () => {
		let calls = 0;
		using memory = embeddingStore(async function* (texts) {
			calls++;
			yield* embed(texts);
		});
		const ids = withMnemopiRuntimeOptions(memory.runtimeOptions, () =>
			memory.beam.rememberBatch([
				{ content: "alpha launch checklist" },
				{ content: "beta migration plan" },
				{ content: "gamma postmortem" },
			]),
		);
		await memory.flushExtractions();
		expect(calls).toBe(1);
		expect(stored(memory.conn)).toEqual(
			new Map([
				[ids[0], ALPHA],
				[ids[1], BETA],
				[ids[2], GAMMA],
			]),
		);
		const episodicId = withMnemopiRuntimeOptions(memory.runtimeOptions, () =>
			memory.beam.consolidateToEpisodic("gamma summary", [ids[0]], "test", 0.7),
		);
		await memory.flushExtractions();
		expect(stored(memory.conn).get(episodicId)).toEqual(GAMMA);
	});

	it.each(["auto", "explicit null"] as const)("honors %s query embedding", async mode => {
		let calls = 0;
		using memory = embeddingStore(async function* (texts) {
			calls++;
			yield* embed(texts);
		});
		const id = memory.remember(ORIGINAL);
		await memory.flushExtractions();
		const auto = mode === "auto";
		const [hit] = await memory.recall("alpha", 3, auto ? {} : { queryEmbedding: null });
		expect(hit).toMatchObject({ id, dense_score: auto ? 1 : 0 });
		expect(calls).toBe(auto ? 2 : 1);
	});

	it.each(["already committed", "still pending"] as const)(
		"re-embeds an update when the original vector is %s",
		async timing => {
			const pending = gate(ORIGINAL);
			using memory = embeddingStore(timing === "still pending" ? pending.provider : embed);
			try {
				const id = memory.remember(ORIGINAL);
				if (timing === "still pending") await pending.started;
				else await memory.flushExtractions();
				const before = new Set(memory.beam.pendingExtractions);
				expect(memory.update(id, UPDATED)).toBe(true);
				const update = [...memory.beam.pendingExtractions].find(task => !before.has(task));
				await update;
				expect(stored(memory.conn)).toEqual(new Map([[id, GAMMA]]));
				pending.release();
				await memory.flushExtractions();
				expect(stored(memory.conn)).toEqual(new Map([[id, GAMMA]]));
				const [hit] = await memory.recall("unrelated words", 1, {
					queryEmbedding: GAMMA,
					vecWeight: 1,
					ftsWeight: 0,
					importanceWeight: 0,
				});
				expect(hit).toMatchObject({ id, content: UPDATED, dense_score: 1 });
			} finally {
				pending.release();
				await memory.flushExtractions();
			}
		},
	);

	it("does not recreate an embedding or invalidate the cache after forget", async () => {
		const pending = gate(ORIGINAL);
		using memory = embeddingStore(pending.provider);
		try {
			const id = memory.remember(ORIGINAL);
			await pending.started;
			expect(memory.forget(id)).toBe(true);
			let invalidations = 0;
			(memory.beam.caches as { queryCache?: { invalidate(): void } }).queryCache = {
				invalidate: () => {
					invalidations++;
				},
			};
			pending.release();
			await memory.flushExtractions();
			expect(stored(memory.conn).size).toBe(0);
			expect(invalidations).toBe(0);
		} finally {
			pending.release();
			await memory.flushExtractions();
		}
	});

	it("drains embeddings before closing a failing MCP handler's bank", async () => {
		using root = TempDir.createSync();
		using _settings = environment({ MNEMOPI_DATA_DIR: root.path() });
		await expect(
			withMnemopiRuntimeOptions({ embeddings: { provider: { embed } } }, () =>
				withBeam({ bank: "default" }, async beam => {
					beam.remember("alpha throw-path regression", { source: "test" });
					throw new Error("simulated handler failure");
				}),
			),
		).rejects.toThrow("simulated handler failure");
		using fresh = owned(new BeamMemory({ dbPath: root.join("mnemopi.db") }));
		expect([...stored(fresh.db).values()]).toEqual([ALPHA]);
=======
/**
 * Embedding write/read paths through the `Mnemopi` facade:
 *   - `remember()`/`rememberBatch()`/`update()`/`consolidateToEpisodic()` embed
 *     in the background and persist rows to `memory_embeddings`.
 *   - `recall()` derives a query embedding from the query text, so the
 *     `dense_score` channel is populated.
 *
 * A deterministic in-process embedding provider pins both directions.
 */

import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import "./setup";
import { BeamMemory } from "@oh-my-pi/pi-mnemopi/core/beam";
import { Mnemopi } from "@oh-my-pi/pi-mnemopi/core/memory";
import {
	type ResolvedMnemopiRuntimeOptions,
	withMnemopiRuntimeOptions,
} from "@oh-my-pi/pi-mnemopi/core/runtime-options";
import { withBeam } from "@oh-my-pi/pi-mnemopi/mcp";

interface EmbeddingRow {
	readonly memory_id: string;
	readonly embedding_json: string;
	readonly model: string | null;
}

/**
 * Deterministic fake provider: each text yields a 4-D vector based on the
 * presence of marker words. Different markers project onto orthogonal axes
 * so cosine similarity gives the expected nearest-neighbour ordering.
 */
function fakeProvider() {
	let callCount = 0;
	const provider = {
		// fastembed shape: async generator yielding batches of rows.
		async *embed(texts: readonly string[]) {
			callCount += 1;
			yield texts.map(text => {
				const lower = text.toLowerCase();
				if (lower.includes("alpha")) return [1, 0, 0, 0];
				if (lower.includes("beta")) return [0, 1, 0, 0];
				if (lower.includes("gamma")) return [0, 0, 1, 0];
				return [0, 0, 0, 1];
			});
		},
	};
	return { provider, calls: () => callCount };
}

function withFakeMemory<T>(fn: (memory: Mnemopi, calls: () => number) => Promise<T>): Promise<T> {
	const { provider, calls } = fakeProvider();
	const memory = new Mnemopi({
		db: new Database(":memory:"),
		embeddings: { provider: provider.embed.bind(provider) },
	});
	return fn(memory, calls).finally(() => memory.close());
}

/**
 * Re-enter the per-Mnemopi runtime-options scope when reaching into `memory.beam`
 * directly (only `Mnemopi.remember`/`recall`/etc. enter it automatically).
 */
function inScope<T>(memory: Mnemopi, fn: () => T): T {
	return withMnemopiRuntimeOptions(memory.runtimeOptions, fn);
}

function readEmbeddings(memory: Mnemopi): EmbeddingRow[] {
	return memory.conn
		.query("SELECT memory_id, embedding_json, model FROM memory_embeddings ORDER BY memory_id")
		.all() as EmbeddingRow[];
}

describe("Mnemopi embedding population", () => {
	it("remember() writes a row to memory_embeddings after flushExtractions()", async () => {
		await withFakeMemory(async (memory, calls) => {
			const memId = memory.remember("alpha facts about migration", { source: "test", importance: 0.5 });
			await memory.flushExtractions();

			const rows = readEmbeddings(memory);
			expect(rows).toHaveLength(1);
			expect(rows[0]?.memory_id).toBe(memId);
			// Body matches the alpha-bucket projection from the fake provider.
			expect(JSON.parse(rows[0]?.embedding_json ?? "[]")).toEqual([1, 0, 0, 0]);
			// Provider was actually invoked, not silently skipped.
			expect(calls()).toBeGreaterThanOrEqual(1);
		});
	});

	it("remember() uses embedText for embeddings and FTS while preserving stored content", async () => {
		const embeddedTexts: string[] = [];
		const provider = async function* (texts: readonly string[]) {
			embeddedTexts.push(...texts);
			yield texts.map(text => (text.includes("clean projection") ? [1, 0, 0, 0] : [0, 1, 0, 0]));
		};
		const memory = new Mnemopi({
			db: new Database(":memory:"),
			embeddings: { provider },
		});
		try {
			const raw =
				"[role: user]\nI always prefer tabs\n[user:end]\n\n[role: assistant]\nthe parser never initializes\n[assistant:end]";
			const id = memory.remember(raw, {
				source: "coding-agent-transcript",
				memoryType: "episode",
				embedText: "clean projection about parser",
			});
			await memory.flushExtractions();

			expect(memory.get(id)).toMatchObject({ content: raw });
			expect(embeddedTexts).toEqual(["clean projection about parser"]);
			expect(memory.conn.query("SELECT id FROM fts_working WHERE fts_working MATCH ?").all("clean")).toEqual([
				{ id },
			]);
			expect(memory.conn.query("SELECT id FROM fts_working WHERE fts_working MATCH ?").all("role")).toEqual([]);
			expect(JSON.parse(readEmbeddings(memory)[0]?.embedding_json ?? "[]")).toEqual([1, 0, 0, 0]);
			const ftsOnlyRecall = await memory.recall("clean", 5, { queryEmbedding: null });
			expect(ftsOnlyRecall[0]).toMatchObject({ id, content: raw });
		} finally {
			memory.close();
		}
	});

	it("rememberBatch() writes one embedding row per item in a single provider call", async () => {
		await withFakeMemory(async (memory, calls) => {
			const ids = inScope(memory, () =>
				memory.beam.rememberBatch([
					{ content: "alpha launch checklist" },
					{ content: "beta migration plan" },
					{ content: "gamma postmortem" },
				]),
			);
			await memory.flushExtractions();

			const rows = readEmbeddings(memory);
			expect(rows.map(row => row.memory_id).sort()).toEqual([...ids].sort());
			expect(calls()).toBe(1);
			const byId = new Map(rows.map(row => [row.memory_id, JSON.parse(row.embedding_json) as number[]]));
			expect(byId.get(ids[0] ?? "")).toEqual([1, 0, 0, 0]);
			expect(byId.get(ids[1] ?? "")).toEqual([0, 1, 0, 0]);
			expect(byId.get(ids[2] ?? "")).toEqual([0, 0, 1, 0]);
		});
	});

	it("recall() auto-derives queryEmbedding and surfaces a non-zero dense_score", async () => {
		await withFakeMemory(async (memory, calls) => {
			memory.remember("alpha launch checklist", { source: "test" });
			memory.remember("beta migration plan", { source: "test" });
			memory.remember("gamma postmortem", { source: "test" });
			await memory.flushExtractions();
			const callsAfterEmbedding = calls();

			const results = await memory.recall("alpha", 3);
			const alphaHit = results.find(row => row.content === "alpha launch checklist");

			expect(alphaHit).toBeDefined();
			expect(typeof alphaHit?.dense_score).toBe("number");
			expect(alphaHit?.dense_score ?? 0).toBeGreaterThan(0);
			// recall() must have invoked the provider for the query text (a single
			// embedQuery for "alpha") — proving auto-derive ran.
			expect(calls()).toBeGreaterThan(callsAfterEmbedding);
		});
	});

	it("recall() honours an explicit queryEmbedding: null (FTS-only) without auto-derive", async () => {
		await withFakeMemory(async (memory, calls) => {
			memory.remember("alpha launch checklist", { source: "test" });
			await memory.flushExtractions();
			const callsAfterEmbedding = calls();

			const results = await memory.recall("alpha", 3, { queryEmbedding: null });
			expect(results.length).toBeGreaterThan(0);
			// dense_score collapses to 0 when no query vector is computed.
			expect(results[0]?.dense_score ?? 0).toBe(0);
			// And the provider is never invoked for the query side.
			expect(calls()).toBe(callsAfterEmbedding);
		});
	});

	it("updateWorking() re-embeds when content changes", async () => {
		await withFakeMemory(async memory => {
			const id = memory.remember("alpha facts about migration", { source: "test" });
			await memory.flushExtractions();

			expect(memory.update(id, "gamma postmortem")).toBe(true);
			await memory.flushExtractions();

			const rows = readEmbeddings(memory);
			expect(rows).toHaveLength(1);
			// New content lands in the gamma bucket, replacing the alpha projection.
			expect(JSON.parse(rows[0]?.embedding_json ?? "[]")).toEqual([0, 0, 1, 0]);
		});
	});

	it("a late remember embedding cannot overwrite a completed update embedding", async () => {
		const oldContent = "alpha facts about migration";
		const updatedContent = "gamma postmortem";
		const updatedVector = [0, 0, 1, 0];
		const rememberStarted = Promise.withResolvers<void>();
		const releaseRemember = Promise.withResolvers<void>();
		const provider = async function* (texts: readonly string[]) {
			if (texts.includes(oldContent)) {
				rememberStarted.resolve();
				await releaseRemember.promise;
			}
			yield texts.map(text => {
				if (text === oldContent) return [1, 0, 0, 0];
				if (text === updatedContent) return updatedVector;
				return [0, 0, 0, 1];
			});
		};
		const memory = new Mnemopi({
			db: new Database(":memory:"),
			embeddings: { provider },
		});
		try {
			const id = memory.remember(oldContent, { source: "test" });
			await rememberStarted.promise;

			const pendingBeforeUpdate = new Set(memory.beam.pendingExtractions);
			expect(memory.update(id, updatedContent)).toBe(true);
			const updateEmbedding = [...memory.beam.pendingExtractions].find(task => !pendingBeforeUpdate.has(task));
			expect(updateEmbedding).toBeDefined();
			await updateEmbedding;

			releaseRemember.resolve();
			await memory.flushExtractions();

			const results = await memory.recall("unrelated lexical query", 5, {
				queryEmbedding: updatedVector,
				vecWeight: 1,
				ftsWeight: 0,
				importanceWeight: 0,
			});
			const updated = results.find(result => result.id === id);
			expect(updated?.content).toBe(updatedContent);
			expect(updated?.dense_score).toBe(1);
		} finally {
			releaseRemember.resolve();
			await memory.flushExtractions();
			memory.close();
		}
	});

	it("forget during embedding does not recreate a persisted vector", async () => {
		const content = "alpha facts about migration";
		const embedStarted = Promise.withResolvers<void>();
		const releaseEmbed = Promise.withResolvers<void>();
		const provider = async function* (texts: readonly string[]) {
			if (texts.includes(content)) {
				embedStarted.resolve();
				await releaseEmbed.promise;
			}
			yield texts.map(() => [1, 0, 0, 0]);
		};
		const memory = new Mnemopi({
			db: new Database(":memory:"),
			embeddings: { provider },
		});
		try {
			const id = memory.remember(content, { source: "test" });
			await embedStarted.promise;

			expect(memory.forget(id)).toBe(true);
			let invalidations = 0;
			(memory.beam.caches as { queryCache?: { invalidate: () => void } }).queryCache = {
				invalidate: () => {
					invalidations += 1;
				},
			};

			releaseEmbed.resolve();
			await memory.flushExtractions();

			expect(readEmbeddings(memory)).toEqual([]);
			expect(invalidations).toBe(0);
		} finally {
			releaseEmbed.resolve();
			await memory.flushExtractions();
			memory.close();
		}
	});

	it("consolidateToEpisodic() writes an embedding for the new episodic id", async () => {
		await withFakeMemory(async memory => {
			const wmId = memory.remember("alpha launch checklist", { source: "test" });
			await memory.flushExtractions();

			const episodicId = inScope(memory, () =>
				memory.beam.consolidateToEpisodic("gamma postmortem summary", [wmId]),
			);
			await memory.flushExtractions();

			const rows = readEmbeddings(memory);
			const episodicRow = rows.find(row => row.memory_id === episodicId);
			expect(episodicRow).toBeDefined();
			expect(JSON.parse(episodicRow?.embedding_json ?? "[]")).toEqual([0, 0, 1, 0]);
		});
	});

	it("drains pending embeddings before close even when the MCP handler throws", async () => {
		// withBeam's flushExtractions() must run in a finally block so that a throw
		// from the handler still drains before close. Without this, a throwing MCP
		// remember handler would silently drop the embedding row.
		const { provider, calls } = fakeProvider();
		const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "mnemopi-mcp-drain-"));
		const dbPath = path.join(dataDir, "mnemopi.db");
		const runtimeOptions: ResolvedMnemopiRuntimeOptions = {
			embeddings: { provider },
		};

		const originalDataDir = process.env.MNEMOPI_DATA_DIR;
		process.env.MNEMOPI_DATA_DIR = dataDir;
		let thrown: unknown;
		try {
			await withMnemopiRuntimeOptions(runtimeOptions, async () => {
				try {
					await withBeam({ bank: "default" }, async beam => {
						beam.remember("alpha throw-path regression", { source: "test", importance: 0.5 });
						throw new Error("simulated handler failure");
					});
				} catch (error) {
					thrown = error;
				}
			});
		} finally {
			if (originalDataDir === undefined) {
				delete process.env.MNEMOPI_DATA_DIR;
			} else {
				process.env.MNEMOPI_DATA_DIR = originalDataDir;
			}
		}
		// MCP reports handler failures to the client through isError, which depends
		// on withBeam PROPAGATING the rejection. Assert that first: without it a
		// wrapper that swallows the failure still passes the persistence check.
		expect(thrown).toBeInstanceOf(Error);
		expect(thrown instanceof Error ? thrown.message : undefined).toBe("simulated handler failure");

		// Re-open as a separate session to verify the embedding survived the throw.
		const fresh = new BeamMemory({ dbPath });
		try {
			const rows = fresh.db.query("SELECT memory_id, embedding_json FROM memory_embeddings").all() as {
				memory_id: string;
				embedding_json: string;
			}[];
			expect(rows).toHaveLength(1);
			expect(JSON.parse(rows[0]?.embedding_json ?? "[]")).toEqual([1, 0, 0, 0]);
			expect(calls()).toBeGreaterThanOrEqual(1);
		} finally {
			fresh.close();
			fs.rmSync(dataDir, { recursive: true, force: true });
		}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
