import { describe, expect, it } from "bun:test";
import type { ResponseInput } from "@oh-my-pi/pi-ai/providers/openai-responses-wire";
import {
	buildResponsesInput,
	hoistInterleavedResponsesToolBatchMessages,
	repairOrphanResponsesToolCalls,
	repairOrphanResponsesToolOutputs,
} from "@oh-my-pi/pi-ai/providers/openai-shared";
import type { AssistantMessage, Context, ToolResultMessage } from "@oh-my-pi/pi-ai/types";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { assistantMessage, responsesModel, toolResult } from "./helpers/tai4";

const call = (callId: string) => ({ type: "function_call", call_id: callId, name: "read", arguments: "{}" });
const output = (callId: string, text: string) => ({ type: "function_call_output", call_id: callId, output: text });
const interrupted = (callId: string, type = "function_call_output") =>
	expect.objectContaining({ type, call_id: callId, output: expect.stringMatching(/interrupted/i) });

describe("orphan repair", () => {
	it("appends a synthetic function_call_output right after a call with no result", () => {
		const user = { role: "user", content: [{ type: "input_text", text: "continue" }] };
		const repaired = repairOrphanResponsesToolCalls([call("call_a"), user] as ResponseInput);
		expect(repaired).toEqual([call("call_a"), interrupted("call_a"), user]);
	});

	it("uses custom_tool_call_output for an orphan custom_tool_call", () => {
		const custom = { type: "custom_tool_call", call_id: "call_c", name: "apply_patch", input: "patch" };
		const repaired = repairOrphanResponsesToolCalls([custom] as ResponseInput);
		expect(repaired).toEqual([custom, interrupted("call_c", "custom_tool_call_output")]);
	});

	it("returns the input unchanged when every call is followed by its output", () => {
		const input = [call("call_a"), output("call_a", "ok")] as ResponseInput;
		expect(repairOrphanResponsesToolCalls(input)).toBe(input);
		expect(repairOrphanResponsesToolOutputs(input)).toBe(input);
	});

	it("never pairs a call with an output that precedes it in replay order", () => {
		const input = [output("call_a", "stale"), call("call_a")] as ResponseInput;
		expect(repairOrphanResponsesToolCalls(input).at(-1)).toEqual(interrupted("call_a"));
		const outputsRepaired = repairOrphanResponsesToolOutputs(input);
		expect(outputsRepaired[0]).toMatchObject({
			type: "message",
			role: "assistant",
			content: expect.stringContaining("stale"),
		});
		expect(outputsRepaired[1]).toBe(input[1]);
	});
});

describe("assistant messages interleaved in a tool-call batch", () => {
	// deepseek-v4-flash on opencode-go (Console Go) rejects an assistant message
	// interleaved between a function_call batch and its function_call_output items.
	const model = responsesModel({
		id: "deepseek-v4-flash",
		provider: "opencode-go",
		baseUrl: "https://opencode.ai/zen/go/v1",
	});

	function wireTypes(assistant: AssistantMessage, callIds: string[]): { items: ResponseInput; types: string[] } {
		const items = buildResponsesInput({
			model,
			context: { messages: [assistant, ...callIds.map(id => toolResult(id, "read", `out ${id}`))] },
			strictResponsesPairing: false,
			supportsImageDetailOriginal: false,
		});
		const types = items.map(item =>
			"type" in item && item.type ? item.type : `message:${"role" in item && item.role}`,
		);
		return { items, types };
	}
	const readCall = (id: string) => ({ type: "toolCall" as const, id, name: "read", arguments: { path: id } });

	it("hoists a trailing text block before its tool-call batch", () => {
		// Model streamed [thinking, 3 tool calls, trailing "</thinking" text].
		const assistant = assistantMessage(model, [
			{ type: "thinking", thinking: "let me call some tools" },
			readCall("call_a"),
			readCall("call_b"),
			readCall("call_c"),
			{ type: "text", text: "<think>\n</thinking\n</think>" },
		]);
		const { items, types } = wireTypes(assistant, ["call_a", "call_b", "call_c"]);
		// The demoted-thinking text is preserved verbatim as the hoisted message.
		expect(JSON.stringify(items[0])).toContain("</thinking");
		expect(types).toEqual(["message", ...Array(3).fill("function_call"), ...Array(3).fill("function_call_output")]);
	});

	it("leaves an already-canonical message → calls → outputs turn unchanged", () => {
		const assistant = assistantMessage(model, [
			{ type: "text", text: "calling read on two files" },
			readCall("call_a"),
			readCall("call_b"),
		]);
		expect(wireTypes(assistant, ["call_a", "call_b"]).types).toEqual([
			"message",
			...Array(2).fill("function_call"),
			...Array(2).fill("function_call_output"),
		]);
	});

	it("leaves commentary between completed sequential tool rounds in place", () => {
		const commentary = (content: string) => ({ type: "message", role: "assistant", content });
		const input = [
			{ type: "message", role: "user", content: "go" },
			call("call_a"),
			output("call_a", "a"),
			commentary("after a"),
			call("call_b"),
			output("call_b", "b"),
			commentary("after b"),
		] as ResponseInput;
		expect(hoistInterleavedResponsesToolBatchMessages(input)).toEqual(input);
	});
});

describe("assistant messages interleaved in a tool-call batch", () => {
	// deepseek-v4-flash on opencode-go (Console Go) rejects an assistant message
	// interleaved between a function_call batch and its function_call_output items.
	const model = buildModel({
		id: "deepseek-v4-flash",
		name: "DeepSeek V4 Flash",
		api: "openai-responses",
		provider: "opencode-go",
		baseUrl: "https://opencode.ai/zen/go/v1",
		reasoning: true,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 128_000,
		maxTokens: 16_000,
	});

	const zeroUsage = {
		input: 0,
		output: 0,
		cacheRead: 0,
		cacheWrite: 0,
		totalTokens: 0,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
	};

	function wireType(item: ResponseInput[number]): string {
		if ("type" in item && typeof item.type === "string") return item.type;
		if ("role" in item && typeof item.role === "string") return `message:${item.role}`;
		return "unknown";
	}

	function toolResult(callId: string, text: string): ToolResultMessage {
		return {
			role: "toolResult",
			toolCallId: callId,
			toolName: "read",
			content: [{ type: "text", text }],
			isError: false,
			timestamp: 2,
		};
	}

	it("hoists a trailing text block before its tool-call batch", () => {
		// Model streamed [thinking, 3 tool calls, trailing "</thinking" text].
		const assistant: AssistantMessage = {
			role: "assistant",
			content: [
				{ type: "thinking", thinking: "let me call some tools" },
				{ type: "toolCall", id: "call_a", name: "read", arguments: { path: "a" } },
				{ type: "toolCall", id: "call_b", name: "read", arguments: { path: "b" } },
				{ type: "toolCall", id: "call_c", name: "read", arguments: { path: "c" } },
				{ type: "text", text: "<think>\n</thinking\n</think>" },
			],
			api: model.api,
			provider: model.provider,
			model: model.id,
			usage: zeroUsage,
			stopReason: "toolUse",
			timestamp: 1,
		};
		const context: Context = {
			messages: [
				assistant,
				toolResult("call_a", "out a"),
				toolResult("call_b", "out b"),
				toolResult("call_c", "out c"),
				{ role: "user", content: "continue", timestamp: 5 },
			],
		};

		const items = buildResponsesInput({
			model,
			context,
			strictResponsesPairing: false,
			supportsImageDetailOriginal: false,
		});

		expect(items.map(wireType)).toEqual([
			"message",
			"function_call",
			"function_call",
			"function_call",
			"function_call_output",
			"function_call_output",
			"function_call_output",
			"message:user",
		]);

		// The demoted-thinking text is preserved verbatim as the hoisted message.
		const hoisted = items[0];
		expect(JSON.stringify(hoisted)).toContain("</thinking");

		// Invariant: no assistant message sits between a call and an output.
		const types = items.map(wireType);
		const lastCall = types.lastIndexOf("function_call");
		const firstOutput = types.indexOf("function_call_output");
		expect(lastCall).toBeLessThan(firstOutput);
		expect(types.slice(lastCall + 1, firstOutput)).toEqual([]);
	});

	it("leaves an already-canonical message → calls → outputs turn unchanged", () => {
		const assistant: AssistantMessage = {
			role: "assistant",
			content: [
				{ type: "text", text: "calling read on two files" },
				{ type: "toolCall", id: "call_a", name: "read", arguments: { path: "a" } },
				{ type: "toolCall", id: "call_b", name: "read", arguments: { path: "b" } },
			],
			api: model.api,
			provider: model.provider,
			model: model.id,
			usage: zeroUsage,
			stopReason: "toolUse",
			timestamp: 1,
		};
		const context: Context = {
			messages: [assistant, toolResult("call_a", "out a"), toolResult("call_b", "out b")],
		};

		const items = buildResponsesInput({
			model,
			context,
			strictResponsesPairing: false,
			supportsImageDetailOriginal: false,
		});

		expect(items.map(wireType)).toEqual([
			"message",
			"function_call",
			"function_call",
			"function_call_output",
			"function_call_output",
		]);
	});

	it("leaves commentary between completed sequential tool rounds in place", () => {
		// Each round's call → output pair is complete before the next round's
		// commentary, so no message interrupts a batch and nothing may move.
		const input = [
			{ type: "message", role: "user", content: "go" },
			{ type: "function_call", call_id: "call_a", name: "read", arguments: "{}" },
			{ type: "function_call_output", call_id: "call_a", output: "a" },
			{ type: "message", role: "assistant", content: "after a" },
			{ type: "function_call", call_id: "call_b", name: "read", arguments: "{}" },
			{ type: "function_call_output", call_id: "call_b", output: "b" },
			{ type: "message", role: "assistant", content: "after b" },
			{ type: "function_call", call_id: "call_c", name: "read", arguments: "{}" },
			{ type: "function_call_output", call_id: "call_c", output: "c" },
		] as ResponseInput;

		expect(hoistInterleavedResponsesToolBatchMessages(input)).toEqual(input);
	});
});
