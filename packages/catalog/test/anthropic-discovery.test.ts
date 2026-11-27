<<<<<<< HEAD
import { expect, it } from "bun:test";
import { anthropicModelManagerOptions } from "@oh-my-pi/pi-catalog/provider-models/openai-compat";
import type { FetchImpl } from "@oh-my-pi/pi-catalog/types";

it("discovers /v1/models from a bare host and merges vision for bundled and unbundled Claude", async () => {
	const baseUrl = "https://api.anthropic.com";
	const catalog = "https://catalog.stencil.so/models.json.zstd";
	const bundled = "claude-opus-5";
	const fresh = "claude-test-vision-1";
	const requests: string[] = [];
	const fetch: FetchImpl = async input => {
		const url = String(input);
		requests.push(url);
		if (url === `${baseUrl}/v1/models`)
			return Response.json({ data: [bundled, fresh].map(id => ({ type: "model", id, display_name: id })) });
		if (url === catalog)
			return Response.json({
				anthropic: {
					models: {
						[fresh]: { tool_call: true, reasoning: true, modalities: { input: ["text", "image"] } },
					},
				},
			});
		return new Response(null, { status: 404 });
	};
	const models = await anthropicModelManagerOptions({ apiKey: "sk-ant-test", baseUrl, fetch }).fetchDynamicModels?.();
	expect(requests.sort()).toEqual([`${baseUrl}/v1/models`, catalog]);
	for (const id of [bundled, fresh]) {
		expect(models?.find(model => model.id === id)).toMatchObject({ baseUrl, input: ["text", "image"] });
	}
=======
import { describe, expect, it } from "bun:test";
import { anthropicModelManagerOptions } from "@oh-my-pi/pi-catalog/provider-models/openai-compat";

const PROVIDER_BASE_URL = "https://api.anthropic.com";

function modelsDevResponse(): Response {
	const body = {
		anthropic: {
			models: {
				// Not in the bundled catalog: capability must come from stencil.so
				// through the discovery path.
				"claude-test-vision-1": {
					name: "Claude Test Vision",
					tool_call: true,
					reasoning: true,
					modalities: { input: ["text", "image"] },
					limit: { context: 1_000_000, output: 128_000 },
					cost: { input: 5, output: 25 },
				},
			},
		},
	};
	return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
}

function anthropicModelsResponse(): Response {
	const body = {
		data: [
			{ type: "model", id: "claude-opus-5", display_name: "Claude Opus 5" },
			{ type: "model", id: "claude-test-vision-1", display_name: "Claude Test Vision" },
		],
	};
	return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
}

describe("anthropic discovery base URL", () => {
	it("fetches /v1/models even when the registry passes a bare host base URL", async () => {
		const requestedUrls: string[] = [];
		const fetchMock = (async (input: string | URL | Request): Promise<Response> => {
			const url = String(input instanceof Request ? input.url : input);
			requestedUrls.push(url);
			if (url === "https://catalog.stencil.so/models.json.zstd") return modelsDevResponse();
			if (url === `${PROVIDER_BASE_URL}/v1/models`) return anthropicModelsResponse();
			return new Response("not found", { status: 404 });
		}) as typeof fetch;

		const models = await anthropicModelManagerOptions({
			apiKey: "sk-ant-test",
			baseUrl: PROVIDER_BASE_URL,
			fetch: fetchMock,
		}).fetchDynamicModels?.();

		// Bundled Anthropic rows carry the bare host; a `/models` 404 would return
		// null and let a stale text-only cache row survive.
		expect(requestedUrls).toContain(`${PROVIDER_BASE_URL}/v1/models`);
		expect(requestedUrls).not.toContain(`${PROVIDER_BASE_URL}/models`);
		expect(models).not.toBeNull();

		const opus5 = models?.find(m => m.id === "claude-opus-5");
		expect(opus5?.input).toContain("image");
		// Rows keep the provider base, not the /v1 discovery URL, so refreshed
		// rows merge against bundled models instead of registering an endpoint
		// change that would make stale capabilities authoritative.
		expect(opus5?.baseUrl).toBe(PROVIDER_BASE_URL);

		// A model absent from the bundled catalog picks up vision from stencil.so.
		const unbundled = models?.find(m => m.id === "claude-test-vision-1");
		expect(unbundled?.input).toContain("image");
		expect(unbundled?.baseUrl).toBe(PROVIDER_BASE_URL);
	});
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
});
