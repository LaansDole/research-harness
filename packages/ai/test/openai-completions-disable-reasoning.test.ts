import { describe, expect, it } from "bun:test";
import type { OpenAICompletionsOptions } from "@oh-my-pi/pi-ai/providers/openai-completions";
import type { Context, FetchImpl, Model, ModelSpec } from "@oh-my-pi/pi-ai/types";
import { Effort } from "@oh-my-pi/pi-catalog/effort";
import { getSupportedEfforts } from "@oh-my-pi/pi-catalog/model-thinking";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import { capturePayload, completionsModel, expectFields, userContext } from "./helpers/tai8";

const custom = (spec: Partial<ModelSpec<"openai-completions">>) =>
	completionsModel({
		id: "reasoner",
		provider: "custom",
		baseUrl: "https://proxy.example.com/v1",
		reasoning: true,
		...spec,
	});
const bundled = (id: string) => getBundledModel("fireworks", id) as Model<"openai-completions">;
const forcedToolCompat = {
	supportsToolChoice: true,
	supportsForcedToolChoice: true,
	disableReasoningOnForcedToolChoice: true,
};
const withTool = userContext("hello", {
	tools: [{ name: "read", description: "Read", parameters: { type: "object", properties: {} } }],
});
const forced: OpenAICompletionsOptions = { reasoning: "medium", toolChoice: { type: "tool", name: "read" } };
const disabled: OpenAICompletionsOptions = { disableReasoning: true };
const plain = userContext();

const minimalEfforts: Partial<ModelSpec<"openai-completions">> = {
	thinking: { mode: "effort", efforts: [Effort.Minimal, Effort.Low, Effort.Medium, Effort.High] },
};
const azureAstra = completionsModel({
	id: "gpt-6-astra",
	provider: "azure",
	baseUrl: "https://resource.openai.azure.com/openai/v1",
	reasoning: true,
});
const zai = custom({ compat: { thinkingFormat: "zai", supportsReasoningParams: true, ...forcedToolCompat } });
const qwen = custom({ compat: { thinkingFormat: "qwen", supportsReasoningParams: true, ...forcedToolCompat } });

describe("OpenAI completions disableReasoning and thinking dialects", () => {
	it.each<[string, Model<"openai-completions">, Context, OpenAICompletionsOptions, Record<string, unknown>]>([
		[
			"generic effort-mode models send the lowest effort",
			custom(minimalEfforts),
			plain,
			disabled,
			{ reasoning_effort: "minimal", reasoning: undefined },
		],
		[
			"Fireworks maps its lowest effort to none",
			custom({
				...minimalEfforts,
				id: "glm-5.1",
				provider: "fireworks",
				baseUrl: "https://api.fireworks.ai/inference/v1",
			}),
			plain,
			disabled,
			{ reasoning_effort: "none", reasoning: undefined },
		],
		[
			"Azure Astra sends none with function tools",
			azureAstra,
			withTool,
			{ reasoning: "high" },
			{ reasoning_effort: "none" },
		],
		[
			"Azure Astra keeps the effort without tools",
			azureAstra,
			plain,
			{ reasoning: "high" },
			{ reasoning_effort: "high", tools: undefined },
		],
		["Azure Astra disables with none", azureAstra, plain, disabled, { reasoning_effort: "none" }],
		[
			"OpenRouter disables thinking",
			completionsModel({
				id: "r",
				provider: "openrouter",
				baseUrl: "https://openrouter.ai/api/v1",
				reasoning: true,
				compat: { thinkingFormat: "openrouter", supportsReasoningParams: true },
			}),
			plain,
			disabled,
			{ reasoning: { enabled: false } },
		],
		["Qwen enables thinking", qwen, plain, { reasoning: "medium" }, { enable_thinking: true }],
		["Qwen disables thinking on forced tool choice", qwen, withTool, forced, { enable_thinking: false }],
		[
			"Qwen chat-template wraps the flag",
			custom({ compat: { thinkingFormat: "qwen-chat-template", supportsReasoningParams: true } }),
			plain,
			{ reasoning: "medium" },
			{ chat_template_kwargs: { enable_thinking: true } },
		],
		// Fireworks' strict schema rejected a top-level `enable_thinking: false` that the
		// `qwen/*` id pattern used to force on effort-less turns.
		[
			"bundled Fireworks Qwen without reasoning",
			bundled("qwen3.7-plus"),
			plain,
			{},
			{ enable_thinking: undefined, chat_template_kwargs: undefined },
		],
		[
			"Cerebras Qwen disables through reasoning_effort",
			completionsModel({
				id: "qwen-3.8-27b",
				provider: "cerebras",
				baseUrl: "https://api.cerebras.ai/v1",
				reasoning: true,
			}),
			plain,
			disabled,
			{ reasoning_effort: "none", enable_thinking: undefined, chat_template_kwargs: undefined },
		],
		["Z.AI enables thinking", zai, plain, { reasoning: "medium" }, { thinking: { type: "enabled" } }],
		["Z.AI disables thinking on forced tool choice", zai, withTool, forced, { thinking: { type: "disabled" } }],
	])("%s", async (_name, model, context, options, expected) => {
		expectFields(await capturePayload(model, context, options), expected);
	});
});

// Fireworks rejects `minimal` for MiniMax M2 / GPT-OSS, so the catalog declares only
// low/medium/high for them; disabling reasoning must clamp to `low`, not minimal→none.
describe("Fireworks MiniMax M2 / GPT-OSS reasoning_effort tiers", () => {
	const minimax = bundled("minimax-m2.7");
	const rebuilt = (spec: Partial<ModelSpec<"openai-completions">> = {}) =>
		completionsModel({
			id: minimax.id,
			provider: "fireworks",
			baseUrl: minimax.baseUrl,
			reasoning: true,
			contextWindow: minimax.contextWindow,
			maxTokens: minimax.maxTokens,
			...spec,
		});

	it.each([
		["minimax-m2.7", minimax],
		["gpt-oss-120b", bundled("gpt-oss-120b")],
		// Thinking metadata resolves through the catalog engine for a rebuilt row too.
		["rebuilt minimax-m2.7", rebuilt()],
	])("declares only low/medium/high for %s and disables reasoning with low", async (_name, model) => {
		expect(getSupportedEfforts(model)).toEqual([Effort.Low, Effort.Medium, Effort.High]);
		expect((await capturePayload(model, userContext(), disabled)).reasoning_effort).toBe("low");
	});

	it("preserves a custom compat.whenThinking reasoningEffortMap override at request time", async () => {
		const model = rebuilt({
			thinking: { mode: "effort", efforts: [Effort.Low, Effort.Medium, Effort.High] },
			compat: { whenThinking: { reasoningEffortMap: { high: "max" } } },
		});
		expect((await capturePayload(model, userContext(), { reasoning: Effort.High })).reasoning_effort).toBe("max");
	});

	it.each([Effort.Low, Effort.Medium, Effort.High])("passes %s through on minimax-m2.7", async effort => {
		expect((await capturePayload(minimax, userContext(), { reasoning: effort })).reasoning_effort).toBe(effort);
	});

	it("keeps the Fireworks-wide minimal→none mapping for glm-5.1", async () => {
		expect((await capturePayload(bundled("glm-5.1"), userContext(), disabled)).reasoning_effort).toBe("none");
	});
});
// Fireworks rejects `minimal` for MiniMax M2 / GPT-OSS, so the catalog declares
// only low/medium/high for them; disabling reasoning must then clamp to `low`
// rather than the Fireworks-wide minimal→none mapping.
describe("Fireworks MiniMax M2 / GPT-OSS reasoning_effort tiers", () => {
	function captureReasoningPayload(
		model: Model<"openai-completions">,
		reasoning: Effort,
	): Promise<Record<string, unknown>> {
		const { promise, resolve } = Promise.withResolvers<Record<string, unknown>>();
		streamOpenAICompletions(model, testContext, {
			apiKey: "test-key",
			fetch: createMockFetchForQwen(resolve),
			reasoning,
		});
		return promise;
	}

	it("declares only low/medium/high for fireworks/minimax-m2.7 and disables reasoning with low", async () => {
		const model = getBundledModel("fireworks", "minimax-m2.7") as Model<"openai-completions">;
		expect(getSupportedEfforts(model)).toEqual([Effort.Low, Effort.Medium, Effort.High]);
		const body = await captureDisableReasoningPayload(model);
		expect(body.reasoning_effort).toBe("low");
	});

	it("declares only low/medium/high for fireworks/gpt-oss-120b and disables reasoning with low", async () => {
		const model = getBundledModel("fireworks", "gpt-oss-120b") as Model<"openai-completions">;
		expect(getSupportedEfforts(model)).toEqual([Effort.Low, Effort.Medium, Effort.High]);
		const body = await captureDisableReasoningPayload(model);
		expect(body.reasoning_effort).toBe("low");
	});

	it("resolves MiniMax M2 thinking metadata through the catalog engine before sending a request", async () => {
		const base = getBundledModel("fireworks", "minimax-m2.7") as Model<"openai-completions">;
		const model = buildModel({
			id: base.id,
			name: base.name,
			api: "openai-completions",
			provider: "fireworks",
			baseUrl: base.baseUrl,
			reasoning: true,
			input: base.input,
			cost: base.cost,
			contextWindow: base.contextWindow,
			maxTokens: base.maxTokens,
		});

		expect(getSupportedEfforts(model)).toEqual([Effort.Low, Effort.Medium, Effort.High]);
		expect(model.thinking?.effortMap).toBeUndefined();
		const body = await captureDisableReasoningPayload(model);
		expect(body.reasoning_effort).toBe("low");
	});

	it("preserves a custom compat.whenThinking reasoningEffortMap override at request time", async () => {
		const base = getBundledModel("fireworks", "minimax-m2.7") as Model<"openai-completions">;
		// Custom proxy: the whenThinking variant force-maps high to max; it must
		// survive effort maps living on `model.thinking.effortMap`.
		const model = buildModel({
			id: base.id,
			name: base.name,
			api: "openai-completions",
			provider: "fireworks",
			baseUrl: base.baseUrl,
			reasoning: true,
			thinking: { mode: "effort", efforts: [Effort.Low, Effort.Medium, Effort.High] },
			compat: { whenThinking: { reasoningEffortMap: { high: "max" } } },
			input: base.input,
			cost: base.cost,
			contextWindow: base.contextWindow,
			maxTokens: base.maxTokens,
		});

		const body = await captureReasoningPayload(model, Effort.High);
		expect(body.reasoning_effort).toBe("max");
	});

	it("preserves low/medium/high passthrough on fireworks/minimax-m2.7", async () => {
		const model = getBundledModel("fireworks", "minimax-m2.7") as Model<"openai-completions">;
		const lowBody = await captureReasoningPayload(model, Effort.Low);
		expect(lowBody.reasoning_effort).toBe("low");
		const medBody = await captureReasoningPayload(model, Effort.Medium);
		expect(medBody.reasoning_effort).toBe("medium");
		const highBody = await captureReasoningPayload(model, Effort.High);
		expect(highBody.reasoning_effort).toBe("high");
	});

	it("keeps the Fireworks-wide minimal→none mapping for non-restricted models (glm-5.1)", async () => {
		const model = getBundledModel("fireworks", "glm-5.1") as Model<"openai-completions">;
		const body = await captureDisableReasoningPayload(model);
		expect(body.reasoning_effort).toBe("none");
	});
});

function createMockFetchForQwen(resolve: (value: Record<string, unknown>) => void): FetchImpl {
	const fetchMock: FetchImpl = Object.assign(
		async (_input: string | URL | Request, init?: RequestInit): Promise<Response> => {
			const payload = JSON.parse(typeof init?.body === "string" ? init.body : "{}") as Record<string, unknown>;
			resolve(payload);
			return createSseResponse([
				{
					id: "chatcmpl",
					object: "chat.completion.chunk",
					created: 0,
					model: "model",
					choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
				},
				"[DONE]",
			]);
		},
		{ preconnect: fetch.preconnect },
	);
	return fetchMock;
}
