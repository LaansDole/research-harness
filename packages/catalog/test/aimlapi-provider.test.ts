import { describe, expect, test } from "bun:test";
import {
	aimlApiModelManagerOptions,
	isLikelyAimlApiChatModelId,
} from "@oh-my-pi/pi-catalog/provider-models/openai-compat";
<<<<<<< HEAD
import { listFetch } from "./helpers/ucatalog2";

describe("AIML API built-in provider", () => {
	test("discovers chat models over the OpenAI-compatible completions transport", async () => {
		const { fetch, calls } = listFetch([
			{ id: "alibaba/qwen-image" },
			{ id: "claude-sonnet-4-5" },
			{ id: "gpt-4o", name: "GPT-4o" },
			{ id: "text-embedding-3-large" },
		]);
		const options = aimlApiModelManagerOptions({ apiKey: "aiml-test-key", fetch });
		const models = await options.fetchDynamicModels?.();

		expect(options.providerId).toBe("aimlapi");
		expect(calls).toMatchObject([
			{ url: "https://api.aimlapi.com/v1/models", authorization: "Bearer aiml-test-key" },
		]);
		expect(models?.map(model => model.id)).toEqual(["claude-sonnet-4-5", "gpt-4o"]);
		expect(models?.[1]).toMatchObject({
=======

describe("AIML API built-in provider", () => {
	test("uses the OpenAI-compatible completions transport and AIML API base URL", async () => {
		const calls: Array<{ url: string; authorization: string | null }> = [];
		const fetchMock = (async (input: string | URL | Request, init?: RequestInit) => {
			const headers = new Headers(init?.headers);
			calls.push({ url: input.toString(), authorization: headers.get("authorization") });
			return new Response(
				JSON.stringify({
					data: [
						{ id: "alibaba/qwen-image", name: "Qwen Image" },
						{ id: "claude-sonnet-4-5", name: "Claude Sonnet 4.5" },
						{ id: "google/veo-3.1-first-last-image-to-video", name: "Veo Video" },
						{ id: "gpt-4o", name: "GPT-4o" },
						{ id: "gpt-4o-mini-tts", name: "GPT-4o Mini TTS" },
						{ id: "text-embedding-3-large", name: "Text Embedding 3 Large" },
					],
				}),
				{
					status: 200,
					headers: { "Content-Type": "application/json" },
				},
			);
		}) as typeof fetch;
		const options = aimlApiModelManagerOptions({ apiKey: "aiml-test-key", fetch: fetchMock });
		const models = await options.fetchDynamicModels?.();

		expect(options.providerId).toBe("aimlapi");
		expect(calls).toEqual([
			{
				url: "https://api.aimlapi.com/v1/models",
				authorization: "Bearer aiml-test-key",
			},
		]);
		expect(models?.find(model => model.id === "gpt-4o")).toMatchObject({
			id: "gpt-4o",
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			name: "GPT-4o",
			api: "openai-completions",
			provider: "aimlapi",
			baseUrl: "https://api.aimlapi.com/v1",
		});
<<<<<<< HEAD
	});

	test.each([
		["alibaba/qwen-image", false],
		["gpt-4o-mini-tts", false],
		["google/veo-3.1-first-last-image-to-video", false],
		["text-embedding-3-large", false],
		["bytedance/seedance-1-0-lite-i2v", false],
		["dall-e-3", false],
		["flux-2", false],
		["imagen-3.0-generate-002", false],
		["sora-2-i2v", false],
		["whisper-large", false],
		["gpt-4o", true],
		["deepseek-v3.2", true],
	] as const)("classifies %s as chat=%p", (id, chat) => {
		expect(isLikelyAimlApiChatModelId(id)).toBe(chat);
=======
		expect(models?.map(model => model.id)).toEqual(["claude-sonnet-4-5", "gpt-4o"]);
	});

	test("filters AIML API discovery to chat-compatible model IDs", () => {
		for (const modelId of [
			"alibaba/qwen-image",
			"gpt-4o-mini-tts",
			"google/veo-3.1-first-last-image-to-video",
			"text-embedding-3-large",
			"bytedance/seedance-1-0-lite-i2v",
			"dall-e-3",
			"flux-2",
			"google/veo-3.1-i2v",
			"imagen-3.0-generate-002",
			"sora-2-i2v",
			"whisper-large",
		]) {
			expect(isLikelyAimlApiChatModelId(modelId)).toBe(false);
		}

		for (const modelId of ["gpt-4o", "claude-sonnet-4-5", "deepseek-v3.2"]) {
			expect(isLikelyAimlApiChatModelId(modelId)).toBe(true);
		}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
