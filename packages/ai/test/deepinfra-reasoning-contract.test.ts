// Wire regression from oh-my-pi#9522: the DeepInfra host, not the client, applies DeepSeek's dialect.
import { expect, it } from "bun:test";
import { convertMessages } from "@oh-my-pi/pi-ai/providers/openai-completions";
import type { AssistantMessage, ToolCall } from "@oh-my-pi/pi-ai/types";
import { assistantMessage } from "./helpers/tai8";
import { scriptedChat, testModel } from "./helpers/uai7";

const baseUrl = "https://api.deepinfra.com/v1/openai";
const model = testModel({
	id: "deepseek-ai/DeepSeek-V4-Flash-0731",
	api: "openai-completions",
	provider: "deepinfra",
	baseUrl,
	reasoning: true,
	cost: { input: 0.27, output: 0.4, cacheRead: 0.054, cacheWrite: 0 },
	contextWindow: 163_840,
	maxTokens: 65_536,
});

it.each(["low", "high", "max", undefined] as const)(
	"sends only the wire-exact effort %j to DeepInfra",
	async reasoning => {
		const { url, payload, result } = await scriptedChat(model, { reasoning });
		expect(result.stopReason).toBe("stop");
		expect(url).toBe(`${baseUrl}/chat/completions`);
		expect(payload.reasoning_effort).toBe(reasoning);
		for (const field of ["thinking", "reasoning", "enable_thinking", "chat_template_kwargs"]) {
			expect(payload).not.toHaveProperty(field);
		}
	},
);

it("joins reasoning_content deltas into a thinking block ahead of the answer", async () => {
	const { result } = await scriptedChat(model, { reasoning: "high" }, [
		{ reasoning_content: '1. The user asks "What is 2+2?"' },
		{ reasoning_content: " Trivial arithmetic." },
		{ content: "4" },
	]);
	expect(result.stopReason).toBe("stop");
	expect(result.content).toEqual([
		{
			type: "thinking",
			thinking: '1. The user asks "What is 2+2?" Trivial arithmetic.',
			thinkingSignature: "reasoning_content",
			summary: false,
			duration: expect.any(Number),
		},
<<<<<<< HEAD
		{ type: "text", text: "4" },
	]);
});

const call: ToolCall = { type: "toolCall", id: "call_read", name: "read", arguments: { path: "README.md" } };
const thinking = "I should read the file before answering.";

it.each<[string, AssistantMessage["content"], string]>([
	[
		"a signed reasoning/tool turn",
		[{ type: "thinking", thinking, thinkingSignature: "reasoning_content" }, call],
		thinking,
	],
	["a tool-only turn", [call], ""],
	["an ordinary text turn", [{ type: "text", text: "Earlier answer" }], ""],
])("uses reasoning_content (never a synthetic placeholder) on %s", (_name, content, reasoning_content) => {
	const turn = assistantMessage(content, { api: model.api, provider: model.provider, model: model.id });
	const messages = convertMessages(model, { messages: [turn] }, model.compat);
	const assistant = messages.find(message => message.role === "assistant");
	expect(assistant).toMatchObject({ reasoning_content });
	if (content[0]?.type === "toolCall") expect(assistant).toMatchObject({ content: "" });
=======
		stopReason: "toolUse",
		timestamp: Date.now(),
	};
}

interface AssistantWireMessage {
	role: "assistant";
	content?: unknown;
	reasoning_content?: unknown;
}

function findAssistantWireMessage(messages: readonly unknown[] | undefined): AssistantWireMessage | undefined {
	return messages?.find(
		(message): message is AssistantWireMessage =>
			typeof message === "object" && message !== null && (message as { role?: unknown }).role === "assistant",
	);
}

describe("DeepInfra reasoning wire contract (oh-my-pi#9522)", () => {
	it("resolves the DeepSeek replay contract on the deepinfra host", () => {
		const compat = deepinfraDeepseekModel().compat;
		// Plain OpenAI dialect — the server owns DeepSeek-specific encoding.
		expect(compat.thinkingFormat).toBe("openai");
		expect(compat.supportsReasoningEffort).toBe(true);
		// Tool-turn replay is the load-bearing client behavior; synthetic
		// placeholders are rejected upstream.
		expect(compat.requiresReasoningContentForToolCalls).toBe(true);
		expect(compat.requiresReasoningContentForAllAssistantTurns).toBe(true);
		expect(compat.allowsSyntheticReasoningContentForToolCalls).toBe(false);
		expect(compat.reasoningContentField).toBe("reasoning_content");
	});

	it("resolves DeepSeek's wire-exact low/high/max tiers through the compat engine", () => {
		const model = deepinfraDeepseekModel();
		// V4 Flash's real tiers are low/high (default thinking mode) and max
		// (max-effort mode). The wire literals pass through unmapped —
		// DeepInfra accepts them verbatim (`max` aliases `xhigh`).
		expect(model.thinking?.efforts).toEqual([Effort.Low, Effort.High, Effort.Max]);
		expect(model.thinking?.effortMap).toBeUndefined();
	});

	it("gates thinking on via bare reasoning_effort with no DeepSeek-dialect fields", async () => {
		const { url, payload } = await captureRequestPayload(deepinfraDeepseekModel(), { reasoning: "high" });
		// The captured accepted request: POST /v1/openai/chat/completions with
		// messages + reasoning_effort only.
		expect(url).toBe(`${DEEPINFRA_BASE_URL}/chat/completions`);
		expect(payload.reasoning_effort).toBe("high");
		// No alternate thinking dialects may leak onto the wire.
		expect(payload.thinking).toBeUndefined();
		expect(payload.reasoning).toBeUndefined();
		expect(payload.enable_thinking).toBeUndefined();
		expect(payload.chat_template_kwargs).toBeUndefined();
	});

	it("sends the max-effort tier as the literal `max`", async () => {
		const { payload } = await captureRequestPayload(deepinfraDeepseekModel(), { reasoning: "max" });
		expect(payload.reasoning_effort).toBe("max");
	});

	it("omits reasoning_effort entirely when no effort is requested (off is the model default)", async () => {
		const { payload } = await captureRequestPayload(deepinfraDeepseekModel(), {});
		expect(payload.reasoning_effort).toBeUndefined();
		expect(payload.thinking).toBeUndefined();
		expect(payload.reasoning).toBeUndefined();
	});

	it("parses streamed delta.reasoning_content into a thinking block ahead of content", async () => {
		const model = deepinfraDeepseekModel();
		const fetchMock: FetchImpl = Object.assign(
			async (_input: string | URL | Request, _init?: RequestInit): Promise<Response> =>
				createSseResponse([
					// Captured response shape, thinking on: reasoning_content
					// streams first, content carries only the final answer.
					deltaChunk(model, { reasoning_content: '1. The user asks "What is 2+2?"' }),
					deltaChunk(model, { reasoning_content: " Trivial arithmetic." }),
					deltaChunk(model, { content: "4" }),
					finishChunk(model),
					"[DONE]",
				]),
			{ preconnect: fetch.preconnect },
		);
		const result = await streamOpenAICompletions(model, capturedUserTurn, {
			apiKey: "test-key",
			fetch: fetchMock,
			reasoning: "high",
		}).result();
		expect(result.stopReason).toBe("stop");
		expect(result.content).toEqual([
			{
				type: "thinking",
				thinking: '1. The user asks "What is 2+2?" Trivial arithmetic.',
				thinkingSignature: "reasoning_content",
				summary: false,
			},
			{ type: "text", text: "4" },
		]);
	});

	it("replays reasoning_content verbatim on assistant tool-call turns", () => {
		const model = deepinfraDeepseekModel();
		const turn = assistantTurn(model, [
			{
				type: "thinking",
				thinking: "I should read the file before answering.",
				thinkingSignature: "reasoning_content",
			} as ThinkingContent,
			{
				type: "toolCall",
				id: "call_deepinfra_replay",
				name: "read",
				arguments: { path: "README.md" },
			} as ToolCall,
		]);
		const messages = convertMessages(model, { messages: [turn] }, model.compat);
		const assistant = findAssistantWireMessage(messages);
		expect(assistant).toBeDefined();
		expect(assistant?.reasoning_content).toBe("I should read the file before answering.");
	});

	it("falls back to empty-string reasoning_content on tool-call turns, never the synthetic placeholder", () => {
		const model = deepinfraDeepseekModel();
		const turn = assistantTurn(model, [
			{
				type: "toolCall",
				id: "call_deepinfra_stripped",
				name: "read",
				arguments: { path: "README.md" },
			} as ToolCall,
		]);
		const messages = convertMessages(model, { messages: [turn] }, model.compat);
		const assistant = findAssistantWireMessage(messages);
		expect(assistant).toBeDefined();
		expect(assistant?.reasoning_content).toBe("");
	});

	it("normalizes tool-only assistant content to '' when the reasoning_content placeholder is injected", () => {
		// DeepSeek rejects null content alongside reasoning_content, so a pure
		// tool-use turn (no text part) must replay `content: ""`.
		const model = deepinfraDeepseekModel();
		const turn = assistantTurn(model, [
			{
				type: "toolCall",
				id: "call_deepinfra_tool_only",
				name: "list_files",
				arguments: { path: "." },
			} as ToolCall,
		]);
		const messages = convertMessages(model, { messages: [turn] }, model.compat);
		const assistant = findAssistantWireMessage(messages);
		expect(assistant).toBeDefined();
		expect(assistant?.content).toBe("");
	});
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
});
