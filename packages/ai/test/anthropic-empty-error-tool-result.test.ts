import { expect, it } from "bun:test";
import { convertAnthropicMessages } from "@oh-my-pi/pi-ai/providers/anthropic";
import type { Model, ToolResultMessage } from "@oh-my-pi/pi-ai/types";
import { testModel, userMessage } from "./helpers/uai7";
import { assistantTurn } from "./helpers/uai8";

<<<<<<< HEAD
const api = "anthropic-messages";
const model = testModel({ id: "claude-sonnet-4-6", api, provider: "anthropic", baseUrl: "https://api.anthropic.com" });
const vision = testModel({ ...model, input: ["text", "image"] });
const zai = testModel({ id: "glm-4.6", api, provider: "zai", baseUrl: "https://api.z.ai/api/anthropic" });
const id = "toolu_empty_error";
const assistant = assistantTurn({
	api,
	provider: model.provider,
	model: model.id,
=======
const baseModel: Omit<ModelSpec<"anthropic-messages">, "provider" | "baseUrl"> = {
	api: "anthropic-messages",
	id: "claude-sonnet-4-6",
	name: "Claude Sonnet 4.6",
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	maxTokens: 8192,
	contextWindow: 200000,
	reasoning: false,
};

const anthropicModel: Model<"anthropic-messages"> = buildModel({
	...baseModel,
	provider: "anthropic",
	baseUrl: "https://api.anthropic.com",
});

const zaiModel: Model<"anthropic-messages"> = buildModel({
	...baseModel,
	id: "glm-4.6",
	name: "GLM-4.6",
	provider: "zai",
	baseUrl: "https://api.z.ai/api/anthropic",
});

const visionModel: Model<"anthropic-messages"> = buildModel({
	...baseModel,
	input: ["text", "image"],
	provider: "anthropic",
	baseUrl: "https://api.anthropic.com",
});

const user: UserMessage = {
	role: "user",
	content: "run the tool",
	timestamp: Date.now(),
};

const assistant: AssistantMessage = {
	role: "assistant",
	content: [
		{
			type: "toolCall",
			id: "toolu_empty_error",
			name: "bash",
			arguments: { command: "true" },
		},
	],
	api: "anthropic-messages",
	provider: "anthropic",
	model: "claude-sonnet-4-6",
	usage: {
		input: 0,
		output: 0,
		cacheRead: 0,
		cacheWrite: 0,
		totalTokens: 0,
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
	},
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	stopReason: "toolUse",
	content: [{ type: "toolCall", id, name: "bash", arguments: { command: "true" } }],
});

function encode(target: Model<typeof api>, text: string, isError: boolean) {
	const toolResult: ToolResultMessage = {
		role: "toolResult",
		toolCallId: id,
		toolName: "bash",
		content: [{ type: "text", text }],
		isError,
		timestamp: 0,
	};
	const turn = convertAnthropicMessages([userMessage("run the tool"), assistant, toolResult], target, false).at(-1);
	expect(turn?.role).toBe("user");
	return Array.isArray(turn?.content) ? turn.content.find(block => block.type === "tool_result") : undefined;
}

// Strict Anthropic-compatible endpoints reject an empty array even on vision models.
it.each([
	["error", model, "\n\n", true, "Tool failed with no output."],
	["success", model, "   \n\t", false, ""],
	["vision success", vision, "", false, ""],
] as const)("writes a string for an empty %s result", (_case, target, text, isError, expected) => {
	expect(encode(target, text, isError)).toMatchObject({ is_error: isError, content: expected });
});

// Z.AI's proxy reads `.id` on result blocks, unlike native Anthropic.
it("aliases tool_use_id to id only for Z.AI", () => {
	expect(encode(zai, "output", false)).toMatchObject({ tool_use_id: id, id });
	const native = encode(model, "output", false);
	expect(native).toHaveProperty("tool_use_id", id);
	expect(native).not.toHaveProperty("id");
});

// Z.AI's proxy deserializes tool_result blocks into a class that reads `.id`
// (500 "'ClaudeContentBlockToolResult' object has no attribute 'id'"), so its
// tool_result blocks alias `id` to `tool_use_id`; standard Anthropic stays unchanged.
describe("anthropic tool_result id alias", () => {
	const toolResult: ToolResultMessage = {
		role: "toolResult",
		toolCallId: "toolu_empty_error",
		toolName: "bash",
		content: [{ type: "text", text: "file1\nfile2" }],
		isError: false,
		timestamp: Date.now(),
	};

	it("includes `id` aliased to `tool_use_id` on tool_result blocks for z.ai", () => {
		const block = getToolResultBlock(zaiModel, toolResult);
		expect(block.tool_use_id).toBe("toolu_empty_error");
		expect(block.id).toBe("toolu_empty_error");
	});

	it("does not include `id` on tool_result blocks for api.anthropic.com", () => {
		const block = getToolResultBlock(anthropicModel, toolResult);
		expect(block.tool_use_id).toBe("toolu_empty_error");
		expect("id" in block).toBe(false);
	});
});
