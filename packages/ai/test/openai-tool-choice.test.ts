import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";
import { type } from "@oh-my-pi/omptype";
import { streamAzureOpenAIResponses } from "@oh-my-pi/pi-ai/providers/azure-openai-responses";
import { streamOpenAICodexResponses } from "@oh-my-pi/pi-ai/providers/openai-codex-responses";
import { type OpenAICompletionsOptions, streamOpenAICompletions } from "@oh-my-pi/pi-ai/providers/openai-completions";
import { type OpenAIResponsesOptions, streamOpenAIResponses } from "@oh-my-pi/pi-ai/providers/openai-responses";
<<<<<<< HEAD
import type { Context, Message, Model, ModelSpec, Tool, ToolChoice } from "@oh-my-pi/pi-ai/types";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import * as piUtils from "@oh-my-pi/pi-utils";
import { type Body, capturePayload } from "./helpers/tai12";

const tool = (name: string, parameters: Tool["parameters"] = type({ text: "string" })): Tool => ({
	name,
	description: name,
	parameters,
});
const forkAgentTool = tool("fork_agent");
const searchTool = tool("dataforseo_search");
const todoTool = tool("todo", type({ ops: type.array(type({ op: type("string") })) }));
const resolveTool = tool("resolve", type({ action: type.enumeration(["apply", "discard"]), reason: type("string") }));
const echoTool = tool("echo");

const userMessage = (content: string): Message => ({ role: "user", content, timestamp: 0 });
const contextWith = (tools?: Tool[], messages: Message[] = [userMessage("do the thing")]): Context =>
	tools ? { messages, tools } : { messages };
const absentTodoContext = contextWith([forkAgentTool, searchTool]);
const presentTodoContext = contextWith([forkAgentTool, todoTool]);
const multiToolContext = contextWith([todoTool, resolveTool]);
const forceTodo: ToolChoice = { type: "tool", name: "todo" };

function model<
	A extends "openai-completions" | "openai-responses" | "azure-openai-responses" | "openai-codex-responses",
>(api: A, provider: string, baseUrl: string, id = "test-model"): Model<A> {
	return buildModel({
		id,
		name: id,
		api,
		provider,
		baseUrl,
=======
import type { AssistantMessage, Context, Model, ModelSpec, Tool, ToolChoice } from "@oh-my-pi/pi-ai/types";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import * as piUtils from "@oh-my-pi/pi-utils";

type Payload = Record<string, unknown>;

const TEST_INSTALLATION_ID = "00000000-0000-4000-8000-000000000001";

const forkAgentTool: Tool = {
	name: "fork_agent",
	description: "Fork a subagent",
	parameters: type({ prompt: type("string") }),
};

const searchTool: Tool = {
	name: "dataforseo_search",
	description: "Search via DataForSEO",
	parameters: type({ query: type("string") }),
};

const todoTool: Tool = {
	name: "todo",
	description: "Manage a phased task list",
	parameters: type({ ops: type.array(type({ op: type("string") })) }),
};

const resolveTool: Tool = {
	name: "resolve",
	description: "Apply or discard a pending preview",
	parameters: type({ action: type.enumeration(["apply", "discard"]), reason: type("string") }),
};

const echoTool: Tool = {
	name: "echo",
	description: "Echo input",
	parameters: type({ text: "string" }),
};

const absentTodoContext: Context = {
	messages: [{ role: "user", content: "do the thing", timestamp: Date.now() }],
	tools: [forkAgentTool, searchTool],
};

const presentTodoContext: Context = {
	messages: [{ role: "user", content: "list everything", timestamp: Date.now() }],
	tools: [forkAgentTool, todoTool],
};

const multiToolContext: Context = {
	messages: [{ role: "user", content: "Inspect this project.", timestamp: 0 }],
	tools: [todoTool, resolveTool],
};

const echoContext: Context = {
	messages: [{ role: "user", content: "call echo", timestamp: Date.now() }],
	tools: [echoTool],
};

const forcedTodoChoice: ToolChoice = { type: "tool", name: "todo" };

const openaiCompletionsModel: Model<"openai-completions"> = buildModel({
	id: "gpt-4o-mini-test",
	name: "GPT-4o Mini Test",
	api: "openai-completions",
	provider: "openai",
	baseUrl: "https://example.test/v1",
	reasoning: false,
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 128000,
	maxTokens: 4096,
});

const openaiResponsesModel: Model<"openai-responses"> = buildModel({
	id: "gpt-5-mini-test",
	name: "GPT-5 Mini Test",
	api: "openai-responses",
	provider: "openai",
	baseUrl: "https://api.openai.com/v1",
	reasoning: false,
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 400000,
	maxTokens: 128000,
});

const azureModel: Model<"azure-openai-responses"> = buildModel({
	id: "gpt-5-mini-test",
	name: "GPT-5 Mini Test",
	api: "azure-openai-responses",
	provider: "azure",
	baseUrl: "https://example.openai.azure.com/openai/v1",
	reasoning: false,
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 400000,
	maxTokens: 128000,
});

const codexModel: Model<"openai-codex-responses"> = buildModel({
	id: "gpt-5-codex-test",
	name: "GPT-5 Codex Test",
	api: "openai-codex-responses",
	provider: "openai-codex",
	baseUrl: "https://chatgpt.com/backend-api",
	reasoning: false,
	input: ["text"],
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	contextWindow: 272000,
	maxTokens: 128000,
});

function localCompletionsModel(provider: string, baseUrl: string): Model<"openai-completions"> {
	return buildModel({
		id: "qwen-3.6-27b",
		name: "Qwen 3.6 27B",
		api: "openai-completions",
		provider,
		baseUrl,
		reasoning: true,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 131_072,
		maxTokens: 32_768,
	} satisfies ModelSpec<"openai-completions">);
}

function lmStudioResponsesModel(): Model<"openai-responses"> {
	return buildModel({
		id: "qwen-3.6-27b",
		name: "Qwen 3.6 27B",
		api: "openai-responses",
		provider: "lm-studio",
		baseUrl: "http://127.0.0.1:1234/v1",
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		reasoning: false,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 131_072,
		maxTokens: 32_768,
<<<<<<< HEAD
	} as ModelSpec<A>);
}

const completions = (m: Model<"openai-completions">, context: Context, options: OpenAICompletionsOptions) =>
	capturePayload(streamOpenAICompletions, m, context, options);
const responses = (m: Model<"openai-responses">, context: Context, options: OpenAIResponsesOptions) =>
	capturePayload(streamOpenAIResponses, m, context, options);

function codexToken(accountId: string): string {
	const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
	return `${encode({ alg: "none", typ: "JWT" })}.${encode({ "https://api.openai.com/auth": { chatgpt_account_id: accountId } })}.signature`;
}

function toolNames(payload: Body): (string | undefined)[] {
	return ((payload.tools ?? []) as { name?: string; function?: { name?: string } }[]).map(
		entry => entry.function?.name ?? entry.name,
	);
=======
	} satisfies ModelSpec<"openai-responses">);
}

function liteLlmBedrockModel(): Model<"openai-completions"> {
	const base = getBundledModel("openai", "gpt-4o-mini");
	return buildModel({
		...base,
		api: "openai-completions",
		id: "bedrock-claude-sonnet-4-6",
		name: "Bedrock Claude Sonnet 4.6 (LiteLLM)",
		provider: "litellm-bedrock",
		baseUrl: "https://example.test/v1",
		compat: base.compatConfig,
	} as ModelSpec<"openai-completions">);
}

function createAbortedSignal(): AbortSignal {
	const controller = new AbortController();
	controller.abort();
	return controller.signal;
}

function createCodexToken(accountId: string): string {
	const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
	const payload = Buffer.from(
		JSON.stringify({ "https://api.openai.com/auth": { chatgpt_account_id: accountId } }),
	).toString("base64url");
	return `${header}.${payload}.signature`;
}

function captureCompletionsPayload(
	model: Model<"openai-completions">,
	context: Context,
	options: OpenAICompletionsOptions,
): Promise<Payload> {
	const { promise, resolve } = Promise.withResolvers<Payload>();
	streamOpenAICompletions(model, context, {
		...options,
		apiKey: "test-key",
		signal: createAbortedSignal(),
		onPayload: payload => resolve(payload as Payload),
	});
	return promise;
}

function captureResponsesPayload(
	model: Model<"openai-responses">,
	context: Context,
	options: OpenAIResponsesOptions,
): Promise<Payload> {
	const { promise, resolve } = Promise.withResolvers<Payload>();
	streamOpenAIResponses(model, context, {
		...options,
		apiKey: "test-key",
		signal: createAbortedSignal(),
		onPayload: payload => resolve(payload as Payload),
	});
	return promise;
}

function captureAzurePayload(context: Context): Promise<Payload> {
	const { promise, resolve } = Promise.withResolvers<Payload>();
	streamAzureOpenAIResponses(azureModel, context, {
		apiKey: "test-key",
		azureBaseUrl: azureModel.baseUrl,
		azureApiVersion: "v1",
		toolChoice: forcedTodoChoice,
		signal: createAbortedSignal(),
		onPayload: payload => resolve(payload as Payload),
	});
	return promise;
}

function captureCodexPayload(context: Context): Promise<Payload> {
	const { promise, resolve } = Promise.withResolvers<Payload>();
	streamOpenAICodexResponses(codexModel, context, {
		apiKey: createCodexToken("acct_test"),
		toolChoice: forcedTodoChoice,
		signal: createAbortedSignal(),
		onPayload: payload => resolve(payload as Payload),
	});
	return promise;
}

function completionToolNames(payload: Payload): Array<string | undefined> {
	const tools = payload.tools as Array<{ function?: { name?: string } }> | undefined;
	return tools?.map(tool => tool.function?.name) ?? [];
}

function responsesToolNames(payload: Payload): Array<string | undefined> {
	const tools = payload.tools as Array<{ name?: string }> | undefined;
	return tools?.map(tool => tool.name) ?? [];
}

function assistantWithToolCall(): AssistantMessage {
	return {
		role: "assistant",
		content: [{ type: "toolCall", id: "call_1", name: "search", arguments: { q: "x" } }],
		api: "openai-completions",
		provider: "litellm-bedrock",
		model: "bedrock-claude-sonnet-4-6",
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason: "toolUse",
		timestamp: Date.now(),
	};
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
}

describe("forced tool_choice targeting a tool absent from the request", () => {
	beforeEach(() => {
<<<<<<< HEAD
		vi.spyOn(piUtils, "getInstallId").mockReturnValue("00000000-0000-4000-8000-000000000001");
	});
=======
		vi.spyOn(piUtils, "getInstallId").mockReturnValue(TEST_INSTALLATION_ID);
	});

>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	afterEach(() => {
		vi.restoreAllMocks();
	});

<<<<<<< HEAD
	const azure = model("azure-openai-responses", "azure", "https://example.openai.azure.com/openai/v1");
	it.each<[string, (context: Context) => Promise<Body>, unknown]>([
		[
			"OpenAI Completions",
			context =>
				completions(model("openai-completions", "openai", "https://example.test/v1"), context, {
					toolChoice: forceTodo,
				}),
			{ type: "function", function: { name: "todo" } },
		],
		[
			"OpenAI Responses",
			context =>
				responses(model("openai-responses", "openai", "https://api.openai.com/v1"), context, {
					toolChoice: forceTodo,
				}),
			{ type: "function", name: "todo" },
		],
		[
			"Azure Responses",
			context =>
				capturePayload(streamAzureOpenAIResponses, azure, context, {
					azureBaseUrl: azure.baseUrl,
					azureApiVersion: "v1",
					toolChoice: forceTodo,
				}),
			{ type: "function", name: "todo" },
		],
		[
			"Codex Responses",
			context =>
				capturePayload(
					streamOpenAICodexResponses,
					model("openai-codex-responses", "openai-codex", "https://chatgpt.com/backend-api"),
					context,
					{ apiKey: codexToken("acct_test"), toolChoice: forceTodo },
				),
			{ type: "function", name: "todo" },
		],
	])(
		"%s drops the forced choice when the named tool is absent and keeps it otherwise",
		async (_name, capture, forced) => {
			const absent = await capture(absentTodoContext);
			expect(toolNames(absent)).toEqual(["fork_agent", "dataforseo_search"]);
			expect(absent.tool_choice).toBeUndefined();

			const present = await capture(presentTodoContext);
			expect(toolNames(present)).toEqual(["fork_agent", "todo"]);
			expect(present.tool_choice).toEqual(forced);
		},
	);
});

describe("string-only tool_choice hosts", () => {
	it.each<[string, (choice: ToolChoice) => Promise<Body>]>([
		[
			"llama.cpp Completions",
			toolChoice =>
				completions(model("openai-completions", "llama.cpp", "http://localhost:8080/v1"), multiToolContext, {
					toolChoice,
				}),
		],
		[
			"LM Studio Completions",
			toolChoice =>
				completions(model("openai-completions", "lm-studio", "http://127.0.0.1:1234/v1"), multiToolContext, {
					toolChoice,
				}),
		],
		[
			"LM Studio Responses",
			toolChoice =>
				responses(model("openai-responses", "lm-studio", "http://127.0.0.1:1234/v1"), multiToolContext, {
					toolChoice,
				}),
		],
	])("%s narrows the tools to a forced one, or keeps all and drops a missing one", async (_name, capture) => {
		const forced = await capture(forceTodo);
		expect(toolNames(forced)).toEqual(["todo"]);
		expect(forced.tool_choice).toBe("required");

		const missing = await capture({ type: "tool", name: "missing" });
		expect(toolNames(missing)).toEqual(["todo", "resolve"]);
		expect(missing.tool_choice).toBeUndefined();
	});
});

describe("mlx-lm endpoint type", () => {
	// mlx_lm.server never reads `tool_choice`; a forced choice would be ignored silently.
	it("sends no tool_choice, forced or named, and keeps every tool", async () => {
		const m = buildModel({
			id: "qwen3-coder-30b",
			name: "qwen3-coder-30b",
			api: "openai-completions",
			provider: "mac-studio",
			providerType: "mlx-lm",
			baseUrl: "http://127.0.0.1:8080/v1",
			reasoning: false,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 131_072,
			maxTokens: 32_768,
		} satisfies ModelSpec<"openai-completions">);
		const choices: ToolChoice[] = [forceTodo, "required"];
		for (const toolChoice of choices) {
			const body = await completions(m, multiToolContext, { toolChoice });
			expect(toolNames(body)).toEqual(["todo", "resolve"]);
			expect(body.tool_choice).toBeUndefined();
		}
=======
	it("drops OpenAI Completions forced tool_choice when the named tool is absent", async () => {
		const payload = await captureCompletionsPayload(openaiCompletionsModel, absentTodoContext, {
			toolChoice: forcedTodoChoice,
		});

		expect(completionToolNames(payload)).toEqual(["fork_agent", "dataforseo_search"]);
		expect(payload.tool_choice).toBeUndefined();
	});

	it("keeps OpenAI Completions forced tool_choice when the named tool is present", async () => {
		const payload = await captureCompletionsPayload(openaiCompletionsModel, presentTodoContext, {
			toolChoice: forcedTodoChoice,
		});

		expect(completionToolNames(payload)).toEqual(["fork_agent", "todo"]);
		expect(payload.tool_choice).toEqual({ type: "function", function: { name: "todo" } });
	});

	it("drops OpenAI Responses forced tool_choice when the named tool is absent", async () => {
		const payload = await captureResponsesPayload(openaiResponsesModel, absentTodoContext, {
			toolChoice: forcedTodoChoice,
		});

		expect(responsesToolNames(payload)).toEqual(["fork_agent", "dataforseo_search"]);
		expect(payload.tool_choice).toBeUndefined();
	});

	it("keeps OpenAI Responses forced tool_choice when the named tool is present", async () => {
		const payload = await captureResponsesPayload(openaiResponsesModel, presentTodoContext, {
			toolChoice: forcedTodoChoice,
		});

		expect(responsesToolNames(payload)).toEqual(["fork_agent", "todo"]);
		expect(payload.tool_choice).toEqual({ type: "function", name: "todo" });
	});

	it("drops Azure Responses forced tool_choice when the named tool is absent", async () => {
		const payload = await captureAzurePayload(absentTodoContext);

		expect(responsesToolNames(payload)).toEqual(["fork_agent", "dataforseo_search"]);
		expect(payload.tool_choice).toBeUndefined();
	});

	it("drops Codex Responses forced tool_choice when the named tool is absent", async () => {
		const payload = await captureCodexPayload(absentTodoContext);

		expect(responsesToolNames(payload)).toEqual(["fork_agent", "dataforseo_search"]);
		expect(payload.tool_choice).toBeUndefined();
	});

	it("keeps Codex Responses forced tool_choice when the named tool is present", async () => {
		const payload = await captureCodexPayload(presentTodoContext);

		expect(responsesToolNames(payload)).toEqual(["fork_agent", "todo"]);
		expect(payload.tool_choice).toEqual({ type: "function", name: "todo" });
	});
});

describe("string-only tool_choice hosts on Chat Completions", () => {
	it.each([
		["llama.cpp", "http://localhost:8080/v1"],
		["lm-studio", "http://127.0.0.1:1234/v1"],
	])("drops the forced choice for %s when the named tool is absent", async (provider, baseUrl) => {
		const payload = await captureCompletionsPayload(
			localCompletionsModel(provider, baseUrl),
			{ messages: [{ role: "user", content: "Resolve the pending preview.", timestamp: 0 }], tools: [] },
			{ toolChoice: { type: "tool", name: "resolve" } },
		);

		expect(payload.tool_choice).toBeUndefined();
	});

	it.each([
		["llama.cpp", "http://localhost:8080/v1"],
		["lm-studio", "http://127.0.0.1:1234/v1"],
	])("narrows the advertised tools to the forced one for %s", async (provider, baseUrl) => {
		const payload = await captureCompletionsPayload(localCompletionsModel(provider, baseUrl), multiToolContext, {
			toolChoice: { type: "tool", name: "todo" },
		});

		expect(completionToolNames(payload)).toEqual(["todo"]);
		expect(payload.tool_choice).toBe("required");
	});
});

describe("LM Studio Responses string-only tool_choice", () => {
	it("narrows the advertised tools before downgrading the named choice", async () => {
		const payload = await captureResponsesPayload(lmStudioResponsesModel(), multiToolContext, {
			toolChoice: { type: "tool", name: "todo" },
		});

		expect(responsesToolNames(payload)).toEqual(["todo"]);
		expect(payload.tool_choice).toBe("required");
	});

	it("keeps every tool and drops the choice when the named tool is absent", async () => {
		const payload = await captureResponsesPayload(lmStudioResponsesModel(), multiToolContext, {
			toolChoice: { type: "tool", name: "missing" },
		});

		expect(responsesToolNames(payload)).toEqual(["todo", "resolve"]);
		expect(payload.tool_choice).toBeUndefined();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});

describe("OpenCode Go tool_choice compatibility", () => {
<<<<<<< HEAD
	const echoContext = contextWith([echoTool], [userMessage("call echo")]);

	it("omits forced tool_choice from DeepSeek Flash Responses payloads while preserving tools", async () => {
		const m = getBundledModel("opencode-go", "deepseek-v4-flash") as Model<"openai-responses">;
		expect(m.compat.supportsToolChoice).toBe(false);
		const body = await responses(m, echoContext, { toolChoice: { type: "tool", name: "echo" } });
=======
	it("omits forced tool_choice from DeepSeek Flash Responses payloads while preserving tools", async () => {
		const model = getBundledModel("opencode-go", "deepseek-v4-flash") as Model<"openai-responses">;
		expect(model.compat.supportsToolChoice).toBe(false);
		const body = await captureResponsesPayload(model, echoContext, {
			toolChoice: { type: "tool", name: "echo" },
		});
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(body.tools).toEqual([expect.objectContaining({ type: "function", name: "echo" })]);
		expect(body.tool_choice).toBeUndefined();
	});

<<<<<<< HEAD
	it.each<[string, ToolChoice]>([
		["mimo-v2.5-pro", { type: "tool", name: "echo" }],
		["deepseek-v4-pro", "auto"],
	])("omits tool_choice from %s payloads but preserves tools and reasoning_effort", async (id, toolChoice) => {
		const m = getBundledModel("opencode-go", id) as Model<"openai-completions">;
		const body = await completions(m, echoContext, { reasoning: "high", toolChoice });
		expect(toolNames(body)).toEqual(["echo"]);
=======
	it("omits tool_choice from MiMo title-style payloads while preserving tools", async () => {
		const model = getBundledModel("opencode-go", "mimo-v2.5-pro") as Model<"openai-completions">;
		const body = await captureCompletionsPayload(model, echoContext, {
			reasoning: "high",
			toolChoice: { type: "tool", name: "echo" },
		});
		expect(body.tools).toBeDefined();
		expect(body.tool_choice).toBeUndefined();
		expect(body.reasoning_effort).toBe("high");
	});

	it("omits tool_choice from DeepSeek payloads but preserves tools and reasoning_effort", async () => {
		const model = getBundledModel("opencode-go", "deepseek-v4-pro") as Model<"openai-completions">;
		const body = await captureCompletionsPayload(model, echoContext, { reasoning: "high", toolChoice: "auto" });
		expect(body.tools).toBeDefined();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(body.tool_choice).toBeUndefined();
		expect(body.reasoning_effort).toBe("high");
	});
});

<<<<<<< HEAD
// Ephemeral side-channel turns send `tools: []` with `toolChoice: "none"`. LiteLLM → Bedrock turns
// that into an empty `toolConfig`, which Bedrock rejects once the history holds tool blocks, so
// `tool_choice: "none"` is dropped whenever the resolved tool list is empty.
describe("Chat Completions tool_choice none without tools", () => {
	const base = getBundledModel("openai", "gpt-4o-mini");
	const liteLlmBedrock = buildModel({
		...base,
		api: "openai-completions",
		id: "bedrock-claude-sonnet-4-6",
		provider: "litellm-bedrock",
		baseUrl: "https://example.test/v1",
		compat: base.compatConfig,
	} as ModelSpec<"openai-completions">);
	const toolHistory: Message[] = [
		userMessage("search now"),
		{
			role: "assistant",
			content: [{ type: "toolCall", id: "call_1", name: "search", arguments: { q: "x" } }],
			api: "openai-completions",
			provider: "litellm-bedrock",
			model: "bedrock-claude-sonnet-4-6",
			usage: {
				input: 0,
				output: 0,
				cacheRead: 0,
				cacheWrite: 0,
				totalTokens: 0,
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
			},
			stopReason: "toolUse",
			timestamp: 0,
		},
		{
			role: "toolResult",
			toolCallId: "call_1",
			toolName: "search",
			content: [{ type: "text", text: "result" }],
			isError: false,
			timestamp: 0,
		},
		userMessage("btw what is X"),
	];

	it.each<[string, Context, unknown, unknown]>([
		["explicitly empty tools", contextWith([]), undefined, undefined],
		// An explicit `[]` opt-out must not fall through to the Anthropic-proxy `tools: []` sentinel.
		["explicitly empty tools with tool history", contextWith([], toolHistory), undefined, undefined],
		// Omitted tools with tool history inject `tools: []` for proxy compat; "none" still goes.
		["omitted tools with tool history", contextWith(undefined, toolHistory), [], undefined],
		["real tools", contextWith([echoTool]), [expect.objectContaining({ type: "function" })], "none"],
	])("with %s", async (_name, context, tools, toolChoice) => {
		const body = await completions(liteLlmBedrock, context, { toolChoice: "none" });
		expect(body.tools).toEqual(tools);
		expect(body.tool_choice).toEqual(toolChoice);
=======
// Ephemeral side-channel turns send `context.tools = []` with `toolChoice: "none"`.
// A proxy such as LiteLLM → Bedrock turns `tools: []` / `tool_choice: "none"` into
// an empty Bedrock `toolConfig`, which Bedrock rejects once the conversation holds
// toolUse/toolResult blocks. `tool_choice: "none"` is therefore dropped whenever
// the resolved tool list is empty.
describe("Chat Completions tool_choice none without tools", () => {
	it("omits both tools and tool_choice for explicitly empty tools with toolChoice none", async () => {
		const body = await captureCompletionsPayload(
			liteLlmBedrockModel(),
			{
				messages: [{ role: "user", content: "what is X", timestamp: Date.now() }],
				tools: [],
			},
			{ toolChoice: "none" },
		);

		expect(body.tools).toBeUndefined();
		expect(body.tool_choice).toBeUndefined();
	});

	it("omits both tools and tool_choice for explicitly empty tools with tool history", async () => {
		// The Anthropic-proxy `tools: []` sentinel is only for contexts that omit
		// `tools` entirely; an explicit `[]` opt-out must not fall through to it.
		const body = await captureCompletionsPayload(
			liteLlmBedrockModel(),
			{
				messages: [
					{ role: "user", content: "search now", timestamp: Date.now() },
					assistantWithToolCall(),
					{
						role: "toolResult",
						toolCallId: "call_1",
						toolName: "search",
						content: [{ type: "text", text: "result" }],
						isError: false,
						timestamp: Date.now(),
					},
					{ role: "user", content: "btw what is X", timestamp: Date.now() },
				],
				tools: [],
			},
			{ toolChoice: "none" },
		);

		expect(body.tools).toBeUndefined();
		expect(body.tool_choice).toBeUndefined();
	});

	it("drops tool_choice when tool history is present without explicit tools", async () => {
		// Omitted `tools` with tool history injects `tools: []` for Anthropic-proxy
		// compat; `tool_choice: "none"` must still be stripped alongside it.
		const body = await captureCompletionsPayload(
			liteLlmBedrockModel(),
			{
				messages: [
					{ role: "user", content: "search now", timestamp: Date.now() },
					assistantWithToolCall(),
					{
						role: "toolResult",
						toolCallId: "call_1",
						toolName: "search",
						content: [{ type: "text", text: "result" }],
						isError: false,
						timestamp: Date.now(),
					},
					{ role: "user", content: "follow-up", timestamp: Date.now() },
				],
			},
			{ toolChoice: "none" },
		);

		expect(body.tools).toEqual([]);
		expect(body.tool_choice).toBeUndefined();
	});

	it("keeps tool_choice none when real tools are present", async () => {
		const body = await captureCompletionsPayload(
			liteLlmBedrockModel(),
			{
				messages: [{ role: "user", content: "answer in prose", timestamp: Date.now() }],
				tools: [echoTool],
			},
			{ toolChoice: "none" },
		);

		expect(Array.isArray(body.tools)).toBe(true);
		expect((body.tools as unknown[]).length).toBe(1);
		expect(body.tool_choice).toBe("none");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
