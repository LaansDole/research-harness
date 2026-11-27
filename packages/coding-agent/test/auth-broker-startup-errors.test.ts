/**
<<<<<<< HEAD
 * A configured-but-unreachable auth broker stays fatal (it replaces the local credential store), but startup must
 * surface recovery guidance and a clean `process.exit(1)`, not a raw uncaught `AuthBrokerError`.
 */
import { afterEach, describe, expect, it, vi } from "bun:test";
import { AuthBrokerError, MissingApiKeyError } from "@oh-my-pi/pi-ai/error";
=======
 * A configured-but-unreachable auth broker must not crash startup with a raw
 * uncaught `AuthBrokerError` stack trace. Startup auth discovery is wrapped so
 * the failure surfaces as an actionable stderr message and a clean
 * `process.exit(1)`, mirroring the other startup error paths (session
 * resolution, model resolution, export).
 *
 * The broker deliberately replaces the local credential store when configured,
 * so an unreachable broker stays fatal — the contract is the recovery guidance,
 * not a silent fallback to local credentials.
 */
import { afterEach, describe, expect, it, vi } from "bun:test";
import { AuthBrokerError } from "@oh-my-pi/pi-ai/auth-broker";
import { MissingApiKeyError } from "@oh-my-pi/pi-ai/error";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import { parseArgs } from "@oh-my-pi/pi-coding-agent/cli/args";
import { clearOmpExtensionCliRoots } from "@oh-my-pi/pi-coding-agent/discovery/omp-extension-roots";
import { runRootCommand } from "@oh-my-pi/pi-coding-agent/main";
import { describeAuthBrokerStartupError } from "@oh-my-pi/pi-coding-agent/session/auth-broker-config";
import { setInteractiveHost } from "@oh-my-pi/pi-utils";

class ProcessExitSignal extends Error {
	constructor(readonly code: number) {
		super(`process.exit(${code})`);
		this.name = "ProcessExitSignal";
	}
}

// `runRootCommand` registers the CLI's extension roots (`--no-extensions` → explicit-only) process-wide.
<<<<<<< HEAD
afterEach(() => clearOmpExtensionCliRoots());

describe("describeAuthBrokerStartupError", () => {
	it("turns a broker connection failure into recovery guidance and leaves other errors to the caller", async () => {
		const message = await describeAuthBrokerStartupError(
			new AuthBrokerError("Auth broker request failed after 2 attempt(s)"),
		);
=======
afterEach(() => {
	clearOmpExtensionCliRoots();
});

describe("describeAuthBrokerStartupError", () => {
	it("turns a broker connection failure into recovery guidance", async () => {
		const message = await describeAuthBrokerStartupError(
			new AuthBrokerError("Auth broker request failed after 2 attempt(s)"),
		);
		expect(message).not.toBeNull();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(message).toContain("Auth broker request failed after 2 attempt(s)");
		// Both recovery routes: start it, or disable it.
		expect(message).toContain("omp auth-broker serve");
		expect(message).toContain("omp config reset auth.broker.url");
		expect(message).toContain("OMP_AUTH_BROKER_URL");
<<<<<<< HEAD
		// A missing-token message passes through unchanged; unrelated errors return null so the caller rethrows.
		const err = new MissingApiKeyError(undefined, "OMP_AUTH_BROKER_URL is set but no bearer token is available.");
		expect(await describeAuthBrokerStartupError(err)).toBe(err.message);
=======
	});

	it("names the configured broker URL when it can be resolved", async () => {
		const prevUrl = process.env.OMP_AUTH_BROKER_URL;
		const prevToken = process.env.OMP_AUTH_BROKER_TOKEN;
		process.env.OMP_AUTH_BROKER_URL = "http://127.0.0.1:8765";
		process.env.OMP_AUTH_BROKER_TOKEN = "test-token";
		try {
			const message = await describeAuthBrokerStartupError(new AuthBrokerError("connection refused"));
			expect(message).toContain("http://127.0.0.1:8765");
		} finally {
			if (prevUrl === undefined) delete process.env.OMP_AUTH_BROKER_URL;
			else process.env.OMP_AUTH_BROKER_URL = prevUrl;
			if (prevToken === undefined) delete process.env.OMP_AUTH_BROKER_TOKEN;
			else process.env.OMP_AUTH_BROKER_TOKEN = prevToken;
		}
	});

	it("passes through a missing-token message unchanged", async () => {
		const err = new MissingApiKeyError(undefined, "OMP_AUTH_BROKER_URL is set but no bearer token is available.");
		expect(await describeAuthBrokerStartupError(err)).toBe(err.message);
	});

	it("returns null for unrelated errors so the caller rethrows them", async () => {
		expect(await describeAuthBrokerStartupError(new Error("boom"))).toBeNull();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(await describeAuthBrokerStartupError(new TypeError("nope"))).toBeNull();
	});
});

describe("runRootCommand — unreachable auth broker at startup", () => {
	it("exits 1 with an actionable message instead of an uncaught AuthBrokerError", async () => {
		const previous = setInteractiveHost(false);
		const parsed = parseArgs([]);
		parsed.noExtensions = true;
		// An interactive launch needs a terminal on stdin; without one it exits 2.
		const originalIsTTY = process.stdin.isTTY;
		Object.defineProperty(process.stdin, "isTTY", { value: true, configurable: true });

		const exitCodes: number[] = [];
		let stderr = "";
		vi.spyOn(process, "exit").mockImplementation(((code?: number) => {
			exitCodes.push(code ?? 0);
			throw new ProcessExitSignal(code ?? 0);
		}) as typeof process.exit);
		vi.spyOn(process.stderr, "write").mockImplementation((chunk: unknown) => {
			stderr += String(chunk);
			return true;
		});

		let thrown: unknown;
		try {
			await runRootCommand(parsed, [], {
				discoverAuthStorage: async () => {
					throw new AuthBrokerError("Auth broker request failed after 2 attempt(s)");
				},
			});
		} catch (err) {
			thrown = err;
		} finally {
			vi.restoreAllMocks();
			Object.defineProperty(process.stdin, "isTTY", { value: originalIsTTY, configurable: true });
			setInteractiveHost(previous);
		}

		expect(thrown).toBeInstanceOf(ProcessExitSignal);
		expect(exitCodes).toEqual([1]);
		expect(stderr).toContain("Auth broker request failed after 2 attempt(s)");
		expect(stderr).toContain("omp auth-broker serve");
	}, 15_000);
});
