import { describe, expect, it } from "bun:test";
import { convertCodexResponsesMessages } from "@oh-my-pi/pi-ai/providers/openai-codex-responses";
import type { ResponseInput } from "@oh-my-pi/pi-ai/providers/openai-responses-wire";
import { buildResponsesInput } from "@oh-my-pi/pi-ai/providers/openai-shared";
<<<<<<< HEAD
import type { AssistantMessage, Message, Model, ModelSpec } from "@oh-my-pi/pi-ai/types";
import { createOpenAIResponsesHistoryPayload } from "@oh-my-pi/pi-ai/utils";
import { createCodexModel } from "./helpers";
import { assistantMessage, testModel, toolResultMessage } from "./helpers/uai2";

// Literal Harmony analysis-channel marker. openai-codex/gpt-oss reject any request whose input carries this
// reserved control-token spelling as data (invalid_prompt / "Request blocked"), permanently poisoning the session.
const MARKER = "<|channel|>analysis";
const ESCAPED = "<\\|channel\\|>analysis";
// ESCAPED as it appears inside a JSON `function_call.arguments` document (the backslash doubles).
const ESCAPED_JSON = "<\\\\|channel\\\\|>analysis";

const responsesModel = (provider: string, id: string, spec: Partial<ModelSpec<"openai-responses">> = {}) =>
	testModel("openai-responses", provider, id, spec);
const gptOss = responsesModel("openai", "gpt-oss-120b", { baseUrl: "https://api.openai.com/v1" });
const claude = responsesModel("openrouter", "claude-sonnet-4", { baseUrl: "https://openrouter.ai/api/v1" });
const codex = () => createCodexModel("gpt-oss-120b");
const codexTurn = (content: AssistantMessage["content"], extra: Partial<AssistantMessage> = {}) =>
	assistantMessage(content, {
		api: "openai-codex-responses",
		provider: "openai-codex",
		model: "gpt-oss-120b",
		stopReason: "stop",
		...extra,
	});

function poisonedHistory(): Message[] {
	return [
		{ role: "user", timestamp: 0, content: `please summarize ${MARKER} marker` },
		codexTurn([{ type: "toolCall", id: "call_1", name: "grep", arguments: { pattern: "channel" } }]),
		toolResultMessage("call_1", `omp://toolconv/harmony.md: ${MARKER}\nmore docs`, { toolName: "grep" }),
	];
}

/** A user turn replaying stored native-history `items` verbatim via providerPayload. */
function replayedUser(items: unknown[]): Message {
	return {
		role: "user",
		timestamp: 0,
		content: "continue",
		providerPayload: createOpenAIResponsesHistoryPayload("openai", items as never),
	};
=======
import type { AssistantMessage, Context, ToolResultMessage, UserMessage } from "@oh-my-pi/pi-ai/types";
import { createOpenAIResponsesHistoryPayload } from "@oh-my-pi/pi-ai/utils";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { createCodexModel } from "./helpers";

// Literal Harmony analysis-channel marker. openai-codex/gpt-oss reject any
// request whose input carries this reserved control-token spelling as data
// (invalid_prompt / "Request blocked"), permanently poisoning the session.
const MARKER = "<|channel|>analysis";
const ESCAPED = "<\\|channel\\|>analysis";
// JSON-encoded spelling of ESCAPED as it appears inside a `function_call.arguments`
// document (the JSON-preserving escape doubles the backslash).
const ESCAPED_JSON = "<\\\\|channel\\\\|>analysis";

const ZERO_USAGE = {
	input: 0,
	output: 0,
	cacheRead: 0,
	cacheWrite: 0,
	totalTokens: 0,
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
};

function harmonyPoisonedContext(): { context: Context; user: UserMessage; toolResult: ToolResultMessage } {
	const user: UserMessage = {
		role: "user",
		timestamp: 0,
		content: `please summarize ${MARKER} marker`,
	};
	const assistant: AssistantMessage = {
		role: "assistant",
		content: [{ type: "toolCall", id: "call_1", name: "grep", arguments: { pattern: "channel" } }],
		api: "openai-codex-responses",
		provider: "openai-codex",
		model: "gpt-oss-120b",
		usage: ZERO_USAGE,
		stopReason: "stop",
		timestamp: 0,
	};
	const toolResult: ToolResultMessage = {
		role: "toolResult",
		toolCallId: "call_1",
		toolName: "grep",
		isError: false,
		content: [{ type: "text", text: `omp://toolconv/harmony.md: ${MARKER}\nmore docs` }],
		timestamp: 0,
	};
	return { context: { messages: [user, assistant, toolResult] }, user, toolResult };
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
}

/** Flatten every free-text field an openai-responses input item can carry. */
function collectWireText(items: ResponseInput): string {
	const parts: string[] = [];
	for (const item of items) {
<<<<<<< HEAD
		const record: Record<string, unknown> = { ...item };
		for (const key of ["output", "arguments", "input", "content"] as const) {
			const value = record[key];
			if (typeof value === "string") parts.push(value);
			else if (key === "content" && Array.isArray(value)) {
				for (const part of value) if (typeof part?.text === "string") parts.push(part.text);
=======
		if ("output" in item && typeof item.output === "string") parts.push(item.output);
		if ("arguments" in item && typeof item.arguments === "string") parts.push(item.arguments);
		if ("input" in item && typeof item.input === "string") parts.push(item.input);
		if ("content" in item) {
			const content = item.content;
			if (typeof content === "string") {
				parts.push(content);
			} else if (Array.isArray(content)) {
				for (const part of content) {
					if (part && typeof part === "object" && "text" in part && typeof part.text === "string") {
						parts.push(part.text);
					}
				}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			}
		}
	}
	return parts.join("\n");
}

<<<<<<< HEAD
function responsesWire(model: Model<"openai-responses">, messages: Message[]): string {
	return collectWireText(
		buildResponsesInput({
			model,
			context: { messages },
			strictResponsesPairing: false,
			supportsImageDetailOriginal: false,
			nativeHistory: { replay: true, filterReasoning: false },
		}),
	);
}

function expectEscaped(wire: string): void {
	expect(wire).toContain(ESCAPED);
	expect(wire).not.toContain(MARKER);
}

describe("Harmony control-token escaping at the request boundary", () => {
	it("escapes markers in codex user text and tool results without mutating persisted history", () => {
		const messages = poisonedHistory();
		expectEscaped(collectWireText(convertCodexResponsesMessages(codex(), { messages })));
		expect(messages).toEqual(poisonedHistory());
	});

	it.each<[string, Model<"openai-responses">, boolean]>([
		["harmony models", gptOss, true],
		["non-harmony models (anthropic family)", claude, false],
		// The catalog id carries lineage while requestModelId is an opaque Azure deployment name.
		[
			"deployment aliases with resolved gpt-oss identity",
			responsesModel("azure", "gpt-oss-120b", {
				requestModelId: "my-azure-deployment",
				baseUrl: "https://example.openai.azure.com",
			}),
			true,
		],
	])("the shared openai-responses builder escapes for %s: %p", (_label, model, escaped) => {
		const wire = responsesWire(model, poisonedHistory());
		if (escaped) expectEscaped(wire);
		else expect(wire).toContain(MARKER);
	});

	// Stored turns replayed via providerPayload bypass convertResponsesInputContent entirely.
	it.each([
		[
			"typed message and function_call_output items",
			[
				{ type: "message", role: "user", content: [{ type: "input_text", text: `stored ${MARKER} turn` }] },
				{ type: "function_call_output", call_id: "call_x", output: `tool said ${MARKER}` },
			],
		],
		// Documented EasyInputMessage shape `{ role, content }` with no `type`, persisted verbatim by the responses server.
		[
			"EasyInputMessage items without a type",
			[{ role: "user", content: [{ type: "input_text", text: `typeless ${MARKER} turn` }] }],
		],
	])("escapes replayed native-history %s", (_label, items) => {
		expectEscaped(responsesWire(gptOss, [replayedUser(items)]));
	});

	it("escapes model-authored tool-call arguments in replayed codex assistant history", () => {
		// The model wrote an article *about* Harmony: its stored function_call arguments legitimately carry the marker.
		const storedArguments = JSON.stringify({ path: "post.md", content: `intro ${MARKER} outro` });
		const assistant = codexTurn([{ type: "toolCall", id: "call_w", name: "write", arguments: { path: "post.md" } }], {
			providerPayload: createOpenAIResponsesHistoryPayload("openai-codex", [
				{ type: "function_call", call_id: "call_w", name: "write", arguments: storedArguments },
			]),
		});
		const items = convertCodexResponsesMessages(codex(), {
			messages: [assistant, toolResultMessage("call_w", "wrote post.md", { toolName: "write" })],
		});
		expect(collectWireText(items)).not.toContain(MARKER);
		// Arguments stay a valid JSON document that decodes to the inert spelling.
		const argumentsOnWire = items.findLast(item => item.type === "function_call")?.arguments ?? "";
=======
describe("Harmony control-token escaping at the request boundary", () => {
	it("escapes markers in codex user text and tool results without mutating persisted history", () => {
		const model = createCodexModel("gpt-oss-120b");
		const { context, user, toolResult } = harmonyPoisonedContext();

		const wire = collectWireText(convertCodexResponsesMessages(model, context));

		expect(wire).toContain(ESCAPED);
		expect(wire).not.toContain(MARKER);

		// Persisted messages must stay byte-for-byte identical.
		expect(user.content).toBe(`please summarize ${MARKER} marker`);
		expect(toolResult.content[0]).toMatchObject({ type: "text", text: expect.stringContaining(MARKER) });
	});

	it("escapes markers on the shared openai-responses builder for harmony models", () => {
		const model = buildModel({
			id: "gpt-oss-120b",
			name: "gpt-oss-120b",
			api: "openai-responses",
			provider: "openai",
			baseUrl: "https://api.openai.com/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 272000,
			maxTokens: 128000,
		});
		const { context } = harmonyPoisonedContext();

		const wire = collectWireText(
			buildResponsesInput({ model, context, strictResponsesPairing: false, supportsImageDetailOriginal: false }),
		);

		expect(wire).toContain(ESCAPED);
		expect(wire).not.toContain(MARKER);
	});

	it("leaves non-harmony models (anthropic family) untouched", () => {
		const model = buildModel({
			id: "claude-sonnet-4",
			name: "claude-sonnet-4",
			api: "openai-responses",
			provider: "openrouter",
			baseUrl: "https://openrouter.ai/api/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 200000,
			maxTokens: 64000,
		});
		const { context } = harmonyPoisonedContext();

		const wire = collectWireText(
			buildResponsesInput({ model, context, strictResponsesPairing: false, supportsImageDetailOriginal: false }),
		);

		expect(wire).toContain(MARKER);
	});

	it("uses resolved gpt-oss identity for deployment/catalog aliases", () => {
		// The catalog id carries lineage while requestModelId is an opaque Azure
		// deployment name. The request boundary consumes the resolved identity.
		const model = buildModel({
			id: "gpt-oss-120b",
			requestModelId: "my-azure-deployment",
			name: "my-azure-deployment",
			api: "openai-responses",
			provider: "azure",
			baseUrl: "https://example.openai.azure.com",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 272000,
			maxTokens: 128000,
		});
		const { context } = harmonyPoisonedContext();

		const wire = collectWireText(
			buildResponsesInput({ model, context, strictResponsesPairing: false, supportsImageDetailOriginal: false }),
		);

		expect(wire).toContain(ESCAPED);
		expect(wire).not.toContain(MARKER);
	});

	it("escapes replayed native-history input items carrying a raw marker", () => {
		const model = buildModel({
			id: "gpt-oss-120b",
			name: "gpt-oss-120b",
			api: "openai-responses",
			provider: "openai",
			baseUrl: "https://api.openai.com/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 272000,
			maxTokens: 128000,
		});
		// A stored client turn replayed verbatim via providerPayload — the branch
		// that bypasses convertResponsesInputContent entirely.
		const user: UserMessage = {
			role: "user",
			timestamp: 0,
			content: "continue",
			providerPayload: createOpenAIResponsesHistoryPayload("openai", [
				{ type: "message", role: "user", content: [{ type: "input_text", text: `stored ${MARKER} turn` }] },
				{ type: "function_call_output", call_id: "call_x", output: `tool said ${MARKER}` },
			]),
		};

		const wire = collectWireText(
			buildResponsesInput({
				model,
				context: { messages: [user] },
				strictResponsesPairing: false,
				supportsImageDetailOriginal: false,
				nativeHistory: { replay: true, filterReasoning: false },
			}),
		);

		expect(wire).toContain(ESCAPED);
		expect(wire).not.toContain(MARKER);
	});

	it("escapes replayed EasyInputMessage items that omit the type field", () => {
		const model = buildModel({
			id: "gpt-oss-120b",
			name: "gpt-oss-120b",
			api: "openai-responses",
			provider: "openai",
			baseUrl: "https://api.openai.com/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 272000,
			maxTokens: 128000,
		});
		// Documented EasyInputMessage shape: `{ role, content }` with no `type`.
		// The responses server persists it verbatim into providerPayload.
		const user: UserMessage = {
			role: "user",
			timestamp: 0,
			content: "continue",
			providerPayload: createOpenAIResponsesHistoryPayload("openai", [
				{ role: "user", content: [{ type: "input_text", text: `typeless ${MARKER} turn` }] },
			]),
		};

		const wire = collectWireText(
			buildResponsesInput({
				model,
				context: { messages: [user] },
				strictResponsesPairing: false,
				supportsImageDetailOriginal: false,
				nativeHistory: { replay: true, filterReasoning: false },
			}),
		);

		expect(wire).toContain(ESCAPED);
		expect(wire).not.toContain(MARKER);
	});

	it("escapes model-authored tool-call arguments in replayed codex assistant history", () => {
		const model = createCodexModel("gpt-oss-120b");
		// The model wrote an article *about* Harmony: its own stored function_call
		// arguments legitimately contain reserved control-token spellings.
		const storedArguments = JSON.stringify({ path: "post.md", content: `intro ${MARKER} outro` });
		const assistant: AssistantMessage = {
			role: "assistant",
			content: [{ type: "toolCall", id: "call_w", name: "write", arguments: { path: "post.md" } }],
			api: "openai-codex-responses",
			provider: "openai-codex",
			model: "gpt-oss-120b",
			usage: ZERO_USAGE,
			stopReason: "stop",
			timestamp: 0,
			providerPayload: createOpenAIResponsesHistoryPayload("openai-codex", [
				{ type: "function_call", call_id: "call_w", name: "write", arguments: storedArguments },
			]),
		};
		const toolResult: ToolResultMessage = {
			role: "toolResult",
			toolCallId: "call_w",
			toolName: "write",
			isError: false,
			content: [{ type: "text", text: "wrote post.md" }],
			timestamp: 0,
		};

		const items = convertCodexResponsesMessages(model, { messages: [assistant, toolResult] });
		expect(collectWireText(items)).not.toContain(MARKER);

		// Arguments must stay a valid JSON document that decodes to the inert spelling.
		let argumentsOnWire = "";
		for (const item of items) {
			if (item.type === "function_call") argumentsOnWire = item.arguments;
		}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(argumentsOnWire).toContain(ESCAPED_JSON);
		expect(JSON.parse(argumentsOnWire).content).toContain(ESCAPED);
	});

<<<<<<< HEAD
	// Without native providerPayload: the block re-encode path used by full-transcript retries and cross-provider fallback.
	it("escapes assistant fallback text and tool-call arguments for harmony models, not for others", () => {
		const content: AssistantMessage["content"] = [
			{ type: "text", text: `draft ${MARKER} section` },
			{ type: "toolCall", id: "call_2", name: "write", arguments: { content: `body ${MARKER}` } },
		];
		const result = toolResultMessage("call_2", "ok", { toolName: "write" });
		const wire = collectWireText(convertCodexResponsesMessages(codex(), { messages: [codexTurn(content), result] }));
		expectEscaped(wire);
		expect(wire).toContain(ESCAPED_JSON);

		const foreign = assistantMessage(content.slice(1), {
			api: "openai-responses",
			provider: "openrouter",
			model: "claude-sonnet-4",
			stopReason: "stop",
		});
		expect(responsesWire(claude, [foreign, result])).toContain(MARKER);
=======
	it("escapes assistant fallback text and tool-call arguments for harmony models", () => {
		const model = createCodexModel("gpt-oss-120b");
		// No native providerPayload — the block re-encode path used by
		// full-transcript retries and cross-provider fallback.
		const assistant: AssistantMessage = {
			role: "assistant",
			content: [
				{ type: "text", text: `draft ${MARKER} section` },
				{ type: "toolCall", id: "call_2", name: "write", arguments: { content: `body ${MARKER}` } },
			],
			api: "openai-codex-responses",
			provider: "openai-codex",
			model: "gpt-oss-120b",
			usage: ZERO_USAGE,
			stopReason: "stop",
			timestamp: 0,
		};
		const toolResult: ToolResultMessage = {
			role: "toolResult",
			toolCallId: "call_2",
			toolName: "write",
			isError: false,
			content: [{ type: "text", text: "ok" }],
			timestamp: 0,
		};

		const wire = collectWireText(convertCodexResponsesMessages(model, { messages: [assistant, toolResult] }));
		expect(wire).toContain(ESCAPED);
		expect(wire).toContain(ESCAPED_JSON);
		expect(wire).not.toContain(MARKER);
	});

	it("leaves model-authored arguments untouched for non-harmony models", () => {
		const model = buildModel({
			id: "claude-sonnet-4",
			name: "claude-sonnet-4",
			api: "openai-responses",
			provider: "openrouter",
			baseUrl: "https://openrouter.ai/api/v1",
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 200000,
			maxTokens: 64000,
		});
		const assistant: AssistantMessage = {
			role: "assistant",
			content: [{ type: "toolCall", id: "call_2", name: "write", arguments: { content: `body ${MARKER}` } }],
			api: "openai-responses",
			provider: "openrouter",
			model: "claude-sonnet-4",
			usage: ZERO_USAGE,
			stopReason: "stop",
			timestamp: 0,
		};
		const toolResult: ToolResultMessage = {
			role: "toolResult",
			toolCallId: "call_2",
			toolName: "write",
			isError: false,
			content: [{ type: "text", text: "ok" }],
			timestamp: 0,
		};

		const wire = collectWireText(
			buildResponsesInput({
				model,
				context: { messages: [assistant, toolResult] },
				strictResponsesPairing: false,
				supportsImageDetailOriginal: false,
			}),
		);
		expect(wire).toContain(MARKER);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
