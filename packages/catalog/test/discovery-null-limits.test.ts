import { afterEach, describe, expect, it } from "bun:test";
import * as path from "node:path";
import { fetchOpenAICompatibleModels } from "../src/discovery/openai-compatible";
import type { FetchImpl } from "../src/types";
<<<<<<< HEAD
import { listFetch, restoreEnvAfterEach, withTempDir } from "./helpers/ucatalog2";
=======
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)

const discover = (fetch?: FetchImpl, timeoutMs?: number) =>
	fetchOpenAICompatibleModels({
		provider: "custom",
		api: "openai-completions",
		baseUrl: "https://gateway.example/v1",
		fetch,
		timeoutMs,
	});
const tlsOf = (init?: RequestInit) => (init as { tls?: { ca?: string | string[] } } | undefined)?.tls;

describe("OpenAI-compatible discovery", () => {
	it("emits null limits when unknown and arms an abort deadline without signal or timeoutMs", async () => {
		const { fetch, calls } = listFetch([{ id: "some-model", name: "Some Model" }]);
		expect(await discover(fetch)).toMatchObject([{ id: "some-model", contextWindow: null, maxTokens: null }]);
		expect(calls[0]?.init?.signal).toBeInstanceOf(AbortSignal);
	});

	it("resolves to null instead of hanging when the endpoint never responds", async () => {
		const stallingFetch: FetchImpl = (_url, init) => {
			const { promise, reject } = Promise.withResolvers<Response>();
			init?.signal?.addEventListener("abort", () => reject(init.signal?.reason ?? new Error("aborted")));
			return promise;
		};
		expect(await discover(stallingFetch, 50)).toBeNull();
	});
});

describe("discovery extra-CA fallback fetch", () => {
	const SAMPLE_PEM = "-----BEGIN CERTIFICATE-----\nMIIBkTCCATegAwIBAgIUF/sample=\n-----END CERTIFICATE-----\n";
	const originalFetch = globalThis.fetch;
	restoreEnvAfterEach("NODE_EXTRA_CA_CERTS");
	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it("carries the NODE_EXTRA_CA_CERTS bundle on the global fallback, never on an injected fetch", async () => {
		await withTempDir(async dir => {
			Bun.env.NODE_EXTRA_CA_CERTS = path.join(dir, "corp.pem");
			await Bun.write(Bun.env.NODE_EXTRA_CA_CERTS, SAMPLE_PEM);
			const global = listFetch([{ id: "some-model" }]);
			globalThis.fetch = global.fetch as typeof globalThis.fetch;
			expect(await discover()).toHaveLength(1);
			expect(tlsOf(global.calls[0]?.init)?.ca).toContain(SAMPLE_PEM);

			const injected = listFetch([{ id: "some-model" }]);
			expect(await discover(injected.fetch)).toHaveLength(1);
			expect(tlsOf(injected.calls[0]?.init)).toBeUndefined();
		});
	});
});

// Built-in OpenAI-compatible provider managers call `fetchOpenAICompatibleModels`
// with neither a `signal` nor a `timeoutMs`; a stalled `/models` endpoint must
// not block the awaited discovery pass forever.
describe("OpenAI-compatible discovery deadline", () => {
	it("arms an abort deadline when the caller supplies neither signal nor timeoutMs", async () => {
		let received: AbortSignal | null | undefined = null;
		const capturingFetch: FetchImpl = async (_url, init) => {
			received = init?.signal;
			return new Response(JSON.stringify({ data: [{ id: "m1" }] }), {
				status: 200,
				headers: { "content-type": "application/json" },
			});
		};

		const models = await fetchOpenAICompatibleModels({
			api: "openai-completions",
			provider: "custom",
			baseUrl: "https://stall.example/v1",
			fetch: capturingFetch,
		});

		expect(received).toBeInstanceOf(AbortSignal);
		expect(models).not.toBeNull();
		expect(models?.map(model => model.id)).toEqual(["m1"]);
	});

	it("resolves to null instead of hanging when the endpoint never responds", async () => {
		// Honors the deadline signal by rejecting on abort; never resolves otherwise.
		const stallingFetch: FetchImpl = (_url, init) => {
			const { promise, reject } = Promise.withResolvers<Response>();
			const signal = init?.signal;
			signal?.addEventListener("abort", () => reject(signal.reason ?? new Error("aborted")));
			return promise;
		};

		const models = await fetchOpenAICompatibleModels({
			api: "openai-completions",
			provider: "custom",
			baseUrl: "https://stall.example/v1",
			fetch: stallingFetch,
			timeoutMs: 50,
		});

		expect(models).toBeNull();
	});
});
