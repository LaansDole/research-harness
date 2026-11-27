// Gateways (OpenRouter, Vercel AI Gateway, …) report upstream model failures as a bare
// `finish_reason: "error"`. The mapped message must match the session retry gate's
// transient-transport pattern so the turn is auto-retried instead of pinned.
import { describe, expect, it } from "bun:test";
import * as AIError from "@oh-my-pi/pi-ai/error";
import { getNativeFinishReasonError } from "@oh-my-pi/pi-ai/providers/native-finish-reason";
import { type OpenAICompletionsOptions, streamOpenAICompletions } from "@oh-my-pi/pi-ai/providers/openai-completions";
import type { AssistantMessage, Model, Tool } from "@oh-my-pi/pi-ai/types";
import { validateToolArguments } from "@oh-my-pi/pi-ai/utils/validation";
import {
	chunk,
	completionsModel,
	deltaChunk,
	gpt4oMini,
	recordingFetch,
	runStream,
	sseResponse,
	userContext,
} from "./helpers/tai8";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";

// Mirrors the transient-transport alternative the session retry gate matches on.
const RETRYABLE_PATTERN = /provider.?returned.?error/i;

const text = (content: string) => deltaChunk({ role: "assistant", content });
const finish = (finishReason: unknown, extra?: Record<string, unknown>) =>
	chunk({ choices: [{ index: 0, delta: {}, finish_reason: finishReason, ...extra }] });
const toolDelta = {
	role: "assistant",
	tool_calls: [{ index: 0, id: "call_read", type: "function", function: { name: "read", arguments: '{"path":"a"}' } }],
};
const run = async (
	frames: unknown[],
	model: Model<"openai-completions"> = gpt4oMini,
	options?: OpenAICompletionsOptions,
) => (await runStream(model, userContext(), [frames], options)).result;

async function collect(frames: unknown[], done = true): Promise<{ events: string[]; result: AssistantMessage }> {
	const stream = streamOpenAICompletions(gpt4oMini, userContext(), {
		apiKey: "test-key",
		maxHttpAttempts: 1,
		fetch: recordingFetch(() => sseResponse(frames, done)),
	});
	const events: string[] = [];
	for await (const event of stream) events.push(event.type);
	return { events, result: await stream.result() };
}

describe("final tool-call arguments", () => {
	const tool: Tool = {
		name: "write",
		description: "Write a file",
		parameters: {
			type: "object",
			properties: { path: { type: "string" }, content: { type: "string" } },
		} as Tool["parameters"],
	};
	const args = { path: "repaired.txt", content: "hello" };
	async function streamCall(raw: unknown, finishReason: string) {
		const call = { index: 0, id: "call_write", type: "function", function: { name: "write", arguments: raw } };
		const result = (
			await runStream(gpt4oMini, userContext("go", { tools: [tool] }), [
				[deltaChunk({ tool_calls: [call] }), finish(finishReason)],
			])
		).result;
		expect(result.stopReason).toBe("toolUse");
		const block = result.content.find(item => item.type === "toolCall");
		if (!block) throw new Error("Expected tool call");
		return block;
	}

	describe.each(["tool_calls", "stop"])("under finish_reason %s", finishReason => {
		it.each([
			JSON.stringify(args).slice(0, -2),
			JSON.stringify(args).slice(0, -1),
			`${JSON.stringify(args)} garbage`,
		])("refuses incomplete or trailing-garbage arguments: %s", async raw => {
			const call = await streamCall(raw, finishReason);
			expect(call.arguments).toEqual({ __parseError: expect.any(String), __rawJson: raw });
			expect(() => validateToolArguments(tool, call)).toThrow("Tool call arguments are not valid JSON");
		});

		it.each<[unknown, Record<string, unknown>]>([
			[JSON.stringify(args), args],
			["{path:'repaired.txt',content:'hello',}", args],
			["{path:'repaired.txt',content:hello,}", args],
			["", {}],
			[" \n\t", {}],
			[args, args],
		])("preserves complete, repairable and empty arguments: %j", async (raw, expected) => {
			const call = await streamCall(raw, finishReason);
			expect(call.arguments).toEqual(expected);
			expect(validateToolArguments(tool, call)).toEqual(expected);
		});
	});

	it("caps raw invalid argument diagnostics without retaining executable preview keys", async () => {
		const raw = JSON.stringify({ ...args, content: "x".repeat(600) }).slice(0, -2);
		const call = await streamCall(raw, "tool_calls");
		const bounded = `${raw.slice(0, 512)}… [truncated ${raw.length - 512} chars]`;
		expect(call.arguments).toEqual({ __parseError: expect.any(String), __rawJson: bounded });
		// The validation error shows the same bound, not a second truncation of it.
		expect(() => validateToolArguments(tool, call)).toThrow(`Raw JSON:\n${bounded}`);
	});
});

describe("retryable finish reasons", () => {
	// `error` must stay an error even when tool calls would promote stop → toolUse.
	// DeepSeek interrupts with `insufficient_system_resource`; OpenCode retries
	// network errors and continues past unknown reasons.
	it.each<[string, unknown]>([
		["error", text("Hel")],
		["error", deltaChunk(toolDelta)],
		["insufficient_system_resource", text("Hel")],
		...[
			"network_error",
			"network-error",
			"NETWORK_ERROR",
			"unknown",
			"other",
			"unspecified",
			"FINISH_REASON_UNSPECIFIED",
		].map(reason => [reason, text("Hel")] as [string, unknown]),
	])(
		"finish_reason %s fails the turn as retryable",
		async (reason, first) => {
			const result = await run([first, finish(reason)]);
			expect(result.stopReason).toBe("error");
			expect(AIError.retriable(AIError.classifyMessage(result))).toBe(true);
			if (reason === "error" || reason === "insufficient_system_resource") {
				expect(result.errorMessage).toMatch(RETRYABLE_PATTERN);
			}
		},
		10_000,
	);

	it("keeps an unrecognised vendor finish_reason terminal", async () => {
		const result = await run([finish("recitation")]);
		expect(result.stopReason).toBe("error");
		expect(AIError.retriable(AIError.classifyMessage(result))).toBe(false);
	}, 10_000);

	// A non-string reason must not throw while folding case.
	it("surfaces a non-string finish_reason as an error", async () => {
		const result = await run([text("Hel"), finish(42)]);
		expect(result.stopReason).toBe("error");
		expect(result.errorMessage).toBe("Provider finish_reason: 42");
	}, 10_000);

	// Gemini-fronting gateways emit native uppercase reasons.
	it.each([
		["STOP", "stop"],
		["MAX_TOKENS", "length"],
	] as const)(
		"folds uppercase %s to %s",
		async (reason, expected) => {
			const result = await run([text("Hel"), finish(reason)]);
			expect(result.stopReason).toBe(expected);
			expect(result.errorMessage).toBeUndefined();
		},
		10_000,
	);
});

describe("native_finish_reason", () => {
	it("rejects a billed malformed response normalized to stop, retaining trailing usage and response ID", async () => {
		const usage = { prompt_tokens: 100, completion_tokens: 40, total_tokens: 140 };
		const { events, result } = await collect([
			chunk({
				choices: [{ index: 0, delta: {}, finish_reason: "stop", native_finish_reason: "MALFORMED_RESPONSE" }],
				usage,
			}),
			// A later clean finish must not revive the failed generation.
			finish("stop", { native_finish_reason: "STOP" }),
			chunk({ choices: [], usage: { ...usage, prompt_tokens_details: { cached_tokens: 20 } } }),
		]);

		expect(events).toEqual(["start", "error"]);
		expect(result.stopReason).toBe("error");
		expect(result.errorMessage).toBe("Provider returned error (native_finish_reason: MALFORMED_RESPONSE)");
		expect(result.errorMessage).toMatch(RETRYABLE_PATTERN);
		expect(AIError.retriable(AIError.classifyMessage(result))).toBe(true);
		expect(result.responseId).toBe("chatcmpl-test");
		expect(result.usage).toMatchObject({ input: 80, output: 40, cacheRead: 20, totalTokens: 140 });
		expect(result.usage.cost.total).toBeGreaterThan(0);
	});

	it.each(["malformed_function_call", "Unexpected_Tool_Call", "NETWORK_ERROR"])(
		"rejects %s despite an earlier valid tool call and a normalized tool_calls finish",
		async native => {
			const { events, result } = await collect([
				deltaChunk(toolDelta),
				finish("tool_calls", { native_finish_reason: native }),
				finish("stop"),
				chunk({ choices: [], usage: { prompt_tokens: 100, completion_tokens: 40, total_tokens: 140 } }),
			]);

			expect(events.at(-1)).toBe("error");
			expect(events).not.toContain("done");
			expect(result.errorMessage).toBe(`Provider returned error (native_finish_reason: ${native})`);
			expect(AIError.retriable(AIError.classifyMessage(result))).toBe(true);
			expect(result.content).toMatchObject([{ type: "toolCall", id: "call_read", arguments: { path: "a" } }]);
			expect(result.usage).toMatchObject({ input: 100, output: 40, totalTokens: 140 });
		},
	);

	it.each([
		{ branch: "success", native: "STOP", normalized: "stop", expected: "stop", tools: false },
		{ branch: "length", native: "MAX_TOKENS", normalized: "length", expected: "length", tools: false },
		{ branch: "continuation", native: "TOOL_CALLS", normalized: "tool_calls", expected: "toolUse", tools: true },
		{ branch: "unknown", native: "FUTURE_VENDOR_REASON", normalized: "stop", expected: "stop", tools: false },
	])("preserves normalized $branch behavior for native $native", async ({ native, normalized, expected, tools }) => {
		const result = await run([
			deltaChunk(tools ? toolDelta : { content: "Hello" }),
			finish(normalized, { native_finish_reason: native }),
		]);
		expect(result.stopReason).toBe(expected);
		expect(result.errorMessage).toBeUndefined();
		expect(result.content[0]?.type).toBe(tools ? "toolCall" : "text");
	});

	it("ignores absent and non-string native reasons without coercion", () => {
		for (const reason of [undefined, null, 42, {}, ["MALFORMED_RESPONSE"]]) {
			expect(getNativeFinishReasonError(reason)).toBeUndefined();
		}
	});
});

describe("in-band SSE error envelope", () => {
	it.each([
		{
			frame: {
				error: { object: "error", message: "The request queue is full.", type: "SERVICE_UNAVAILABLE", code: 503 },
			},
			message: "The request queue is full.",
			status: 503,
		},
		{ frame: { error: "rate limit exceeded" }, message: "rate limit exceeded" },
		{ frame: { message: "provider temporarily unavailable" }, message: "provider temporarily unavailable" },
	])(
		"surfaces $message carried inside a successful HTTP stream",
		async ({ frame, message, status }) => {
			const result = await run([frame]);
			expect(result.stopReason).toBe("error");
			expect(result.errorMessage).toContain(message);
			if (status) expect(result.errorStatus).toBe(status);
		},
		10_000,
	);

	it("does not replay after content precedes an in-band error", async () => {
		const { result, fetch } = await runStream(gpt4oMini, userContext(), [
			[text("Partial"), { error: { message: "Request timed out in the queue.", type: "REQUEST_TIMEOUT" } }],
		]);

		expect(fetch.urls).toHaveLength(1);
		expect(result.errorStatus).toBe(408);
		expect(result.content).toEqual([{ type: "text", text: "Partial" }]);
	}, 10_000);
});

describe("premature stream closure", () => {
	// The connection dying mid-generation without a finish chunk used to finalize as a
	// clean `stop`, so the agent treated the truncated turn as complete.
	it("fails the turn instead of silently stopping", async () => {
		const { events, result } = await collect([text("Hel"), deltaChunk({ content: "lo" })], false);
		expect(events).toEqual(["start", "text_start", "text_delta", "text_delta", "text_end", "error"]);
		expect(result.errorMessage).toContain("finish_reason");
	}, 10_000);

	// Zero content + no finish_reason stays a clean `stop` so withEmptyCompletionRetry re-samples.
	it("still retries a genuinely empty close via the empty-completion path", async () => {
		const { result, fetch } = await runStream(gpt4oMini, userContext(), [
			() => sseResponse([], false),
			[text("Hi"), finish("stop")],
		]);

		expect(fetch.urls.length).toBeGreaterThan(1);
		expect(result.stopReason).toBe("stop");
		expect(result.content).toEqual([{ type: "text", text: "Hi" }]);
	}, 10_000);
});

describe("[DONE]-terminated stream without finish_reason", () => {
	// Many OpenAI-compatible hosts stream content, then terminate with the `[DONE]`
	// sentinel while omitting (or `null`ing) `finish_reason`. `[DONE]` is the
	// streaming protocol's terminal signal, so those turns completed by server
	// agreement and must finalize cleanly; only a genuine transport EOF (no
	// `[DONE]`) is a truncated stream.
	const litellmModel = buildModel({
		id: "test-model",
		name: "Test",
		api: "openai-completions",
		provider: "litellm",
		baseUrl: "http://127.0.0.1:4000/v1",
		reasoning: false,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 100_000,
		maxTokens: 8_000,
	});

	const doneTerminated: readonly (readonly [string, unknown[], string])[] = [
		[
			"no terminal finish chunk, just [DONE]",
			[{ choices: [{ delta: { content: "Hel" } }] }, { choices: [{ delta: { content: "lo" } }] }, "[DONE]"],
			"Hello",
		],
		[
			"trailing finish_reason:null then [DONE]",
			[{ choices: [{ delta: { content: "Hel" } }] }, { choices: [{ delta: {}, finish_reason: null }] }, "[DONE]"],
			"Hel",
		],
		[
			"trailing empty choices:[] then [DONE]",
			[{ choices: [{ delta: { content: "Hel" } }] }, { choices: [] }, "[DONE]"],
			"Hel",
		],
	];

	for (const [label, frames, expectedText] of doneTerminated) {
		it(`finalizes as a clean stop with content preserved (${label})`, async () => {
			const msg = await streamOpenAICompletions(litellmModel, baseContext(), {
				apiKey: "k",
				fetch: createSseFetch(frames),
			}).result();
			const text = msg.content.reduce((acc, block) => (block.type === "text" ? acc + block.text : acc), "");
			expect(msg.stopReason).toBe("stop");
			expect(msg.errorMessage).toBeUndefined();
			expect(text).toBe(expectedText);
		});
	}

	it("promotes a [DONE]-terminated tool-call turn without finish_reason to toolUse", async () => {
		const msg = await streamOpenAICompletions(litellmModel, baseContext(), {
			apiKey: "k",
			fetch: createSseFetch([
				{
					choices: [
						{
							delta: {
								tool_calls: [{ index: 0, id: "call_1", function: { name: "foo", arguments: '{"a":1}' } }],
							},
						},
					],
				},
				"[DONE]",
			]),
		}).result();
		expect(msg.stopReason).toBe("toolUse");
		expect(msg.errorMessage).toBeUndefined();
		expect(msg.content.some(block => block.type === "toolCall")).toBe(true);
	});
});

describe("finish_reason: repetition", () => {
	// OpenAI-compatible servers report a generation degenerating into repetition
	// as a terminal signal (`finish_reason: "repetition"` and/or
	// `stop_reason: "repetition_detected"`). It must classify as a thinking loop
	// and drop the degenerate partial reasoning instead of replaying it.
	const reasoningModel = buildModel({
		id: "repetition-model",
		name: "Repetition Model",
		api: "openai-completions",
		provider: "litellm",
		baseUrl: "http://127.0.0.1:4000/v1",
		reasoning: true,
		input: ["text"],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: 100_000,
		maxTokens: 8_000,
	});

	/**
	 * Build a stream that thinks in `?!` and then reports a repetition stop.
	 *
	 * 64 characters of reasoning is below the detector's 180-character floor, so the
	 * server stop signal is the only thing that can classify this turn.
	 */
	function repetitionStream(choice: Record<string, unknown>): { fetchMock: FetchImpl; requests: () => number } {
		const chunk = (extra: Record<string, unknown>) => ({
			id: "chatcmpl-repetition",
			object: "chat.completion.chunk",
			created: 0,
			model: reasoningModel.id,
			choices: [{ index: 0, ...extra }],
		});
		const frames = [
			...Array.from({ length: 32 }, () => chunk({ delta: { reasoning_content: "?!" }, finish_reason: null })),
			chunk({ delta: {}, ...choice }),
		];
		const body = `${frames.map(frame => `data: ${JSON.stringify(frame)}\n\n`).join("")}data: [DONE]\n\n`;
		let requests = 0;
		const fetchMock = Object.assign(
			async (): Promise<Response> => {
				requests += 1;
				return new Response(body, { headers: { "content-type": "text/event-stream" } });
			},
			{ preconnect: fetch.preconnect },
		);
		return { fetchMock, requests: () => requests };
	}

	// The `stop_reason` form is reported both alongside a clean `stop` and with no
	// `finish_reason` at all, so it cannot be read only from `finish_reason`.
	const REPETITION_CHOICES: ReadonlyArray<Record<string, unknown>> = [
		{ finish_reason: "repetition", stop_reason: "repetition_detected" },
		{ finish_reason: "repetition" },
		{ finish_reason: "stop", stop_reason: "repetition_detected" },
		{ stop_reason: "repetition_detected" },
	];

	for (const choice of REPETITION_CHOICES) {
		it(`classifies ${JSON.stringify(choice)} as a thinking loop and drops the partial`, async () => {
			const { fetchMock, requests } = repetitionStream(choice);
			const result = await streamOpenAICompletions(reasoningModel, baseContext(), {
				apiKey: "test-key",
				fetch: fetchMock,
			}).result();

			// One request: the provider stops at the terminal signal rather than
			// resampling on its own.
			expect(requests()).toBe(1);
			expect(result.stopReason).toBe("error");
			expect(AIError.is(result.errorId, AIError.Flag.ThinkingLoop)).toBe(true);
			// Degenerate reasoning is replay garbage; retaining it is what made the
			// loop survive across turns.
			expect(result.content).toEqual([]);
		}, 10_000);
	}

	it("keeps the raw stop reasons for diagnosis", async () => {
		const { fetchMock } = repetitionStream({ finish_reason: "repetition", stop_reason: "repetition_detected" });
		const result = await streamOpenAICompletions(reasoningModel, baseContext(), {
			apiKey: "test-key",
			fetch: fetchMock,
		}).result();

		expect(result.errorMessage).toContain("finish_reason=repetition");
		expect(result.errorMessage).toContain("stop_reason=repetition_detected");
	}, 10_000);

	it("leaves an ordinary stop finish untouched", async () => {
		const { fetchMock } = repetitionStream({ finish_reason: "stop" });
		const result = await streamOpenAICompletions(reasoningModel, baseContext(), {
			apiKey: "test-key",
			fetch: fetchMock,
		}).result();

		expect(result.stopReason).toBe("stop");
		expect(AIError.is(result.errorId, AIError.Flag.ThinkingLoop)).toBe(false);
	}, 10_000);
});

describe("uppercase finish_reason", () => {
	// Some OpenAI-compatible gateways fronting Gemini backends emit the native
	// uppercase reasons (`STOP`, `MAX_TOKENS`) instead of the lowercase OpenAI
	// contract values. `mapStopReason` must fold case and map `MAX_TOKENS` to
	// `length`, not surface a clean completion as an error.
	it("maps STOP to a clean stop", async () => {
		const fetchMock = createSseFetch([
			completionChunk({ choices: [{ index: 0, delta: { role: "assistant", content: "Hel" } }] }),
			completionChunk({ choices: [{ index: 0, delta: {}, finish_reason: "STOP" }] }),
			"[DONE]",
		]);

		const result = await streamOpenAICompletions(completionsModel, baseContext(), {
			apiKey: "test-key",
			fetch: fetchMock,
		}).result();

	it.each<[string, unknown[], string]>([
		["just [DONE]", [deltaChunk({ content: "Hel" }), deltaChunk({ content: "lo" })], "Hello"],
		["trailing finish_reason:null", [deltaChunk({ content: "Hel" }), finish(null)], "Hel"],
		["trailing empty choices", [deltaChunk({ content: "Hel" }), chunk({ choices: [] })], "Hel"],
	])("finalizes as a clean stop (%s)", async (_label, frames, expected) => {
		const result = await run(frames, litellm);
		expect(result.stopReason).toBe("stop");
		expect(result.errorMessage).toBeUndefined();
		expect(result.content).toEqual([{ type: "text", text: expected }]);
	});

	it("promotes a tool-call turn to toolUse", async () => {
		const result = await run([deltaChunk(toolDelta)], litellm);
		expect(result.stopReason).toBe("toolUse");
		expect(result.errorMessage).toBeUndefined();
	});
});

describe("finish_reason: repetition", () => {
	// Servers report degenerate repetition as `finish_reason: "repetition"` and/or
	// `stop_reason: "repetition_detected"`; it classifies as a thinking loop and drops
	// the degenerate reasoning instead of replaying it. 64 chars of reasoning is below
	// the detector's 180-char floor, so only the server signal can classify the turn.
	const model = completionsModel({
		id: "rep",
		provider: "litellm",
		baseUrl: "http://127.0.0.1:4000/v1",
		reasoning: true,
	});
	const repetition = (choice: Record<string, unknown>) =>
		runStream(model, userContext(), [
			[
				...Array.from({ length: 32 }, () => deltaChunk({ reasoning_content: "?!" }, null)),
				chunk({ choices: [{ index: 0, delta: {}, ...choice }] }),
			],
		]);

	// `stop_reason` arrives alongside a clean `stop` or with no `finish_reason` at all.
	it.each([
		{ finish_reason: "repetition", stop_reason: "repetition_detected" },
		{ finish_reason: "repetition" },
		{ finish_reason: "stop", stop_reason: "repetition_detected" },
		{ stop_reason: "repetition_detected" },
	])(
		"classifies %j as a thinking loop and drops the partial",
		async choice => {
			const { result, fetch } = await repetition(choice);
			// The provider stops at the terminal signal rather than resampling on its own.
			expect(fetch.urls).toHaveLength(1);
			expect(result.stopReason).toBe("error");
			expect(AIError.is(result.errorId, AIError.Flag.ThinkingLoop)).toBe(true);
			expect(result.content).toEqual([]);
			if (choice.finish_reason === "repetition" && choice.stop_reason) {
				expect(result.errorMessage).toContain("finish_reason=repetition");
				expect(result.errorMessage).toContain("stop_reason=repetition_detected");
			}
		},
		10_000,
	);

	it("leaves an ordinary stop finish untouched", async () => {
		const { result } = await repetition({ finish_reason: "stop" });
		expect(result.stopReason).toBe("stop");
		expect(AIError.is(result.errorId, AIError.Flag.ThinkingLoop)).toBe(false);
	}, 10_000);
});
