import { describe, expect, it } from "bun:test";
import type { ResponseCreateParamsStreaming } from "@oh-my-pi/pi-ai/providers/openai-responses-wire";
import {
	applyChatCompletionsCompatPolicy,
	applyChatCompletionsReasoningParams,
	applyOpenAIExtraBody,
	applyResponsesCompatPolicy,
	type ChatCompletionsReasoningOptions,
	type OpenAICompletionsParams,
	resolveOpenAICompatPolicy,
} from "@oh-my-pi/pi-ai/providers/openai-shared";
import type { Model, ModelSpec, OpenAICompat } from "@oh-my-pi/pi-ai/types";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { Effort } from "@oh-my-pi/pi-catalog/effort";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";

function compatModel<TApi extends "openai-completions" | "openai-responses">(
	api: TApi,
	compat: OpenAICompat,
): Model<TApi> {
	return buildModel({
		id: "compat-reasoner",
		name: "Compat Reasoner",
		api,
		provider: "test-provider",
		baseUrl: "https://example.com/v1",
		reasoning: true,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 128_000,
		maxTokens: 4096,
		compat,
	} as ModelSpec<TApi>);
}

function localQwenModel(overrides: Partial<ModelSpec<"openai-completions">> = {}): Model<"openai-completions"> {
	const id = overrides.id ?? "qwen-3.6-27b";
	return buildModel({
		id,
		name: id,
		api: "openai-completions",
		provider: "llama.cpp",
		baseUrl: "http://127.0.0.1:8080/v1",
		reasoning: true,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 262_144,
		maxTokens: 32_768,
		...overrides,
	} satisfies ModelSpec<"openai-completions">);
}

function chatParams(): OpenAICompletionsParams {
	return { model: "compat-reasoner", messages: [], stream: true };
}

function responsesParams(): ResponseCreateParamsStreaming {
	return { model: "compat-reasoner", input: [], stream: true };
}

/** Applies one compat model to both wire adapters and returns the resulting bodies. */
function applyBoth(compat: OpenAICompat, options: { reasoning?: Effort; disableReasoning?: boolean }) {
	const chat = chatParams();
	const responses = responsesParams();
	applyChatCompletionsCompatPolicy(
		chat,
		resolveOpenAICompatPolicy(compatModel("openai-completions", compat), {
			endpoint: "chat-completions",
			...options,
		}),
	);
	applyResponsesCompatPolicy(
		responses,
		resolveOpenAICompatPolicy(compatModel("openai-responses", compat), { endpoint: "responses", ...options }),
		undefined,
	);
	return { chat, responses };
}

const OPENROUTER: OpenAICompat = { thinkingFormat: "openrouter", reasoningDisableMode: "openrouter-enabled-false" };
const ALIBABA = { provider: "alibaba", baseUrl: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1" };
const VLLM = { provider: "vllm", baseUrl: "http://127.0.0.1:8000/v1" };
const LM_STUDIO = { provider: "lm-studio", baseUrl: "http://127.0.0.1:1234/v1" };

describe("OpenAI compat policy", () => {
	it("suppresses reasoning on forced tool choice for both endpoints", () => {
		const compat: OpenAICompat = { ...OPENROUTER, disableReasoningOnForcedToolChoice: true };
		const toolChoice = { type: "function", name: "search" };
		for (const [api, endpoint] of [
			["openai-completions", "chat-completions"],
			["openai-responses", "responses"],
		] as const) {
			const policy = resolveOpenAICompatPolicy(compatModel(api, compat), {
				endpoint,
				reasoning: Effort.High,
				toolChoice,
			});
			expect(policy.reasoning.enabled).toBe(false);
			expect(policy.reasoning.disableReason).toBe("forced-tool-choice");
		}
	});

	it("encodes OpenRouter disabled reasoning through both wire adapters", () => {
		const { chat, responses } = applyBoth(OPENROUTER, { disableReasoning: true });
		expect(chat.reasoning).toEqual({ enabled: false });
		expect(responses.reasoning as unknown).toEqual({ enabled: false });
	});

	it("omits effort for both wire adapters from one catalog flag", () => {
		const { chat, responses } = applyBoth({ omitReasoningEffort: true }, { reasoning: Effort.High });
		expect(chat.reasoning_effort).toBeUndefined();
		expect(responses.reasoning).toBeUndefined();
	});

	it("leaves Responses input unchanged when reasoning is not requested", () => {
		const { responses } = applyBoth({}, {});
		expect(responses.reasoning).toBeUndefined();
		expect(responses.input).toEqual([]);
	});

	it("routes Token Plan qwen3.8-max effort selections onto the wire", () => {
		const model = getBundledModel<"openai-completions">("alibaba-token-plan", "qwen3.8-max");
		const apply = (options: { reasoning?: Effort; disableReasoning?: boolean }) => {
			const params = chatParams();
			const policy = resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", ...options });
			applyChatCompletionsCompatPolicy(params, policy);
			applyOpenAIExtraBody(params, policy.compat.extraBody);
			return params;
		};
		for (const effort of [Effort.Low, Effort.Medium, Effort.XHigh]) {
			const params = apply({ reasoning: effort });
			expect(params.reasoning_effort).toBe(effort);
			expect(params.enable_thinking).toBe(true);
			expect(params.chat_template_kwargs).toBeUndefined();
		}
		const disabled = apply({ disableReasoning: true });
		expect(disabled.reasoning_effort).toBeUndefined();
		expect(disabled.enable_thinking).toBe(false);
	});

	it("keeps Token Plan qwen3.8-max-preview on the enable_thinking dialect", () => {
		// The preview rides Alibaba's binary enable_thinking toggle, so effort
		// selections must not leak an unsupported reasoning_effort onto the wire.
		const model = getBundledModel<"openai-completions">("alibaba-token-plan", "qwen3.8-max-preview");
		const params = chatParams();
		applyChatCompletionsCompatPolicy(
			params,
			resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", reasoning: Effort.High }),
		);
		expect(params.enable_thinking).toBe(true);
		expect(params.reasoning_effort).toBeUndefined();
	});
});

describe("local chat-template compat flags", () => {
	// Local chat-template servers (llama.cpp & co.) reuse the slot's KV cache
	// only when prior assistant turns re-render byte-identically, `<think>`
	// included. `replayReasoningContent` replays preserved thinking as
	// `reasoning_content`; `qwenPreserveThinking` pairs `enable_thinking` with
	// `preserve_thinking` so the Qwen3.6+ template keeps `<think>` for assistants
	// that a new user message shifted past `last_query_index`.
	it.each<
		[string, "replayReasoningContent" | "qwenPreserveThinking", Partial<ModelSpec<"openai-completions">>, boolean]
	>([
		["LM Studio", "replayReasoningContent", LM_STUDIO, true],
		["vLLM", "replayReasoningContent", VLLM, true],
		// KV-cache reuse is a property of the server, not the provider id.
		["custom loopback", "replayReasoningContent", { provider: "custom", baseUrl: "http://localhost:9000/v1" }, true],
		["custom RFC1918", "replayReasoningContent", { provider: "custom", baseUrl: "http://10.0.0.42:8080/v1" }, true],
		[
			"custom mDNS",
			"replayReasoningContent",
			{ provider: "custom", baseUrl: "http://workstation.local:8080/v1" },
			true,
		],
		[
			"proxy with explicit override",
			"replayReasoningContent",
			{ provider: "litellm", baseUrl: "http://localhost:4000/v1", compat: { replayReasoningContent: true } },
			true,
		],
		// Cloud hosts gain nothing from the replay, and strict ones can 400 on the extra field.
		[
			"cloud OpenAI",
			"replayReasoningContent",
			{ id: "gpt-4o-mini", provider: "openai", baseUrl: "https://api.openai.com/v1" },
			false,
		],
		["LM Studio Qwen", "qwenPreserveThinking", LM_STUDIO, true],
		["vLLM Qwen", "qwenPreserveThinking", VLLM, true],
		["Ollama Qwen", "qwenPreserveThinking", { provider: "ollama", baseUrl: "http://localhost:11434/v1" }, true],
		[
			"custom loopback Qwen",
			"qwenPreserveThinking",
			{ provider: "custom", baseUrl: "http://localhost:9000/v1" },
			true,
		],
		[
			"custom RFC1918 Qwen",
			"qwenPreserveThinking",
			{ provider: "custom", baseUrl: "http://10.0.0.42:8080/v1" },
			true,
		],
		// Discovered models carry `reasoning: false`; upgrade-neutral repairs them.
		["discovered Qwen with reasoning=false", "qwenPreserveThinking", { reasoning: false }, true],
		// Auto-detection gates on the Qwen thinking dialect so the wire body stays minimal.
		["non-Qwen llama.cpp", "qwenPreserveThinking", { id: "deepseek-r1-32b", name: "DeepSeek R1 32B" }, false],
		["explicit opt-out", "qwenPreserveThinking", { compat: { qwenPreserveThinking: false } }, false],
	])("%s → %s", (_label, flag, overrides, expected) => {
		expect(localQwenModel(overrides).compat[flag]).toBe(expected);
	});

	it("repairs discovered local Qwen spec.reasoning=false to a reasoning model", () => {
		expect(localQwenModel({ reasoning: false }).reasoning).toBe(true);
	});
});

type QwenWire = Pick<
	OpenAICompletionsParams,
	"enable_thinking" | "reasoning_effort" | "preserve_thinking" | "chat_template_kwargs"
>;
type QwenCase = [
	string,
	Partial<ModelSpec<"openai-completions">>,
	ChatCompletionsReasoningOptions | undefined,
	QwenWire,
];

describe("Qwen chat-template wire shape", () => {
	const effortCases = [Effort.Low, Effort.Medium, Effort.XHigh].map((effort): QwenCase => [
		// Regression: the qwen dialects used to emit only `enable_thinking: true`,
		// so every effort selection ran at the template's xhigh default. Twin
		// emission: top-level for newer llama.cpp builds, kwargs for older ones.
		`llama.cpp Qwen3.8 effort ${effort}`,
		{ id: "qwen3.8-27b" },
		{ reasoning: effort },
		{
			enable_thinking: true,
			reasoning_effort: effort,
			preserve_thinking: true,
			chat_template_kwargs: { preserve_thinking: true, reasoning_effort: effort },
		},
	]);
	it.each<QwenCase>([
		...effortCases,
		[
			// vLLM's renderer reads chat_template_kwargs; NIM-style schemas reject
			// unknown top-level fields, so nothing may ride top-level here.
			"vLLM Qwen3.8 effort via kwargs only",
			{ id: "qwen3.8-27b", ...VLLM },
			{ reasoning: Effort.Medium },
			{
				chat_template_kwargs: {
					preserve_thinking: true,
					thinking: true,
					enable_thinking: true,
					reasoning_effort: Effort.Medium,
				},
			},
		],
		[
			// Escape hatch for strict local servers that reject unknown kwargs.
			"qwenTemplateReasoningEffort=false override",
			{ id: "qwen3.8-27b", compat: { qwenTemplateReasoningEffort: false } },
			{ reasoning: Effort.Medium },
			{ enable_thinking: true, preserve_thinking: true, chat_template_kwargs: { preserve_thinking: true } },
		],
		[
			// Qwen 3.6 templates have no reasoning_effort kwarg.
			"pre-3.8 local Qwen bare toggle",
			{},
			{ reasoning: Effort.High },
			{ enable_thinking: true, preserve_thinking: true, chat_template_kwargs: { preserve_thinking: true } },
		],
		[
			// Alibaba's qwen dialect rides only the top-level `enable_thinking`.
			"cloud Qwen without preserve_thinking",
			ALIBABA,
			{ reasoning: Effort.Medium },
			{ enable_thinking: true },
		],
		[
			// `preserve_thinking` is a HISTORY knob: the slot still holds earlier
			// `<think>` tokens, so it rides even when this turn does not think.
			"local Qwen with reasoning disabled",
			{},
			{ disableReasoning: true },
			{ enable_thinking: false, preserve_thinking: true, chat_template_kwargs: { preserve_thinking: true } },
		],
		[
			// Default request against a discovered model: thinking-off default rides,
			// history knob still rides.
			"discovered local Qwen default request",
			{ reasoning: false },
			undefined,
			{ enable_thinking: false, preserve_thinking: true, chat_template_kwargs: { preserve_thinking: true } },
		],
		[
			// NIM's schema is `additionalProperties: false` (#2299): both kwargs live
			// under chat_template_kwargs and must not clobber each other.
			"NVIDIA NIM Qwen",
			{ provider: "nvidia", baseUrl: "http://localhost:8000/v1" },
			{ reasoning: Effort.Medium },
			{ chat_template_kwargs: { enable_thinking: true, preserve_thinking: true } },
		],
		[
			"explicit qwenPreserveThinking on cloud Qwen",
			{ ...ALIBABA, compat: { qwenPreserveThinking: true } },
			{ reasoning: Effort.Medium },
			{ enable_thinking: true, preserve_thinking: true, chat_template_kwargs: { preserve_thinking: true } },
		],
		[
			"explicit qwenPreserveThinking opt-out on local Qwen",
			{ compat: { qwenPreserveThinking: false } },
			{ reasoning: Effort.Medium },
			{ enable_thinking: true },
		],
	])("%s", (_label, overrides, options, expected) => {
		const model = localQwenModel(overrides);
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, options);
		const { enable_thinking, reasoning_effort, preserve_thinking, chat_template_kwargs } = params;
		const wire: QwenWire = { enable_thinking, reasoning_effort, preserve_thinking, chat_template_kwargs };
		expect(wire).toEqual(expected);
	});
});

describe("serving-engine endpoint types", () => {
	type EngineWire = Pick<OpenAICompletionsParams, "reasoning_effort" | "enable_thinking" | "chat_template_kwargs">;
	const HOSTED = { provider: "hosted-deepseek", baseUrl: "https://llm.example.com/acme/deepseek/v1" };

	function engineModel(id: string, overrides: Partial<ModelSpec<"openai-completions">>): Model<"openai-completions"> {
		return buildModel({
			id,
			name: id,
			api: "openai-completions",
			provider: "custom-engine",
			baseUrl: "https://engine.example.com/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 131_072,
			maxTokens: 8192,
			...overrides,
		} satisfies ModelSpec<"openai-completions">);
	}

	function wire(model: Model<"openai-completions">, options: ChatCompletionsReasoningOptions): EngineWire {
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, options);
		const { reasoning_effort, enable_thinking, chat_template_kwargs } = params;
		return { reasoning_effort, enable_thinking, chat_template_kwargs };
	}

	const off = { disableReasoning: true } as const;

	it("SGLang DeepSeek turns thinking off through both template keys, never a low effort", () => {
		const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType: "sglang" });
		expect(wire(model, off)).toEqual({ chat_template_kwargs: { thinking: false, enable_thinking: false } });
	});

	it.each([Effort.Low, Effort.Max])("SGLang DeepSeek sends %s effort inside the template kwargs", effort => {
		const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType: "sglang" });
		expect(wire(model, { reasoning: effort })).toEqual({
			chat_template_kwargs: { thinking: true, enable_thinking: true, reasoning_effort: effort },
		});
	});

	it("the same custom provider without an endpoint type keeps the generic OpenAI dialect", () => {
		const model = engineModel("deepseek-v4.1-flash", HOSTED);
		expect(wire(model, off)).toEqual({ reasoning_effort: Effort.Low });
	});

	it("vLLM Qwen 3.8 keeps preserve_thinking beside both template keys and the effort", () => {
		const model = engineModel("qwen3.8-27b", {
			provider: "workstation",
			providerType: "vllm",
			baseUrl: "http://127.0.0.1:8000/v1",
		});
		expect(wire(model, { reasoning: Effort.Low })).toEqual({
			chat_template_kwargs: {
				preserve_thinking: true,
				thinking: true,
				enable_thinking: true,
				reasoning_effort: Effort.Low,
			},
		});
		expect(wire(model, off)).toEqual({
			chat_template_kwargs: { preserve_thinking: true, thinking: false, enable_thinking: false },
		});
	it("routes local Qwen3.8 effort selections onto the chat template (llama.cpp qwen dialect)", () => {
		// Regression: the qwen dialects used to emit only `enable_thinking: true`,
		// so every effort selection ran at the template's xhigh default.
		const model = localQwenModel({ id: "qwen3.8-27b" });
		for (const effort of [Effort.Low, Effort.Medium, Effort.XHigh]) {
			const params = chatParams();
			applyChatCompletionsCompatPolicy(
				params,
				resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", reasoning: effort }),
			);
			// Twin emission: top-level for newer llama.cpp builds, kwargs for
			// older builds — and the preserve_thinking kwarg must survive.
			expect(params.enable_thinking).toBe(true);
			expect(params.reasoning_effort).toBe(effort);
			expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true, reasoning_effort: effort });
			expect(params.preserve_thinking).toBe(true);
		}
	});

	it("routes local Qwen3.8 effort selections via chat_template_kwargs only on vLLM", () => {
		// vLLM's renderer reads chat_template_kwargs; NIM-style schemas reject
		// unknown top-level fields, so nothing may ride top-level here.
		const model = localQwenModel({ id: "qwen3.8-27b", provider: "vllm", baseUrl: "http://127.0.0.1:8000/v1" });
		const params = chatParams();
		applyChatCompletionsCompatPolicy(
			params,
			resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", reasoning: Effort.Medium }),
		);
		expect(params.enable_thinking).toBeUndefined();
		expect(params.reasoning_effort).toBeUndefined();
		expect(params.chat_template_kwargs).toEqual({
			preserve_thinking: true,
			enable_thinking: true,
			reasoning_effort: Effort.Medium,
		});
	});

	it("honors a user compat override disabling the template effort dialect", () => {
		// Escape hatch for strict local servers (Ninfer-style) that reject
		// unknown chat_template_kwargs: `qwenTemplateReasoningEffort: false` in
		// models.yml must suppress the kwarg and revert to the pre-effort wire
		// shape without disturbing thinking or preserve_thinking.
		const model = localQwenModel({ id: "qwen3.8-27b", compat: { qwenTemplateReasoningEffort: false } });
		const params = chatParams();
		applyChatCompletionsCompatPolicy(
			params,
			resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", reasoning: Effort.Medium }),
		);
		expect(params.enable_thinking).toBe(true);
		expect(params.reasoning_effort).toBeUndefined();
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it("keeps pre-3.8 local Qwen on the bare enable_thinking toggle", () => {
		// Qwen 3.6 templates have no reasoning_effort kwarg; leaking one would
		// inject an undefined template variable for zero benefit.
		const model = localQwenModel();
		const params = chatParams();
		applyChatCompletionsCompatPolicy(
			params,
			resolveOpenAICompatPolicy(model, { endpoint: "chat-completions", reasoning: Effort.High }),
		);
		expect(params.enable_thinking).toBe(true);
		expect(params.reasoning_effort).toBeUndefined();
		// Twin emission: top-level and kwargs, so llama.cpp / vLLM / SGLang /
		// Alibaba template shapes all preserve `<think>` for older assistants.
		expect(params.preserve_thinking).toBe(true);
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it.each(["vllm", "sglang"])("%s gpt-oss keeps Harmony's top-level reasoning_effort", providerType => {
		const model = engineModel("gpt-oss-120b", { providerType });
		expect(wire(model, { reasoning: Effort.Medium })).toEqual({ reasoning_effort: Effort.Medium });
	});

	it.each(["tensorrt-llm", "mistral.rs"])(
		"%s turns DeepSeek thinking off with a top-level none effort, never template kwargs",
		providerType => {
			const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType });
			expect(wire(model, off)).toEqual({ reasoning_effort: "none" });
			expect(wire(model, { reasoning: Effort.Low })).toEqual({ reasoning_effort: Effort.Low });
		},
	);

	it("mistral.rs clamps efforts outside its off/low/medium/high/xhigh vocabulary", () => {
		const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType: "mistral.rs" });
		expect(wire(model, { reasoning: Effort.Max })).toEqual({ reasoning_effort: Effort.XHigh });
		expect(wire(model, { reasoning: Effort.Minimal })).toEqual({ reasoning_effort: Effort.Low });
	});

	it("koboldcpp keeps a class ladder over its own, and sends the top rung as the engine's highest budget", () => {
		const deepseek = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType: "koboldcpp" });
		expect(deepseek.thinking?.efforts).toEqual([Effort.Low, Effort.High, Effort.Max]);
		expect(wire(deepseek, { reasoning: Effort.Max })).toEqual({ reasoning_effort: Effort.High });
		expect(wire(deepseek, off)).toEqual({ reasoning_effort: "none" });

		const unclassified = engineModel("my-finetune", { providerType: "koboldcpp" });
		expect(unclassified.thinking?.efforts).toEqual([Effort.Minimal, Effort.Low, Effort.Medium, Effort.High]);
	});

	it("xinference toggles top-level enable_thinking and never sends an effort", () => {
		const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType: "xinference" });
		expect(wire(model, off)).toEqual({ enable_thinking: false });
		expect(wire(model, { reasoning: Effort.Max })).toEqual({ enable_thinking: true });
	});

	it.each(["dynamo", "lmdeploy", "mlx-lm", "tabbyapi", "localai"])(
		"%s sends DeepSeek thinking and effort inside the template kwargs",
		providerType => {
			const model = engineModel("deepseek-v4.1-flash", { ...HOSTED, providerType });
			expect(wire(model, off)).toEqual({ chat_template_kwargs: { thinking: false, enable_thinking: false } });
			expect(wire(model, { reasoning: Effort.Low })).toEqual({
				chat_template_kwargs: { thinking: true, enable_thinking: true, reasoning_effort: Effort.Low },
			});
		},
	);
});

describe("local chat-template history replay compat", () => {
	// Local chat-template servers (llama.cpp & co.) reuse the slot's KV cache
	// only when prior assistant turns re-render byte-identically, `<think>`
	// included. `replayReasoningContent` replays preserved thinking as
	// `reasoning_content`; `qwenPreserveThinking` pairs `enable_thinking` with
	// `preserve_thinking` so the Qwen3.6+ template keeps `<think>` for assistants
	// that a new user message shifted past `last_query_index`.
	it("auto-enables replayReasoningContent for LM Studio and vLLM thinking models", () => {
		// Their llama.cpp-style backends share the chat-template KV-cache reuse model.
		const lmStudio = localQwenModel({ provider: "lm-studio", baseUrl: "http://127.0.0.1:1234/v1" }).compat;
		const vllm = localQwenModel({ provider: "vllm", baseUrl: "http://127.0.0.1:8000/v1" }).compat;
		expect(lmStudio.replayReasoningContent).toBe(true);
		expect(vllm.replayReasoningContent).toBe(true);
	});

	it("auto-enables replayReasoningContent for custom providers on loopback baseUrls", () => {
		// User-defined `provider: "custom"` pointed at a local sglang/Triton/etc.
		// inference server still benefits — KV-cache reuse is a property of the
		// server, not the provider id.
		const loopback = localQwenModel({ provider: "custom", baseUrl: "http://localhost:9000/v1" }).compat;
		const rfc1918 = localQwenModel({ provider: "custom", baseUrl: "http://10.0.0.42:8080/v1" }).compat;
		const mdns = localQwenModel({ provider: "custom", baseUrl: "http://workstation.local:8080/v1" }).compat;
		expect(loopback.replayReasoningContent).toBe(true);
		expect(rfc1918.replayReasoningContent).toBe(true);
		expect(mdns.replayReasoningContent).toBe(true);
	});

	it("honors an explicit replayReasoningContent override on a proxy provider", () => {
		// Escape hatch for a user who knows their LiteLLM deployment fronts a
		// llama.cpp-style backend that benefits from the replay.
		const optedIn = localQwenModel({
			provider: "litellm",
			baseUrl: "http://localhost:4000/v1",
			compat: { replayReasoningContent: true },
		}).compat;
		expect(optedIn.replayReasoningContent).toBe(true);
	});

	it("leaves replayReasoningContent off for cloud OpenAI-compatible providers", () => {
		// Hosts that don't reconstruct `<think>` from `reasoning_content` gain
		// nothing from the replay, and strict ones can 400 on the extra field.
		const openai = buildModel({
			id: "gpt-4o-mini",
			name: "GPT-4o mini",
			api: "openai-completions",
			provider: "openai",
			baseUrl: "https://api.openai.com/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 128_000,
			maxTokens: 16_384,
		} satisfies ModelSpec<"openai-completions">).compat;
		expect(openai.replayReasoningContent).toBe(false);
	});

	it("auto-enables qwenPreserveThinking for the other built-in local providers + Qwen", () => {
		const lmStudio = localQwenModel({ provider: "lm-studio", baseUrl: "http://127.0.0.1:1234/v1" }).compat;
		const vllm = localQwenModel({ provider: "vllm", baseUrl: "http://127.0.0.1:8000/v1" }).compat;
		const ollama = localQwenModel({ provider: "ollama", baseUrl: "http://localhost:11434/v1" }).compat;
		expect(lmStudio.qwenPreserveThinking).toBe(true);
		expect(vllm.qwenPreserveThinking).toBe(true);
		expect(ollama.qwenPreserveThinking).toBe(true);
	});

	it("auto-enables qwenPreserveThinking for custom providers on loopback baseUrls + Qwen", () => {
		const loopback = localQwenModel({ provider: "custom", baseUrl: "http://localhost:9000/v1" }).compat;
		const rfc1918 = localQwenModel({ provider: "custom", baseUrl: "http://10.0.0.42:8080/v1" }).compat;
		expect(loopback.qwenPreserveThinking).toBe(true);
		expect(rfc1918.qwenPreserveThinking).toBe(true);
	});

	it("leaves qwenPreserveThinking off for non-Qwen models on local llama.cpp", () => {
		// Non-Qwen templates ignore the param either way, but auto-detection
		// gates on the Qwen thinking dialect so the wire body stays minimal.
		const deepseek = localQwenModel({ id: "deepseek-r1-32b", name: "DeepSeek R1 32B" }).compat;
		expect(deepseek.qwenPreserveThinking).toBe(false);
	});

	it("does NOT emit preserve_thinking for cloud Qwen + thinking", () => {
		const model = localQwenModel({
			provider: "alibaba",
			baseUrl: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
		});
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { reasoning: Effort.Medium });
		expect(params.enable_thinking).toBe(true);
		expect(params.preserve_thinking).toBeUndefined();
		// `chat_template_kwargs` stays unset — Alibaba's qwen dialect rides
		// only the top-level `enable_thinking`.
		expect(params.chat_template_kwargs).toBeUndefined();
	});

	it("emits preserve_thinking even when reasoning is disabled on local Qwen (history-only knob)", () => {
		// `preserve_thinking` controls how PRIOR assistant turns render in
		// the template, not whether THIS turn thinks. When the caller
		// disables reasoning (e.g. `/think off`), the slot still holds
		// `<think>...</think>` tokens from earlier thinking turns; strip
		// them in re-render and llama.cpp invalidates at the first
		// historic `<think>`. Keep the kwarg on for every Qwen + local
		// request the compat flag covers.
		const model = localQwenModel();
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { disableReasoning: true });
		expect(params.enable_thinking).toBe(false);
		expect(params.preserve_thinking).toBe(true);
		// Disable encoding rides the top-level `enable_thinking: false`
		// field for the `qwen` dialect; `chat_template_kwargs` only
		// carries the hoisted `preserve_thinking` mirror.
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it("repairs discovered local Qwen with spec.reasoning=false via upgrade-neutral", () => {
		// `discoverOpenAICompatibleModels` stamps `reasoning: false` on
		// every model from a generic `/v1/models` endpoint, but the reviewed
		// `thinking-upgrade-neutral` policy repairs stale capability metadata
		// for the llama.cpp Qwen class: the built model reports reasoning
		// support with the reviewed effort ladder, so default requests behave
		// exactly like explicitly-declared thinking models.
		const compat = localQwenModel({ reasoning: false }).compat;
		expect(compat.qwenPreserveThinking).toBe(true);

		const model = localQwenModel({ reasoning: false });
		expect(model.reasoning).toBe(true);
		const params = chatParams();
		// No `reasoning` option — mirrors a default request against a
		// discovered model whose spec hardcodes `reasoning: false`.
		applyChatCompletionsReasoningParams(params, model, model.compat, undefined);
		// No effort requested, so the thinking-off default rides; the server
		// template default would think. `preserve_thinking` still rides so
		// HISTORY rendering keeps the `<think>` blocks intact.
		expect(params.enable_thinking).toBe(false);
		expect(params.preserve_thinking).toBe(true);
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it("emits preserve_thinking for discovered local Qwen even when caller passes disableReasoning", () => {
		// The explicit thinking-off toggle rides alongside the history knob so
		// the local slot keeps reusing the prefix from prior thinking-on turns.
		const model = localQwenModel({ reasoning: false });
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { disableReasoning: true });
		expect(params.enable_thinking).toBe(false);
		expect(params.preserve_thinking).toBe(true);
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it("omits top-level preserve_thinking for NVIDIA NIM Qwen (qwen-chat-template dialect)", () => {
		// NVIDIA NIM serves Qwen with the `qwen-chat-template` dialect:
		// `enable_thinking` and `preserve_thinking` both live under
		// `chat_template_kwargs` because NIM's request schema is
		// `additionalProperties: false` and rejects every unknown
		// top-level field (#2299). The spread-merge in the encoder still has
		// to keep both kwargs alongside one another rather than clobbering
		// `preserve_thinking`.
		const model = localQwenModel({
			provider: "nvidia",
			baseUrl: "http://localhost:8000/v1",
		});
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { reasoning: Effort.Medium });
		expect(params.chat_template_kwargs).toEqual({ enable_thinking: true, preserve_thinking: true });
		// Top-level field MUST stay unset or NIM rejects the whole request.
		expect(params.preserve_thinking).toBeUndefined();
		expect(params.enable_thinking).toBeUndefined();
	});

	it("honors an explicit qwenPreserveThinking override on cloud Qwen", () => {
		// Escape hatch for power users who run a cloud-fronted llama.cpp /
		// vLLM and know the template benefits from the replay.
		const model = localQwenModel({
			provider: "alibaba",
			baseUrl: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
			compat: { qwenPreserveThinking: true },
		});
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { reasoning: Effort.Medium });
		expect(params.preserve_thinking).toBe(true);
		expect(params.chat_template_kwargs).toEqual({ preserve_thinking: true });
	});

	it("honors an explicit qwenPreserveThinking opt-out on local Qwen", () => {
		const model = localQwenModel({ compat: { qwenPreserveThinking: false } });
		expect(model.compat.qwenPreserveThinking).toBe(false);
		const params = chatParams();
		applyChatCompletionsReasoningParams(params, model, model.compat, { reasoning: Effort.Medium });
		expect(params.enable_thinking).toBe(true);
		expect(params.preserve_thinking).toBeUndefined();
	});
});
