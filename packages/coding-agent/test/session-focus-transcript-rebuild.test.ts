/**
 * While a subagent is focused, the TUI is unsubscribed from the main
 * AgentSession, so a main-session tool completion can be emitted with no
 * display listener while its following tool-result `message_end` is still
 * being persisted.
 *
 * Contract: focus attach subscribes to the target, drains its in-flight event
 * handlers/persistence, then rebuilds. A completion already emitted during the
 * focus blackout is authoritative in the rebuilt transcript; a later event is
 * delivered through the newly installed subscription.
 */
<<<<<<< HEAD
import { afterAll, afterEach, beforeAll, describe, expect, it } from "bun:test";
import type { AgentMessage } from "@oh-my-pi/pi-agent-core";
import type { AssistantMessage, ToolCall, ToolResultMessage } from "@oh-my-pi/pi-ai";
import { resetSettingsForTest, Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { EventController } from "@oh-my-pi/pi-coding-agent/modes/controllers/event-controller";
import { SessionFocusController } from "@oh-my-pi/pi-coding-agent/modes/controllers/session-focus-controller";
import type { InteractiveModeContext } from "@oh-my-pi/pi-coding-agent/modes/types";
=======
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import type { AgentMessage } from "@oh-my-pi/pi-agent-core";
import type { AssistantMessage, ToolResultMessage } from "@oh-my-pi/pi-ai";
import { resetSettingsForTest, Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { EventController } from "@oh-my-pi/pi-coding-agent/modes/controllers/event-controller";
import { SessionFocusController } from "@oh-my-pi/pi-coding-agent/modes/controllers/session-focus-controller";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import { UiHelpers } from "@oh-my-pi/pi-coding-agent/modes/utils/ui-helpers";
import { AgentLifecycleManager } from "@oh-my-pi/pi-coding-agent/registry/agent-lifecycle";
import { AgentRegistry, MAIN_AGENT_ID } from "@oh-my-pi/pi-coding-agent/registry/agent-registry";
import type { AgentSession, AgentSessionEvent } from "@oh-my-pi/pi-coding-agent/session/agent-session";
<<<<<<< HEAD
import { RequestMonitor } from "@oh-my-pi/pi-coding-agent/session/request-trace";
import type { SessionContext } from "@oh-my-pi/pi-coding-agent/session/session-context";
import type { SessionInitEntry } from "@oh-my-pi/pi-coding-agent/session/session-entries";
import type { AgentProgress, TaskToolDetails } from "@oh-my-pi/pi-coding-agent/task/task-details";
import { createInteractiveModeContext, renderTranscript } from "./helpers/interactive-mode-context";
import { nativeShell } from "./helpers/native-shell";

type ToolUpdate = Extract<AgentSessionEvent, { type: "tool_execution_update" }>;
=======
import type { SessionContext } from "@oh-my-pi/pi-coding-agent/session/session-context";
import type { AgentProgress, TaskToolDetails } from "@oh-my-pi/pi-coding-agent/task/task-details";
import { createInteractiveModeContext, renderTranscript } from "./helpers/interactive-mode-context";
import { initTheme } from "../src/ui/theme/service";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)

const usage = {
	input: 1,
	output: 1,
	cacheRead: 0,
	cacheWrite: 0,
	totalTokens: 2,
	cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
};
<<<<<<< HEAD
const text = (value: string) => ({ type: "text" as const, text: value });
const grep = (id: string, pattern: string): ToolCall => ({
	type: "toolCall",
	id,
	name: "grep",
	arguments: { pattern },
});

function toolCallMessage(id: string, name: string, args: Record<string, unknown>): AgentMessage {
	return {
		role: "assistant",
		content: [{ type: "toolCall", id, name, arguments: args }],
		api: "anthropic-messages",
		provider: "anthropic",
		model: "claude-sonnet-4-5",
		stopReason: "toolUse",
		usage,
		timestamp: Date.now(),
	} as AgentMessage;
}

const user = (value: string, timestamp: number) =>
	({ role: "user", content: [text(value)], timestamp }) as unknown as AgentMessage;
const note = (value: string, timestamp: number) =>
	({ role: "custom", customType: "ext-note", content: value, display: true, timestamp }) as unknown as AgentMessage;

const danglingWait = toolCallMessage("wait-1", "wait", {});
=======

const danglingWait = {
	role: "assistant",
	content: [{ type: "toolCall", id: "wait-1", name: "wait", arguments: {} }],
	api: "anthropic-messages",
	provider: "anthropic",
	model: "claude-sonnet-4-5",
	stopReason: "toolUse",
	usage,
	timestamp: Date.now(),
} as unknown as AgentMessage;

>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
const completedWait = {
	role: "toolResult",
	toolCallId: "wait-1",
	toolName: "wait",
<<<<<<< HEAD
	content: [text("Completed (1)")],
	details: {
		op: "wait",
		jobs: [{ id: "Sleeper1", type: "task", status: "completed", label: "Sleeper1", durationMs: 11_300 }],
=======
	content: [{ type: "text", text: "Completed (1)" }],
	details: {
		op: "wait",
		jobs: [
			{
				id: "Sleeper1",
				type: "task",
				status: "completed",
				label: "Sleeper1",
				durationMs: 11_300,
			},
		],
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	},
	isError: false,
	timestamp: Date.now(),
} as ToolResultMessage;

<<<<<<< HEAD
=======
const danglingTask = {
	role: "assistant",
	content: [
		{
			type: "toolCall",
			id: "task-1",
			name: "task",
			arguments: {
				tasks: [{ name: "Parent", agent: "task", task: "Inspect the focus rebuild" }],
			},
		},
	],
	api: "anthropic-messages",
	provider: "anthropic",
	model: "claude-sonnet-4-5",
	stopReason: "toolUse",
	usage,
	timestamp: Date.now(),
} as unknown as AgentMessage;

>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
function runningProgress(id: string, description: string, overrides: Partial<AgentProgress> = {}): AgentProgress {
	return {
		index: 0,
		id,
		agent: "task",
		agentSource: "bundled",
		status: "running",
		task: description,
		description,
		currentTool: "read",
		currentToolArgs: "packages/coding-agent/src/modes",
		recentTools: [],
		recentOutput: [],
		toolCount: 4,
		requests: 3,
		tokens: 1200,
		cost: 0.04,
		durationMs: 2500,
		...overrides,
	};
}

<<<<<<< HEAD
const taskDetails = (progress: AgentProgress, extra: Partial<TaskToolDetails> = {}): TaskToolDetails => ({
	projectAgentsDir: null,
	results: [],
	totalDurationMs: 2500,
	progress: [progress],
	...extra,
});

const parentTask = { tasks: [{ name: "Parent", agent: "task", task: "Inspect the focus rebuild" }] };
const bgTask = { tasks: [{ name: "Bg", agent: "task", task: "background work" }] };

const taskProgressUpdate: ToolUpdate = {
	type: "tool_execution_update",
	toolCallId: "task-1",
	toolName: "task",
	args: parentTask,
	partialResult: {
		content: [text("Running 1 agent...")],
		details: taskDetails(
			runningProgress("Parent", "Inspect parent layout", {
				inflightTaskDetails: taskDetails(runningProgress("Parent.Child", "Inspect child layout")),
			}),
		),
	},
};

const backgroundTaskCall = toolCallMessage("task-bg", "task", bgTask);
=======
const nestedProgress: TaskToolDetails = {
	projectAgentsDir: null,
	results: [],
	totalDurationMs: 2500,
	progress: [runningProgress("Parent.Child", "Inspect child layout")],
};

const taskProgressUpdate = {
	type: "tool_execution_update",
	toolCallId: "task-1",
	toolName: "task",
	args: { tasks: [{ name: "Parent", agent: "task", task: "Inspect the focus rebuild" }] },
	partialResult: {
		content: [{ type: "text", text: "Running 1 agent..." }],
		details: {
			projectAgentsDir: null,
			results: [],
			totalDurationMs: 2500,
			progress: [
				runningProgress("Parent", "Inspect parent layout", {
					inflightTaskDetails: nestedProgress,
				}),
			],
		} satisfies TaskToolDetails,
	},
} satisfies Extract<AgentSessionEvent, { type: "tool_execution_update" }>;

const backgroundTaskCall = {
	role: "assistant",
	content: [
		{
			type: "toolCall",
			id: "task-bg",
			name: "task",
			arguments: { tasks: [{ name: "Bg", agent: "task", task: "background work" }] },
		},
	],
	api: "anthropic-messages",
	provider: "anthropic",
	model: "claude-sonnet-4-5",
	stopReason: "toolUse",
	usage,
	timestamp: Date.now(),
} as unknown as AgentMessage;

>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
// The initial `async.state === "running"` snapshot the detached call persists:
// a bare parent row, no current-tool line to distinguish it from a later frame.
const backgroundTaskRunningResult = {
	role: "toolResult",
	toolCallId: "task-bg",
	toolName: "task",
<<<<<<< HEAD
	content: [text("Spawned agent `Bg`...")],
	details: taskDetails(
		runningProgress("Bg", "Background work", { currentTool: undefined, currentToolArgs: undefined }),
		{
			async: { state: "running", jobId: "job-bg", type: "task" },
		},
	),
	isError: false,
	timestamp: Date.now(),
} as ToolResultMessage;

function backgroundProgressUpdate(marker: string, state: "running" | "completed" = "running"): ToolUpdate {
=======
	content: [{ type: "text", text: "Spawned agent `Bg`..." }],
	details: {
		projectAgentsDir: null,
		results: [],
		totalDurationMs: 10,
		progress: [runningProgress("Bg", "Background work", { currentTool: undefined, currentToolArgs: undefined })],
		async: { state: "running", jobId: "job-bg", type: "task" },
	},
	isError: false,
	timestamp: Date.now(),
} as unknown as ToolResultMessage;

function backgroundProgressUpdate(
	marker: string,
	state: "running" | "completed" | "failed" = "running",
): Extract<AgentSessionEvent, { type: "tool_execution_update" }> {
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	return {
		type: "tool_execution_update",
		toolCallId: "task-bg",
		toolName: "task",
<<<<<<< HEAD
		args: bgTask,
		partialResult: {
			content: [text("Running background task Bg...")],
			details: taskDetails(
				runningProgress("Bg", "Background work", { currentTool: "grep", currentToolArgs: marker }),
				{
					async: { state, jobId: "job-bg", type: "task" },
				},
			),
		},
	};
=======
		args: { tasks: [{ name: "Bg", agent: "task", task: "background work" }] },
		partialResult: {
			content: [{ type: "text", text: "Running background task Bg..." }],
			details: {
				projectAgentsDir: null,
				results: [],
				totalDurationMs: 20,
				progress: [runningProgress("Bg", "Background work", { currentTool: "grep", currentToolArgs: marker })],
				async: { state, jobId: "job-bg", type: "task" },
			} satisfies TaskToolDetails,
		},
	} satisfies Extract<AgentSessionEvent, { type: "tool_execution_update" }>;
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
}

interface SessionStub {
	session: AgentSession;
	hasListener(): boolean;
<<<<<<< HEAD
	emitToolUpdate(event: ToolUpdate): Promise<void>;
=======
	emitToolUpdate(event: Extract<AgentSessionEvent, { type: "tool_execution_update" }>): Promise<void>;
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	emit(event: AgentSessionEvent): Promise<void>;
	setLiveAssistant(message: AssistantMessage | null, results: ToolResultMessage[]): void;
	stagePersistedCompletion(): () => void;
}

function makeSession(
	initialMessages: AgentMessage[],
	initialStreaming: boolean,
	runningJobIds: string[] = [],
): SessionStub {
	let messages = initialMessages;
	let streaming = initialStreaming;
	let listener: ((event: AgentSessionEvent) => Promise<void> | void) | undefined;
	let persistence = Promise.resolve();
<<<<<<< HEAD
	const activeToolUpdates = new Map<string, ToolUpdate>();
=======
	const activeToolUpdates = new Map<string, Extract<AgentSessionEvent, { type: "tool_execution_update" }>>();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	let liveMessage: AssistantMessage | null = null;
	let bufferedResults: ToolResultMessage[] = [];

	const stub = {
		get isStreaming() {
			return streaming;
		},
		retryAttempt: 0,
<<<<<<< HEAD
		get messages() {
			return messages;
		},
		modelMentions: [],
=======
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		agent: {
			get state() {
				return { streamMessage: liveMessage };
			},
			getPendingToolResults: () => bufferedResults,
		},
		subscribe(next: (event: AgentSessionEvent) => Promise<void> | void) {
			listener = next;
			return () => {
				if (listener === next) listener = undefined;
			};
		},
		async settleInFlightMessagePersistence() {
			await persistence;
		},
<<<<<<< HEAD
		buildTranscriptSessionContext: () => ({ messages }) as SessionContext,
=======
		buildTranscriptSessionContext() {
			return { messages } as SessionContext;
		},
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		getToolByName: () => undefined,
		activeToolExecutionUpdates: () => [...activeToolUpdates.values()],
		getAsyncJobSnapshot: () => ({ running: runningJobIds.map(id => ({ id })) }),
		hasBuiltInTool: () => true,
<<<<<<< HEAD
		requests: new RequestMonitor(),
		sessionManager: {
			getCwd: () => process.cwd(),
			getEntries: () => messages,
			getEntriesView: () => messages,
			getLeafId: () => null,
			getSessionId: () => "fixture",
			bodyRevision: 0,
=======
		sessionManager: {
			getCwd: () => process.cwd(),
			getEntries: () => messages,
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			getConversationTip: () => undefined,
		},
	};

	return {
		session: stub as unknown as AgentSession,
		hasListener: () => listener !== undefined,
		emitToolUpdate: async event => {
			activeToolUpdates.set(event.toolCallId, event);
			await listener?.(event);
		},
		emit: async event => {
			if (event.type === "message_end" && event.message.role === "assistant") liveMessage = null;
			await listener?.(event);
		},
		setLiveAssistant: (message, results) => {
			liveMessage = message;
			bufferedResults = results;
		},
		stagePersistedCompletion: () => {
			streaming = false;
			const pending = Promise.withResolvers<void>();
			persistence = pending.promise;
			return () => {
				messages = [danglingWait, completedWait];
				pending.resolve();
			};
		},
	};
}

<<<<<<< HEAD
const cleanups: (() => void)[] = [];

function createFixture(
	main = makeSession([danglingWait], true),
	worker = makeSession([], false),
	{ smoothStreaming = true } = {},
) {
=======
function createFixture(main = makeSession([danglingWait], true), worker = makeSession([], false)) {
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	const registry = new AgentRegistry();
	registry.register({
		id: "Worker",
		displayName: "Worker",
		kind: "sub",
		parentId: MAIN_AGENT_ID,
		session: worker.session,
		status: "running",
	});
	const lifecycle = new AgentLifecycleManager(registry);
<<<<<<< HEAD
	const ctx = createInteractiveModeContext({ session: main.session, initialChatRendered: false });
	// The context layers defaults onto the stub. Fault injection and focus must target that same session.
	main.session = ctx.session;
	if (!smoothStreaming) ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
=======
	const ctx = createInteractiveModeContext({
		session: main.session,
		initialChatRendered: false,
	});
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	ctx.clearTransientSessionUi = () => {
		ctx.hud.queue.groups.set([]);
		ctx.pendingTools.clear();
		ctx.streaming = undefined;
		ctx.streamingMessage = undefined;
	};
<<<<<<< HEAD
=======

>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	const helpers = new UiHelpers(ctx);
	ctx.addMessageToChat = helpers.addMessageToChat.bind(helpers);
	ctx.renderSessionContext = helpers.renderSessionContext.bind(helpers);
	ctx.renderSessionContextIncrementally = helpers.renderSessionContextIncrementally.bind(helpers);
	ctx.renderInitialMessages = helpers.renderInitialMessages.bind(helpers);
<<<<<<< HEAD
	ctx.parkView = helpers.parkView.bind(helpers);
	const eventController = new EventController(ctx);
	ctx.eventController = eventController;
	const focus = new SessionFocusController(ctx, registry, () => lifecycle);
	Object.defineProperty(ctx, "viewSession", { configurable: true, get: () => focus.target ?? ctx.session });
	ctx.unsubscribe = main.session.subscribe(event => eventController.handleEvent(event));
	cleanups.push(() => {
		focus.dispose();
		ctx.unsubscribe?.();
		ctx.eventController.dispose();
		for (const component of ctx.pendingTools.values()) component.seal();
	});
	return { ctx, focus, main, worker, helpers };
}

const rendered = (ctx: InteractiveModeContext) => renderTranscript(ctx).join("\n");
const count = (ctx: InteractiveModeContext, needle: string) => rendered(ctx).split(needle).length - 1;

/** Every link check waits until `release()`; with `match`, only the checks it accepts wait. */
function holdLinks(ctx: InteractiveModeContext, match: (hrefs: readonly string[]) => boolean = () => true) {
	const started = Promise.withResolvers<void>();
	const gate = Promise.withResolvers<ReadonlyMap<string, string>>();
	ctx.resolveAssistantMessageLinkHrefs = async hrefs => {
		if (!match(hrefs)) return new Map();
		started.resolve();
		return gate.promise;
	};
	return { started: started.promise, release: (map = new Map<string, string>()) => gate.resolve(map) };
}

/** Runs `after` once each `renderInitialMessages` (the rebuild commit) finishes. */
function afterRebuild(ctx: InteractiveModeContext, after: () => void) {
	const render = ctx.renderInitialMessages.bind(ctx);
	ctx.renderInitialMessages = async options => {
		await render(options);
		after();
	};
}

async function flushMicrotasks(turns = 20) {
	for (let i = 0; i < turns; i++) await Promise.resolve();
}

const textDelta = (message: AssistantMessage, delta: string, contentIndex = 0): AgentSessionEvent => ({
	type: "message_update",
	message,
	assistantMessageEvent: { type: "text_delta", contentIndex, delta, partial: message },
});
const toolStart = (toolCallId: string, pattern: string): AgentSessionEvent => ({
	type: "tool_execution_start",
	toolCallId,
	toolName: "grep",
	args: { pattern },
	intent: undefined,
});
const toolEnd = (toolCallId: string, content: ToolResultMessage["content"], isError = false): AgentSessionEvent => ({
	type: "tool_execution_end",
	toolCallId,
	toolName: "grep",
	result: { content, details: {} },
	isError,
});
const startEnd = (stub: SessionStub, message: AgentMessage) => [
	stub.emit({ type: "message_start", message }),
	stub.emit({ type: "message_end", message }),
];

beforeAll(async () => {
	resetSettingsForTest();
	await Settings.init({ inMemory: true });
});

afterEach(() => {
	for (const cleanup of cleanups.splice(0)) cleanup();
=======
	const eventController = new EventController(ctx);
	ctx.eventController = eventController;
	const focus = new SessionFocusController(ctx, registry, () => lifecycle);
	Object.defineProperty(ctx, "viewSession", {
		configurable: true,
		get: () => focus.target ?? main.session,
	});
	ctx.unsubscribe = main.session.subscribe(event => eventController.handleEvent(event));
	return { ctx, focus, main, worker };
}

beforeAll(async () => {
	resetSettingsForTest();
	await Settings.init({ inMemory: true });
	initTheme();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
});

afterAll(() => {
	resetSettingsForTest();
});

<<<<<<< HEAD
describe("focus blackout and task progress across a focus rebuild", () => {
	it("keeps main's mounted history on append but drops it if a parked prompt was replaced", async () => {
		const messages = [user("MAIN_PROMPT", 1)];
		const { ctx, focus } = createFixture(
			makeSession(messages, false),
			makeSession([user("WORKER_PROMPT", 2)], false),
		);
		await ctx.renderInitialMessages();
		const mounted = ctx.shell.transcript.blocks()[0]!;
		await focus.focusAgent("Worker");
		expect(rendered(ctx)).toContain("WORKER_PROMPT");
		expect(rendered(ctx)).not.toContain("MAIN_PROMPT");
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(mounted);
		expect(rendered(ctx)).not.toContain("WORKER_PROMPT");

		await focus.focusAgent("Worker");
		messages.push(user("NEW_WHILE_AWAY", 3));
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(mounted);
		expect(count(ctx, "MAIN_PROMPT")).toBe(1);
		expect(count(ctx, "NEW_WHILE_AWAY")).toBe(1);
		const later = ctx.transcriptBlocks.get(messages[1]!);

		await focus.focusAgent("Worker");
		messages[0] = user("REPLACED_PROMPT", 1);
		await focus.unfocus();
		expect(mounted.node.disposed).toBe(true);
		expect(rendered(ctx)).not.toContain("MAIN_PROMPT");
		expect(count(ctx, "REPLACED_PROMPT")).toBe(1);
		expect(ctx.transcriptBlocks.get(messages[1]!)).toBe(later);
	});

	it("drains a lost completion into the transcript before rebuilding the main session", async () => {
		const { ctx, focus, main } = createFixture();
		await ctx.renderInitialMessages();
		const waitCard = ctx.pendingTools.get("wait-1")!.block;
		expect(rendered(ctx)).toContain("Wait");
		expect(rendered(ctx)).not.toContain("Sleeper1");
=======
describe("focus blackout across an in-flight wait", () => {
	it("drains a lost completion into the transcript before rebuilding the main session", async () => {
		const { ctx, focus, main } = createFixture();
		await ctx.renderInitialMessages();
		const pending = renderTranscript(ctx).join("\n");
		expect(pending).toContain("Wait");
		expect(pending).not.toContain("Sleeper1");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)

		await focus.focusAgent("Worker");
		expect(main.hasListener()).toBe(false);

<<<<<<< HEAD
		// The main wait completes while its TUI listener is detached: the terminal display event
		// was emitted but its following tool-result message_end is still persisting.
=======
		// The main wait completes while its TUI listener is detached. AgentSession
		// has emitted the terminal display event but its following tool-result
		// message_end is still persisting.
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		const finishPersistence = main.stagePersistedCompletion();
		const returning = focus.unfocus();
		queueMicrotask(finishPersistence);
		await returning;

<<<<<<< HEAD
		expect(rendered(ctx)).toContain("Sleeper1 done");
		expect(ctx.shell.transcript.blocks()).toContain(waitCard);
		expect(ctx.pendingTools.has("wait-1")).toBe(false);
	});

	it("restores the latest in-flight task board after returning to main", async () => {
		const main = makeSession([toolCallMessage("task-1", "task", parentTask)], true);
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		await main.emitToolUpdate(taskProgressUpdate);
		for (let pass = 0; pass < 2; pass++) {
			expect(rendered(ctx)).toContain("Parent>Child");
			expect(rendered(ctx)).toContain("packages/coding-agent/src/modes");
			await focus.focusAgent("Worker");
			await focus.unfocus();
		}
	});

	it("keeps a returned detached task parked so cached and later progress land after return", async () => {
		// Detached task: its call already returned an async "running" result (persisted), and the
		// main session is idle while the job keeps streaming.
		const main = makeSession([backgroundTaskCall, backgroundTaskRunningResult], false, ["job-bg"]);
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		await main.emitToolUpdate(backgroundProgressUpdate("cached-progress-marker"));
		expect(rendered(ctx)).toContain("cached-progress-marker");

		await focus.focusAgent("Worker");
		await focus.unfocus();
		// The rebuilt board replays the cached snapshot instead of the persisted "running" result.
		expect(rendered(ctx)).toContain("cached-progress-marker");
		expect(ctx.pendingTools.has("task-bg")).toBe(true);

		await main.emitToolUpdate(backgroundProgressUpdate("post-return-marker"));
		expect(rendered(ctx)).toContain("post-return-marker");
=======
		const rendered = renderTranscript(ctx).join("\n");
		expect(rendered).toContain("Sleeper1 done");
		expect(ctx.pendingTools.has("wait-1")).toBe(false);
	});
});

describe("task progress across a focus rebuild", () => {
	it("restores the latest in-flight task board after returning to main", async () => {
		const main = makeSession([danglingTask], true);
		const fixture = createFixture(main);

		await fixture.ctx.renderInitialMessages();
		await main.emitToolUpdate(taskProgressUpdate);
		const before = renderTranscript(fixture.ctx).join("\n");
		expect(before).toContain("Parent>Child");
		expect(before).toContain("packages/coding-agent/src/modes");

		await fixture.focus.focusAgent("Worker");
		await fixture.focus.unfocus();

		const after = renderTranscript(fixture.ctx).join("\n");
		expect(after).toContain("Parent>Child");
		expect(after).toContain("packages/coding-agent/src/modes");
	});
});

describe("persisted background task board across a focus rebuild", () => {
	it("keeps a returned detached task parked so cached and later progress land after return", async () => {
		// Detached task: its call already returned an async.state "running" result
		// (persisted), and the main session is idle while the job keeps streaming.
		const main = makeSession([backgroundTaskCall, backgroundTaskRunningResult], false, ["job-bg"]);
		const fixture = createFixture(main);

		await fixture.ctx.renderInitialMessages();
		await main.emitToolUpdate(backgroundProgressUpdate("cached-progress-marker"));
		const before = renderTranscript(fixture.ctx).join("\n");
		expect(before).toContain("cached-progress-marker");

		await fixture.focus.focusAgent("Worker");
		await fixture.focus.unfocus();

		// The rebuilt board replays the cached snapshot instead of collapsing to
		// the persisted "running" result, and the card is still parked as pending.
		const after = renderTranscript(fixture.ctx).join("\n");
		expect(after).toContain("cached-progress-marker");
		expect(fixture.ctx.pendingTools.has("task-bg")).toBe(true);

		// A live frame emitted after return still routes to the preserved card.
		await main.emitToolUpdate(backgroundProgressUpdate("post-return-marker"));
		const live = renderTranscript(fixture.ctx).join("\n");
		expect(live).toContain("post-return-marker");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});

	it("replays a terminal frame that lands while another session is focused", async () => {
		const main = makeSession([backgroundTaskCall, backgroundTaskRunningResult], false, ["job-bg"]);
<<<<<<< HEAD
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		await focus.focusAgent("Worker");
		await main.emitToolUpdate(backgroundProgressUpdate("completed-while-focused", "completed"));
		await focus.unfocus();

		expect(rendered(ctx)).toContain("completed-while-focused");
		expect(ctx.pendingTools.has("task-bg")).toBe(false);
	});

	it("finalizes a persisted running snapshot when its job no longer exists", async () => {
		const { ctx } = createFixture(makeSession([backgroundTaskCall, backgroundTaskRunningResult], false));
		await ctx.renderInitialMessages();
		expect(ctx.pendingTools.has("task-bg")).toBe(false);
=======
		const fixture = createFixture(main);

		await fixture.ctx.renderInitialMessages();
		await fixture.focus.focusAgent("Worker");
		await main.emitToolUpdate(backgroundProgressUpdate("completed-while-focused", "completed"));
		await fixture.focus.unfocus();

		const after = renderTranscript(fixture.ctx).join("\n");
		expect(after).toContain("completed-while-focused");
		expect(fixture.ctx.pendingTools.has("task-bg")).toBe(false);
	});

	it("finalizes a persisted running snapshot when its job no longer exists", async () => {
		const main = makeSession([backgroundTaskCall, backgroundTaskRunningResult], false);
		const fixture = createFixture(main);

		await fixture.ctx.renderInitialMessages();

		expect(fixture.ctx.pendingTools.has("task-bg")).toBe(false);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});

describe("live Cursor focus recovery without another delta", () => {
	const paused: AssistantMessage = {
		role: "assistant",
		content: [
			{ type: "thinking", thinking: "PAUSED_REASONING" },
<<<<<<< HEAD
			grep("paused-grep", "sample"),
			text("LAST_VISIBLE_TEXT"),
=======
			{ type: "toolCall", id: "paused-grep", name: "grep", arguments: { pattern: "sample" } },
			{ type: "text", text: "LAST_VISIBLE_TEXT" },
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		],
		api: "cursor-agent",
		provider: "cursor",
		model: "cursor-grok-4.6",
		stopReason: "stop",
		usage,
		timestamp: 1,
	};
	const result: ToolResultMessage = {
		role: "toolResult",
		toolCallId: "paused-grep",
		toolName: "grep",
<<<<<<< HEAD
		content: [text("COMPLETED_MATCH")],
		isError: false,
		timestamp: 2,
	};
	const reply = (value: string, timestamp: number, extra: Partial<AssistantMessage> = {}): AssistantMessage => ({
		...paused,
		content: [text(value)],
		timestamp,
		...extra,
	});

	it("repairs an early tool completion without remounting earlier answers, tools, or grouped reads on Tern", async () => {
		const finished = (id: string, name: string, value: string): ToolResultMessage => ({
			role: "toolResult",
			toolCallId: id,
			toolName: name,
			content: [text(value)],
			isError: false,
			timestamp: 5,
		});
		const messages = [
			user("MAIN_PREFIX", 1),
			reply("BASE_ANSWER", 2),
			toolCallMessage("past-call", "grep", { pattern: "stable-pattern" }),
			finished("past-call", "grep", "OLD_RESULT"),
			toolCallMessage("past-read", "read", { path: "unchanged.ts" }),
			finished("past-read", "read", "unchanged file"),
		];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main, makeSession([user("WORKER_PROMPT", 2)], false));
		await using ui = await nativeShell(ctx.shell, { features: ["inline"] });
		await ctx.renderInitialMessages();
		const stable = ctx.shell.transcript.blocks();
		const inline = ui.surface().id;
		await main.emit(toolEnd("too-early", [text("NEW_RESULT")]));
		await focus.focusAgent("Worker");
		expect(ui.surface().mode).toBe("screen");
		messages.push(
			toolCallMessage("too-early", "grep", { pattern: "new-pattern" }),
			finished("too-early", "grep", "NEW_RESULT"),
		);
		await focus.unfocus();

		expect(ui.surface().id).toBe(inline);
		const restored = ctx.shell.transcript.blocks();
		for (const [i, old] of stable.entries()) expect(restored[i]).toBe(old);
		expect(count(ctx, "NEW_RESULT")).toBe(1);
		expect(rendered(ctx)).not.toContain("WORKER_PROMPT");
	});

	it("reconciles an unpersisted optimistic prompt and pending retry without dropping the surrounding history", async () => {
		const messages = [user("KEPT_PROMPT", 1), reply("KEPT_REPLY", 2)];
		const main = makeSession(messages, true);
		const { ctx, focus, helpers } = createFixture(main);
		await ctx.renderInitialMessages();
		const stable = ctx.shell.transcript.blocks();
		const [optimistic] = ctx.addMessageToChat(user("OPTIMISTIC_ONLY", 3));
		ctx.parkView = () => helpers.parkView({ optimistic: true });
		await focus.focusAgent("Worker");
		messages.push(user("CANONICAL_PROMPT", 3));
		await focus.unfocus();
		expect(optimistic!.node.disposed).toBe(true);
		expect(rendered(ctx)).not.toContain("OPTIMISTIC_ONLY");
		expect(count(ctx, "CANONICAL_PROMPT")).toBe(1);
		for (const [i, block] of stable.entries()) expect(ctx.shell.transcript.blocks()[i]).toBe(block);

		ctx.parkView = helpers.parkView.bind(helpers);
		await main.emit({ type: "auto_retry_start", attempt: 1, maxAttempts: 2, delayMs: 1, errorMessage: "temporary" });
		await focus.focusAgent("Worker");
		messages.push(reply("RETRIED_ANSWER", 4));
		await focus.unfocus();
		expect(count(ctx, "RETRIED_ANSWER")).toBe(1);
		expect(ctx.shell.transcript.blocks()[0]).toBe(stable[0]);
	});

	it("leaves completed history intact when switching during a half-applied main event", async () => {
		const messages = [user("DURABLE", 1), reply("DURABLE_ANSWER", 2)];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		const stable = ctx.shell.transcript.blocks();
		const gate = Promise.withResolvers<void>();
		const entered = Promise.withResolvers<void>();
		const handling = ctx.eventController.runSerialized(async () => {
			entered.resolve();
			await gate.promise;
		});
		await entered.promise;
		const workerRender = Promise.withResolvers<void>();
		const park = ctx.parkView.bind(ctx);
		ctx.parkView = () => {
			park();
			workerRender.resolve();
		};
		const focusing = focus.focusAgent("Worker");
		await workerRender.promise;
		gate.resolve();
		await Promise.all([handling, focusing]);
		messages.push(reply("AFTER_DISPATCH", 3));
		await focus.unfocus();
		expect(count(ctx, "AFTER_DISPATCH")).toBe(1);
		for (const [i, block] of stable.entries()) expect(ctx.shell.transcript.blocks()[i]).toBe(block);
	});

	it("repairs a read group shared by a committed read and a discarded streaming preview", async () => {
		const messages = [user("ORIGINAL", 1)];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main, makeSession([], false), { smoothStreaming: false });
		await ctx.renderInitialMessages();
		const mounted = ctx.shell.transcript.blocks()[0];
		const read = (id: string, path: string): ToolCall => ({
			type: "toolCall",
			id,
			name: "read",
			arguments: { path },
		});
		const old = read("durable-read", "durable-path.ts");
		const persisted = reply("", 2, { stopReason: "toolUse", content: [old] });
		const completed: ToolResultMessage = {
			role: "toolResult",
			toolCallId: old.id,
			toolName: "read",
			content: [text("read content")],
			isError: false,
			timestamp: 3,
		};
		await main.emit({ type: "message_start", message: persisted });
		await main.emit(textDelta(persisted, ""));
		const group = ctx.pendingTools.get(old.id)!.block;
		await main.emit({ type: "message_end", message: persisted });
		await main.emit({
			type: "tool_execution_end",
			toolCallId: old.id,
			toolName: "read",
			result: { content: completed.content, details: {} },
			isError: false,
		});
		messages.push(persisted, completed);
		await main.emit({ type: "message_end", message: completed });

		const partial = reply("", 4, { content: [read("partial-read", "obsolete-path.ts")] });
		main.setLiveAssistant(partial, []);
		await main.emit({ type: "message_start", message: partial });
		await main.emit(textDelta(partial, ""));
		expect(ctx.pendingTools.get("partial-read")?.block).toBe(group);
		await focus.focusAgent("Worker");
		const final = reply("CORRECTED_REPLY", 4);
		main.setLiveAssistant(null, []);
		messages.push(final);
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(mounted);
		expect(count(ctx, "durable-path.ts")).toBe(1);
		expect(rendered(ctx)).not.toContain("obsolete-path.ts");
		expect(count(ctx, "CORRECTED_REPLY")).toBe(1);
	});

	it("keeps earlier rows while a rewind replaces a retracted transient call with the rerun", async () => {
		const messages = [user("KEPT_BEFORE_REWIND", 1), reply("KEPT_ANSWER", 2)];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main, makeSession([], false), { smoothStreaming: false });
		await ctx.renderInitialMessages();
		const stable = ctx.shell.transcript.blocks();
		Object.defineProperty(main.session, "isTtsrAbortPending", { configurable: true, value: true });
		const abandoned = reply("STALE_ATTEMPT", 3, {
			content: [grep("same-id", "discarded-pattern")],
			stopReason: "aborted",
		});
		await main.emit({ type: "message_start", message: reply("", 3) });
		await main.emit(textDelta(abandoned, ""));
		await main.emit({ type: "message_end", message: abandoned });
		await focus.focusAgent("Worker");
		Object.defineProperty(main.session, "isTtsrAbortPending", { configurable: true, value: false });
		messages.push(reply("", 4, { content: [grep("same-id", "rerun-pattern")], stopReason: "toolUse" }), {
			role: "toolResult",
			toolCallId: "same-id",
			toolName: "grep",
			content: [text("RERUN_RESULT")],
			isError: false,
			timestamp: 5,
		});
		await focus.unfocus();
		for (const [i, block] of stable.entries()) expect(ctx.shell.transcript.blocks()[i]).toBe(block);
		expect(rendered(ctx)).not.toContain("discarded-pattern");
		expect(count(ctx, "rerun-pattern")).toBe(1);
		expect(count(ctx, "RERUN_RESULT")).toBe(1);
	});

	it("preserves earlier rows when a background job finishes before its call returns", async () => {
		const messages = [user("BEFORE_JOB", 1), backgroundTaskCall];
		const main = makeSession(messages, true, ["job-bg"]);
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		const prefix = ctx.shell.transcript.blocks()[0];
		await main.emitToolUpdate(backgroundProgressUpdate("early-terminal-frame", "completed"));
		await focus.focusAgent("Worker");
		messages.push(backgroundTaskRunningResult);
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(prefix);
		expect(count(ctx, "early-terminal-frame")).toBe(1);
		expect(ctx.pendingTools.has("task-bg")).toBe(false);
	});

	it("adopts a running tool's replies without appending them twice when its result and cumulative frame both arrive", async () => {
		const call = toolCallMessage("replying", "grep", { pattern: "match" });
		const messages = [user("BEFORE_REPLIES", 1), call];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main);
		await ctx.renderInitialMessages();
		const prefix = ctx.shell.transcript.blocks()[0];
		const details = { replies: ["TOOL_REPLY_1", "TOOL_REPLY_1", "TOOL_REPLY_2"] };
		await main.emitToolUpdate({
			type: "tool_execution_update",
			toolCallId: "replying",
			toolName: "grep",
			args: { pattern: "match" },
			partialResult: { content: [text("working")], details },
		});
		await focus.focusAgent("Worker");
		messages.push({
			role: "toolResult",
			toolCallId: "replying",
			toolName: "grep",
			content: [text("found")],
			isError: false,
			timestamp: 3,
			details,
		});
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(prefix);
		expect(count(ctx, "TOOL_REPLY_1")).toBe(2);
		expect(count(ctx, "TOOL_REPLY_2")).toBe(1);
	});

	it("keeps main's native history when a partial reply finishes off-screen and a newer reply is still live", async () => {
		const messages = [user("ORIGINAL_PROMPT", 1)];
		const main = makeSession(messages, true);
		const { ctx, focus } = createFixture(main, makeSession([user("WORKER_PROMPT", 2)], false), {
			smoothStreaming: false,
		});
		await using ui = await nativeShell(ctx.shell, { features: ["inline"] });
		await ctx.renderInitialMessages();
		const first = ctx.shell.transcript.blocks()[0];
		const inline = ui.surface().id;
		const partial = reply("UNCOMMITTED_TEXT", 3);
		main.setLiveAssistant(partial, []);
		await main.emit({ type: "message_start", message: partial });
		await main.emit(textDelta(partial, "UNCOMMITTED_TEXT"));

		await focus.focusAgent("Worker");
		expect(ui.surface().mode).toBe("screen");
		messages.push(reply("COMMITTED_IN_BACKGROUND", 3));
		main.setLiveAssistant(reply("NEW_LIVE_REPLY", 4), []);
		await focus.unfocus();

		expect(ui.surface().id).toBe(inline);
		expect(ctx.shell.transcript.blocks()[0]).toBe(first);
		const visible = JSON.stringify(ui.surface().main.map(node => ui.tree(node.id)));
		expect(visible).toContain("ORIGINAL_PROMPT");
		expect(visible).toContain("COMMITTED_IN_BACKGROUND");
		expect(visible).toContain("NEW_LIVE_REPLY");
		expect(visible).not.toContain("UNCOMMITTED_TEXT");
		expect(count(ctx, "COMMITTED_IN_BACKGROUND")).toBe(1);
	});

	it("joins a deferred read's off-screen result to its original path and keeps the open turn's usage", async () => {
		const call = reply("", 2, {
			stopReason: "toolUse",
			content: [{ type: "toolCall", id: "cross-focus", name: "read", arguments: { path: "parked-source.ts" } }],
		});
		const messages = [user("READ_PROMPT", 1), call];
		const { ctx, focus } = createFixture(makeSession(messages, true));
		await ctx.renderInitialMessages();
		const mounted = ctx.shell.transcript.blocks()[0];
		await focus.focusAgent("Worker");
		const last = reply("READ_FINISHED", 4);
		messages.push(
			{
				role: "toolResult",
				toolCallId: "cross-focus",
				toolName: "read",
				content: [text("file body")],
				isError: false,
				timestamp: 3,
			},
			last,
		);
		await focus.unfocus();
		expect(ctx.shell.transcript.blocks()[0]).toBe(mounted);
		expect(rendered(ctx)).toContain("parked-source.ts");
		const block = ctx.transcriptBlocks.get(last)!;
		const entry = ctx.transcriptEntry(block);
		if (entry?.kind !== "assistant") throw new Error("Missing final assistant view");
		expect(entry.view.turnUsage.peek()).toMatchObject({ input: 2, output: 2 });
	});

	it.each(["buffered", "live"] as const)(
		"shows a parked grouped read whose %s completion has no new assistant call",
		async delivery => {
			const call = toolCallMessage("deferred-read", "read", { path: "deferred-result.ts" });
			const main = makeSession([user("READ_PROMPT", 1), call], true);
			const { ctx, focus } = createFixture(main);
			await ctx.renderInitialMessages();
			await focus.focusAgent("Worker");
			const result: ToolResultMessage = {
				role: "toolResult",
				toolCallId: "deferred-read",
				toolName: "read",
				content: [text("read body")],
				isError: false,
				timestamp: 3,
			};
			if (delivery === "buffered") main.setLiveAssistant(null, [result]);
			await focus.unfocus();
			if (delivery === "live") {
				await main.emit({
					type: "tool_execution_end",
					toolCallId: result.toolCallId,
					toolName: "read",
					result: { content: result.content, details: {} },
					isError: false,
				});
			}
			expect(count(ctx, "deferred-result.ts")).toBe(1);
		},
	);

	it("catches up a second append during link resolution without replaying either the mounted prefix or the first append twice", async () => {
		const messages = [user("PARKED_PREFIX", 1)];
		const { ctx, focus } = createFixture(makeSession(messages, false));
		await ctx.renderInitialMessages();
		const mounted = ctx.shell.transcript.blocks()[0];
		await focus.focusAgent("Worker");
		const links = holdLinks(ctx, hrefs => hrefs.includes("one.md"));
		messages.push(reply("FIRST_APPEND [one](one.md)", 2));
		const returning = focus.unfocus();
		await links.started;
		messages.push(user("SECOND_APPEND", 3));
		links.release();
		await returning;
		expect(ctx.shell.transcript.blocks()[0]).toBe(mounted);
		expect(count(ctx, "FIRST_APPEND")).toBe(1);
		expect(count(ctx, "SECOND_APPEND")).toBe(1);
	});

	async function roundTrip(main: SessionStub) {
		const fixture = createFixture(main);
		await fixture.focus.focusAgent("Worker");
		await fixture.focus.unfocus();
		return fixture;
	}

	it("keeps post-tool text streaming when a live update races with focus restoration", async () => {
		const settledResult: ToolResultMessage = {
			...result,
			toolCallId: "settled-grep",
			content: [text("SETTLED_DURING_SWITCH")],
=======
		content: [{ type: "text", text: "COMPLETED_MATCH" }],
		isError: false,
		timestamp: 2,
	};

	it("keeps post-tool text streaming when a live update races with focus restoration", async () => {
		const settledResult: ToolResultMessage = {
			role: "toolResult",
			toolCallId: "settled-grep",
			toolName: "grep",
			content: [{ type: "text", text: "SETTLED_DURING_SWITCH" }],
			isError: false,
			timestamp: 2,
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		};
		const liveMessage: AssistantMessage = {
			...paused,
			content: [
				{ type: "thinking", thinking: "PAUSED_REASONING" },
<<<<<<< HEAD
				grep("settled-grep", "settled"),
				grep("paused-grep", "sample"),
				text("LAST_VISIBLE_TEXT"),
=======
				{ type: "toolCall", id: "settled-grep", name: "grep", arguments: { pattern: "settled" } },
				{ type: "toolCall", id: "paused-grep", name: "grep", arguments: { pattern: "sample" } },
				{ type: "text", text: "LAST_VISIBLE_TEXT" },
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			],
		};
		const main = makeSession([], true);
		main.setLiveAssistant(liveMessage, []);
		const { ctx, focus } = createFixture(main);
<<<<<<< HEAD
		await focus.focusAgent("Worker");
		// Emitted mid-rebuild; delivery is queued behind it, so it is awaited only afterwards.
		// `settled-grep` both starts and finishes before the switch ends (its buffered result is
		// consumed by `restoreAssistant` ahead of its queued `tool_execution_start`).
		let racing: Promise<unknown> = Promise.resolve();
		afterRebuild(ctx, () => {
			main.setLiveAssistant(liveMessage, [settledResult]);
			racing = Promise.all(
				[
					textDelta(liveMessage, "LAST_VISIBLE_TEXT", 3),
					toolStart("settled-grep", "settled"),
					toolEnd("settled-grep", settledResult.content),
					toolStart("paused-grep", "sample"),
				].map(event => main.emit(event)),
			);
		});
		await focus.unfocus();
		await racing;

		const continued: AssistantMessage = {
			...liveMessage,
			content: [...liveMessage.content.slice(0, 3), text("LAST_VISIBLE_TEXT AFTER_FOCUS")],
		};
		await main.emit(textDelta(continued, " AFTER_FOCUS", 3));
		expect(rendered(ctx)).toContain("AFTER_FOCUS");
		expect(count(ctx, "SETTLED_DURING_SWITCH")).toBe(1);
		expect(ctx.pendingTools.has("settled-grep")).toBe(false);
		expect(ctx.pendingTools.has("paused-grep")).toBe(true);

		await main.emit(toolEnd("paused-grep", result.content));
		await main.emit({ type: "message_end", message: continued });
		const final = rendered(ctx);
		for (const needle of ["AFTER_FOCUS", "SETTLED_DURING_SWITCH", "COMPLETED_MATCH"])
			expect(count(ctx, needle)).toBe(1);
		const order = [
			"PAUSED_REASONING",
			"SETTLED_DURING_SWITCH",
			"COMPLETED_MATCH",
			"LAST_VISIBLE_TEXT AFTER_FOCUS",
		].map(needle => final.indexOf(needle));
		expect(order[0]).toBeGreaterThanOrEqual(0);
		expect(order).toEqual([...order].sort((a, b) => a - b));
		expect(ctx.pendingTools.size).toBe(0);
=======
		try {
			await focus.focusAgent("Worker");
			const renderInitialMessages = ctx.renderInitialMessages.bind(ctx);
			// Emitted mid-rebuild; delivery is queued behind it, so it is awaited only afterwards.
			// `settled-grep` both starts and finishes before the switch ends (its buffered result is
			// consumed by `restoreAssistant` ahead of its queued `tool_execution_start`).
			let racing: Promise<unknown> = Promise.resolve();
			ctx.renderInitialMessages = async options => {
				await renderInitialMessages(options);
				main.setLiveAssistant(liveMessage, [settledResult]);
				racing = Promise.all([
					main.emit({
						type: "message_update",
						message: liveMessage,
						assistantMessageEvent: {
							type: "text_delta",
							contentIndex: 3,
							delta: "LAST_VISIBLE_TEXT",
							partial: liveMessage,
						},
					}),
					main.emit({
						type: "tool_execution_start",
						toolCallId: "settled-grep",
						toolName: "grep",
						args: { pattern: "settled" },
						intent: undefined,
					}),
					main.emit({
						type: "tool_execution_end",
						toolCallId: "settled-grep",
						toolName: "grep",
						result: { content: settledResult.content, details: {} },
						isError: false,
					}),
					main.emit({
						type: "tool_execution_start",
						toolCallId: "paused-grep",
						toolName: "grep",
						args: { pattern: "sample" },
						intent: undefined,
					}),
				]);
			};
			await focus.unfocus();
			await racing;

			const continued: AssistantMessage = {
				...liveMessage,
				content: [...liveMessage.content.slice(0, 3), { type: "text", text: "LAST_VISIBLE_TEXT AFTER_FOCUS" }],
			};
			await main.emit({
				type: "message_update",
				message: continued,
				assistantMessageEvent: { type: "text_delta", contentIndex: 3, delta: " AFTER_FOCUS", partial: continued },
			});
			const rendered = () => renderTranscript(ctx).join("\n");
			expect(rendered()).toContain("AFTER_FOCUS");
			expect(rendered().match(/SETTLED_DURING_SWITCH/g)).toHaveLength(1);
			expect(ctx.pendingTools.has("settled-grep")).toBe(false);
			expect(ctx.pendingTools.has("paused-grep")).toBe(true);

			await main.emit({
				type: "tool_execution_end",
				toolCallId: "paused-grep",
				toolName: "grep",
				result: { content: result.content, details: {} },
				isError: false,
			});
			await main.emit({ type: "message_end", message: continued });
			const final = rendered();
			expect(final.match(/AFTER_FOCUS/g)).toHaveLength(1);
			expect(final.match(/SETTLED_DURING_SWITCH/g)).toHaveLength(1);
			expect(final.match(/COMPLETED_MATCH/g)).toHaveLength(1);
			expect(final.indexOf("PAUSED_REASONING")).toBeGreaterThanOrEqual(0);
			expect(final.indexOf("PAUSED_REASONING")).toBeLessThan(final.indexOf("SETTLED_DURING_SWITCH"));
			expect(final.indexOf("SETTLED_DURING_SWITCH")).toBeLessThan(final.indexOf("COMPLETED_MATCH"));
			expect(final.indexOf("COMPLETED_MATCH")).toBeLessThan(final.indexOf("LAST_VISIBLE_TEXT AFTER_FOCUS"));
			expect(ctx.pendingTools.size).toBe(0);
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});

	it("restores the paused assistant and completed card before any later event", async () => {
		const main = makeSession([], true);
		main.setLiveAssistant(paused, [result]);
<<<<<<< HEAD
		const { ctx } = await roundTrip(main);
		expect(rendered(ctx)).toContain("PAUSED_REASONING");
		expect(rendered(ctx)).toContain("COMPLETED_MATCH");
		expect(ctx.pendingTools.size).toBe(0);
		await main.emit({ type: "message_end", message: paused });
		expect(count(ctx, "LAST_VISIBLE_TEXT")).toBe(1);
		expect(count(ctx, "COMPLETED_MATCH")).toBe(1);
=======
		const { ctx, focus } = createFixture(main);
		await focus.focusAgent("Worker");
		await focus.unfocus();
		const rendered = () => renderTranscript(ctx).join("\n");
		expect(rendered()).toContain("PAUSED_REASONING");
		expect(rendered()).toContain("COMPLETED_MATCH");
		expect(ctx.pendingTools.size).toBe(0);
		await main.emit({ type: "message_end", message: paused });
		expect(rendered().match(/LAST_VISIBLE_TEXT/g)).toHaveLength(1);
		expect(rendered().match(/COMPLETED_MATCH/g)).toHaveLength(1);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});

	it("materializes an orphaned terminal message without needing a message_update", async () => {
		const main = makeSession([], true);
		main.setLiveAssistant(null, [result]);
<<<<<<< HEAD
		const { ctx } = await roundTrip(main);
		await main.emit({ type: "message_end", message: paused });
		expect(rendered(ctx)).toContain("LAST_VISIBLE_TEXT");
		expect(rendered(ctx)).toContain("COMPLETED_MATCH");
=======
		const { ctx, focus } = createFixture(main);
		await focus.focusAgent("Worker");
		await focus.unfocus();
		await main.emit({ type: "message_end", message: paused });
		const rendered = renderTranscript(ctx).join("\n");
		expect(rendered).toContain("LAST_VISIBLE_TEXT");
		expect(rendered).toContain("COMPLETED_MATCH");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(ctx.pendingTools.size).toBe(0);
	});

	it("settles replay-created tool cards from buffered results", async () => {
		const main = makeSession([paused], true);
		main.setLiveAssistant(null, [result]);
<<<<<<< HEAD
		const { ctx } = await roundTrip(main);
		expect(rendered(ctx)).toContain("COMPLETED_MATCH");
=======
		const { ctx, focus } = createFixture(main);
		await focus.focusAgent("Worker");
		await focus.unfocus();
		expect(renderTranscript(ctx).join("\n")).toContain("COMPLETED_MATCH");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		expect(ctx.pendingTools.size).toBe(0);
	});

	it("serializes focused assistant-end link resolution ahead of the next turn and drops queued events on detach", async () => {
<<<<<<< HEAD
		const mainLive = reply("MAIN_ACTIVE_STREAM", 10);
		const main = makeSession([], true);
		main.setLiveAssistant(mainLive, []);
		const worker = makeSession([], true);
		const { ctx, focus } = createFixture(main, worker, { smoothStreaming: false });
		const firstAssistant: AssistantMessage = {
			...paused,
			content: [text("FIRST_LINK_TEXT [guide](guide.md)"), grep("paused-grep", "sample")],
			stopReason: "toolUse",
		};
		const secondAssistant = reply("SECOND_LIVE_TEXT [next](next.md)", 3);
		const continuedSecond = reply("SECOND_LIVE_TEXT [next](next.md) CONTINUED", 3);
		const thirdAssistant = reply("STALE_THIRD_WORKER_TEXT", 4);
		let links = holdLinks(ctx);
		await focus.focusAgent("Worker");

		const firstEnd = worker.emit({ type: "message_end", message: firstAssistant });
		await links.started;
		const queued = [
			toolStart("paused-grep", "sample"),
			toolEnd("paused-grep", result.content),
			{ type: "message_start", message: secondAssistant },
			textDelta(secondAssistant, "SECOND_LIVE_TEXT [next](next.md)"),
		].map(event => worker.emit(event as AgentSessionEvent));
		links.release(new Map([["guide.md", "file:///tmp/guide.md"]]));
		await Promise.all([firstEnd, ...queued]);

		for (const needle of ["FIRST_LINK_TEXT", "COMPLETED_MATCH", "SECOND_LIVE_TEXT"]) {
			expect(rendered(ctx)).toContain(needle);
		}
		expect(ctx.streamingMessage).toBe(secondAssistant);

		await worker.emit(textDelta(continuedSecond, " CONTINUED"));
		expect(count(ctx, "SECOND_LIVE_TEXT")).toBe(1);
		expect(rendered(ctx)).toContain("CONTINUED");
		expect(ctx.streamingMessage).toBe(continuedSecond);

		links = holdLinks(ctx);
		const secondEnd = worker.emit({ type: "message_end", message: continuedSecond });
		await links.started;
		const stale = [
			worker.emit({ type: "message_start", message: thirdAssistant }),
			worker.emit(textDelta(thirdAssistant, "STALE_THIRD_WORKER_TEXT")),
		];
		const returning = focus.unfocus();
		links.release();
		await Promise.all([returning, secondEnd, ...stale]);

		expect(rendered(ctx)).toContain("MAIN_ACTIVE_STREAM");
		expect(rendered(ctx)).not.toContain("SECOND_LIVE_TEXT");
		expect(rendered(ctx)).not.toContain("STALE_THIRD_WORKER_TEXT");
		expect(ctx.streamingMessage).toBe(mainLive);
=======
		const mainLive: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "MAIN_ACTIVE_STREAM" }],
			timestamp: 10,
		};
		const main = makeSession([], true);
		main.setLiveAssistant(mainLive, []);
		const worker = makeSession([], true);
		const { ctx, focus } = createFixture(main, worker);
		ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
		const firstAssistant: AssistantMessage = {
			...paused,
			content: [
				{ type: "text", text: "FIRST_LINK_TEXT [guide](guide.md)" },
				{ type: "toolCall", id: "paused-grep", name: "grep", arguments: { pattern: "sample" } },
			],
			stopReason: "toolUse",
			timestamp: 1,
		};
		const secondAssistant: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "SECOND_LIVE_TEXT [next](next.md)" }],
			timestamp: 3,
		};
		const continuedSecond: AssistantMessage = {
			...secondAssistant,
			content: [{ type: "text", text: "SECOND_LIVE_TEXT [next](next.md) CONTINUED" }],
		};
		const thirdAssistant: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "STALE_THIRD_WORKER_TEXT" }],
			timestamp: 4,
		};
		let linkStarted = Promise.withResolvers<void>();
		let linkGate = Promise.withResolvers<ReadonlyMap<string, string>>();
		ctx.resolveAssistantMessageLinkHrefs = async () => {
			linkStarted.resolve();
			return linkGate.promise;
		};
		try {
			await focus.focusAgent("Worker");

			const firstEnd = worker.emit({ type: "message_end", message: firstAssistant });
			await linkStarted.promise;

			const toolStart = worker.emit({
				type: "tool_execution_start",
				toolCallId: "paused-grep",
				toolName: "grep",
				args: { pattern: "sample" },
				intent: undefined,
			});
			const toolEnd = worker.emit({
				type: "tool_execution_end",
				toolCallId: "paused-grep",
				toolName: "grep",
				result: { content: result.content, details: {} },
				isError: false,
			});
			const secondStart = worker.emit({ type: "message_start", message: secondAssistant });
			const secondUpdate = worker.emit({
				type: "message_update",
				message: secondAssistant,
				assistantMessageEvent: {
					type: "text_delta",
					contentIndex: 0,
					delta: "SECOND_LIVE_TEXT [next](next.md)",
					partial: secondAssistant,
				},
			});

			linkGate.resolve(new Map([["guide.md", "file:///tmp/guide.md"]]));
			await Promise.all([firstEnd, toolStart, toolEnd, secondStart, secondUpdate]);

			const rendered = () => renderTranscript(ctx).join("\n");
			expect(rendered()).toContain("FIRST_LINK_TEXT");
			expect(rendered()).toContain("COMPLETED_MATCH");
			expect(rendered()).toContain("SECOND_LIVE_TEXT");
			expect(ctx.streamingMessage).toBe(secondAssistant);

			await worker.emit({
				type: "message_update",
				message: continuedSecond,
				assistantMessageEvent: {
					type: "text_delta",
					contentIndex: 0,
					delta: " CONTINUED",
					partial: continuedSecond,
				},
			});
			expect(rendered().match(/SECOND_LIVE_TEXT/g)).toHaveLength(1);
			expect(rendered()).toContain("CONTINUED");
			expect(ctx.streamingMessage).toBe(continuedSecond);

			linkStarted = Promise.withResolvers<void>();
			linkGate = Promise.withResolvers<ReadonlyMap<string, string>>();
			const secondEnd = worker.emit({ type: "message_end", message: continuedSecond });
			await linkStarted.promise;
			const thirdStart = worker.emit({ type: "message_start", message: thirdAssistant });
			const thirdUpdate = worker.emit({
				type: "message_update",
				message: thirdAssistant,
				assistantMessageEvent: {
					type: "text_delta",
					contentIndex: 0,
					delta: "STALE_THIRD_WORKER_TEXT",
					partial: thirdAssistant,
				},
			});

			const returning = focus.unfocus();
			linkGate.resolve(new Map());
			await Promise.all([returning, secondEnd, thirdStart, thirdUpdate]);

			expect(rendered()).toContain("MAIN_ACTIVE_STREAM");
			expect(rendered()).not.toContain("SECOND_LIVE_TEXT");
			expect(rendered()).not.toContain("STALE_THIRD_WORKER_TEXT");
			expect(ctx.streamingMessage).toBe(mainLive);
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
	});

	it("does not duplicate a message that arrives during attachment behind a slow link check", async () => {
		const arrivalMessage = {
			role: "user",
			content: [{ type: "text", text: "ARRIVAL_DURING_ATTACH" }],
			timestamp: 5,
		} as unknown as AgentMessage;
		const main = makeSession([arrivalMessage], false);
		const worker = makeSession([], true);
		const { ctx, focus } = createFixture(main, worker);
		ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
		const workerAssistant: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "WORKER_LINK [x](x.md)" }],
			stopReason: "stop",
			timestamp: 1,
		};
		const linkStarted = Promise.withResolvers<void>();
		const linkGate = Promise.withResolvers<ReadonlyMap<string, string>>();
		ctx.resolveAssistantMessageLinkHrefs = async () => {
			linkStarted.resolve();
			return linkGate.promise;
		};
		try {
			await focus.focusAgent("Worker");
			await worker.emit({ type: "message_start", message: workerAssistant });
			const stuckEnd = worker.emit({ type: "message_end", message: workerAssistant });
			await linkStarted.promise;

			const renderInitialMessages = ctx.renderInitialMessages.bind(ctx);
			const mainRenderDone = Promise.withResolvers<void>();
			ctx.renderInitialMessages = async options => {
				await renderInitialMessages(options);
				mainRenderDone.resolve();
			};

			const returning = focus.unfocus();
			const arrival = main.emit({ type: "message_start", message: arrivalMessage });
			// Let attachment run as far as it can while the link check is held: the
			// uncoordinated path completes the rebuild (painting the arrival from the
			// snapshot) while its event is still queued; the coordinated path waits.
			await Promise.race([
				mainRenderDone.promise,
				(async () => {
					for (let i = 0; i < 50; i++) await Promise.resolve();
				})(),
			]);
			linkGate.resolve(new Map());
			await Promise.all([returning, arrival, stuckEnd]);

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered.match(/ARRIVAL_DURING_ATTACH/g)).toHaveLength(1);
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});

	/** Focus `Worker`, then hold its finished reply's link check so the switch back to `main` queues behind it. */
	async function focusBehindHeldLinkCheck(main: SessionStub) {
		const worker = makeSession([], true);
<<<<<<< HEAD
		const fixture = createFixture(main, worker, { smoothStreaming: false });
		const links = holdLinks(fixture.ctx);
		const workerAssistant = reply("WORKER_LINK [x](x.md)", 1);
		await fixture.focus.focusAgent("Worker");
		await worker.emit({ type: "message_start", message: workerAssistant });
		const stuckEnd = worker.emit({ type: "message_end", message: workerAssistant });
		await links.started;
		return { ...fixture, stuckEnd, release: () => links.release() };
	}

	it("does not duplicate a message that arrives during attachment behind a slow link check", async () => {
		const arrivalMessage = user("ARRIVAL_DURING_ATTACH", 5);
		const main = makeSession([arrivalMessage], false);
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
		const mainRenderDone = Promise.withResolvers<void>();
		afterRebuild(ctx, () => mainRenderDone.resolve());

		const returning = focus.unfocus();
		const arrival = main.emit({ type: "message_start", message: arrivalMessage });
		// Let attachment run as far as it can while the link check is held: the uncoordinated path
		// completes the rebuild (painting the arrival from the snapshot) while its event is still queued.
		await Promise.race([mainRenderDone.promise, flushMicrotasks(50)]);
		release();
		await Promise.all([returning, arrival, stuckEnd]);
		expect(count(ctx, "ARRIVAL_DURING_ATTACH")).toBe(1);
	});

	it("draws messages that arrive after the switch queued its rebuild once, replayed or not", async () => {
		const arrivedReply = reply("ARRIVED_REPLY [a](a.md)", 4);
		const replayed = user("REPLAYED_ARRIVAL", 5);
		const liveOnly = user("LIVE_ONLY_ARRIVAL", 6);
		const mainMessages: AgentMessage[] = [reply("EARLIER_REPLY [b](b.md)", 2)];
		const main = makeSession(mainMessages, false);
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
		// The arrived reply's own link check (it alone asks for just `a.md`) finishes only after the
		// rebuild commits, so whatever is queued behind that check is delivered after the commit.
		const committed = Promise.withResolvers<void>();
		afterRebuild(ctx, () => committed.resolve());
=======
		const fixture = createFixture(main, worker);
		fixture.ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
		const workerAssistant: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "WORKER_LINK [x](x.md)" }],
			timestamp: 1,
		};
		const linkStarted = Promise.withResolvers<void>();
		const linkGate = Promise.withResolvers<ReadonlyMap<string, string>>();
		fixture.ctx.resolveAssistantMessageLinkHrefs = async () => {
			linkStarted.resolve();
			return linkGate.promise;
		};
		await fixture.focus.focusAgent("Worker");
		await worker.emit({ type: "message_start", message: workerAssistant });
		const stuckEnd = worker.emit({ type: "message_end", message: workerAssistant });
		await linkStarted.promise;
		const dispose = () => {
			fixture.focus.dispose();
			fixture.ctx.unsubscribe?.();
			fixture.ctx.eventController.dispose();
			for (const component of fixture.ctx.pendingTools.values()) component.seal();
		};
		return { ...fixture, stuckEnd, release: () => linkGate.resolve(new Map()), dispose };
	}

	it("draws messages that arrive after the switch queued its rebuild once, replayed or not", async () => {
		const earlier: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "EARLIER_REPLY [b](b.md)" }],
			timestamp: 2,
		};
		const arrivedReply: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "ARRIVED_REPLY [a](a.md)" }],
			timestamp: 4,
		};
		const replayed = {
			role: "user",
			content: [{ type: "text", text: "REPLAYED_ARRIVAL" }],
			timestamp: 5,
		} as unknown as AgentMessage;
		const liveOnly = {
			role: "user",
			content: [{ type: "text", text: "LIVE_ONLY_ARRIVAL" }],
			timestamp: 6,
		} as unknown as AgentMessage;
		const mainMessages: AgentMessage[] = [earlier];
		const main = makeSession(mainMessages, false);
		const { ctx, focus, stuckEnd, release, dispose } = await focusBehindHeldLinkCheck(main);
		// The arrived reply's own link check (it alone asks for just `a.md`; the rebuild resolves every
		// replayed link at once) finishes only after the rebuild commits, so whatever is queued behind
		// that check is delivered after the commit.
		const committed = Promise.withResolvers<void>();
		const renderInitialMessages = ctx.renderInitialMessages.bind(ctx);
		ctx.renderInitialMessages = async options => {
			await renderInitialMessages(options);
			committed.resolve();
		};
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		ctx.resolveAssistantMessageLinkHrefs = async hrefs => {
			if (hrefs.length === 1 && hrefs[0] === "a.md") await committed.promise;
			return new Map();
		};
<<<<<<< HEAD

		const returning = focus.unfocus();
		await flushMicrotasks();
		// The reply and one prompt are persisted before the rebuild reads the transcript; one never is.
		mainMessages.push(arrivedReply, replayed);
		const arrivals = [arrivedReply, replayed, liveOnly].flatMap(message => startEnd(main, message));
		release();
		await Promise.all([returning, stuckEnd, ...arrivals]);
		for (const needle of ["ARRIVED_REPLY", "REPLAYED_ARRIVAL", "LIVE_ONLY_ARRIVAL"])
			expect(count(ctx, needle)).toBe(1);
	});

	it("keeps a reply that starts during the switch attached to the rebuilt transcript", async () => {
		const started = reply("REPLY_DURING_SWITCH", 7);
		const continued = reply("REPLY_DURING_SWITCH AND_AFTER", 7);
		const main = makeSession([], true);
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
		const returning = focus.unfocus();
		main.setLiveAssistant(started, []);
		const events = [
			main.emit({ type: "message_start", message: started }),
			main.emit(textDelta(started, "REPLY_DURING_SWITCH")),
		];
		release();
		await Promise.all([returning, stuckEnd, ...events]);

		main.setLiveAssistant(continued, []);
		await main.emit(textDelta(continued, " AND_AFTER"));
		expect(rendered(ctx)).toContain("AND_AFTER");
		await main.emit({ type: "message_end", message: continued });
		expect(count(ctx, "REPLY_DURING_SWITCH")).toBe(1);
		expect(rendered(ctx)).toContain("AND_AFTER");
	});

	it("draws an extension message persisted during the switch once, though its rebuilt copy is a new object", async () => {
		const extNote = note("EXT_DURING_SWITCH", 8);
		const mainMessages: AgentMessage[] = [];
		const main = makeSession(mainMessages, false);
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
		const returning = focus.unfocus();
		await flushMicrotasks();
		// The session persists an idle display message before emitting it; the rebuild reads it back
		// from its entry as a new object.
		mainMessages.push({ ...extNote });
		const arrivals = startEnd(main, extNote);
		release();
		await Promise.all([returning, stuckEnd, ...arrivals]);
		expect(count(ctx, "EXT_DURING_SWITCH")).toBe(1);
	});

	it("draws a tool that finishes during the switch once, and still shows a retry after switching back", async () => {
		const call = reply("", 9, { content: [grep("switch-grep", "TOOL_DURING_SWITCH")], stopReason: "toolUse" });
		const finished: ToolResultMessage = {
			...result,
			toolCallId: "switch-grep",
			content: [text("SWITCH_MATCH")],
=======
		try {
			const returning = focus.unfocus();
			// Let the switch queue its own work behind the held link check before anything arrives.
			for (let i = 0; i < 20; i++) await Promise.resolve();
			// The reply and one prompt are persisted before the rebuild reads the transcript; one never is.
			mainMessages.push(arrivedReply, replayed);
			const arrivals = [arrivedReply, replayed, liveOnly].flatMap(message => [
				main.emit({ type: "message_start", message }),
				main.emit({ type: "message_end", message }),
			]);
			release();
			await Promise.all([returning, stuckEnd, ...arrivals]);

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered.match(/ARRIVED_REPLY/g)).toHaveLength(1);
			expect(rendered.match(/REPLAYED_ARRIVAL/g)).toHaveLength(1);
			expect(rendered.match(/LIVE_ONLY_ARRIVAL/g)).toHaveLength(1);
		} finally {
			dispose();
		}
	});

	it("keeps a reply that starts during the switch attached to the rebuilt transcript", async () => {
		const reply: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "REPLY_DURING_SWITCH" }],
			timestamp: 7,
		};
		const continued: AssistantMessage = {
			...reply,
			content: [{ type: "text", text: "REPLY_DURING_SWITCH AND_AFTER" }],
		};
		const main = makeSession([], true);
		const { ctx, focus, stuckEnd, release, dispose } = await focusBehindHeldLinkCheck(main);
		try {
			const returning = focus.unfocus();
			main.setLiveAssistant(reply, []);
			const started = [
				main.emit({ type: "message_start", message: reply }),
				main.emit({
					type: "message_update",
					message: reply,
					assistantMessageEvent: {
						type: "text_delta",
						contentIndex: 0,
						delta: "REPLY_DURING_SWITCH",
						partial: reply,
					},
				}),
			];
			release();
			await Promise.all([returning, stuckEnd, ...started]);

			main.setLiveAssistant(continued, []);
			await main.emit({
				type: "message_update",
				message: continued,
				assistantMessageEvent: { type: "text_delta", contentIndex: 0, delta: " AND_AFTER", partial: continued },
			});
			const rendered = () => renderTranscript(ctx).join("\n");
			expect(rendered()).toContain("AND_AFTER");
			await main.emit({ type: "message_end", message: continued });
			expect(rendered().match(/REPLY_DURING_SWITCH/g)).toHaveLength(1);
			expect(rendered()).toContain("AND_AFTER");
		} finally {
			dispose();
		}
	});

	it("draws an extension message persisted during the switch once, though its rebuilt copy is a new object", async () => {
		const note = {
			role: "custom",
			customType: "ext-note",
			content: "EXT_DURING_SWITCH",
			display: true,
			timestamp: 8,
		} as unknown as AgentMessage;
		const mainMessages: AgentMessage[] = [];
		const main = makeSession(mainMessages, false);
		const { ctx, focus, stuckEnd, release, dispose } = await focusBehindHeldLinkCheck(main);
		try {
			const returning = focus.unfocus();
			for (let i = 0; i < 20; i++) await Promise.resolve();
			// The session persists an idle display message before emitting it; the rebuild reads it back
			// from its entry as a new object.
			mainMessages.push({ ...note });
			const arrivals = [
				main.emit({ type: "message_start", message: note }),
				main.emit({ type: "message_end", message: note }),
			];
			release();
			await Promise.all([returning, stuckEnd, ...arrivals]);

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered.match(/EXT_DURING_SWITCH/g)).toHaveLength(1);
		} finally {
			dispose();
		}
	});

	it("draws a tool that finishes during the switch once, and still shows a retry after switching back", async () => {
		const call: AssistantMessage = {
			...paused,
			content: [{ type: "toolCall", id: "switch-grep", name: "grep", arguments: { pattern: "TOOL_DURING_SWITCH" } }],
			stopReason: "toolUse",
			timestamp: 9,
		};
		const finished: ToolResultMessage = {
			role: "toolResult",
			toolCallId: "switch-grep",
			toolName: "grep",
			content: [{ type: "text", text: "SWITCH_MATCH" }],
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			isError: true,
			timestamp: 10,
		};
		const mainMessages: AgentMessage[] = [call];
		const main = makeSession(mainMessages, true);
<<<<<<< HEAD
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
		const returning = focus.unfocus();
		await flushMicrotasks();
		// The tool runs and its result is persisted before the rebuild reads the transcript.
		mainMessages.push(finished);
		const arrivals = [
			main.emit(toolStart("switch-grep", "TOOL_DURING_SWITCH")),
			main.emit(toolEnd("switch-grep", finished.content, true)),
			...startEnd(main, finished),
		];
		release();
		await Promise.all([returning, stuckEnd, ...arrivals]);
		expect(count(ctx, "TOOL_DURING_SWITCH")).toBe(1);

		// F5 retry after switching back re-runs the same toolCallId.
		await main.emit({ type: "agent_start" });
		await main.emit(toolStart("switch-grep", "TOOL_DURING_SWITCH"));
		expect(ctx.pendingTools.has("switch-grep")).toBe(true);
		await main.emit({
			type: "tool_execution_update",
			toolCallId: "switch-grep",
			toolName: "grep",
			args: { pattern: "TOOL_DURING_SWITCH" },
			partialResult: { content: [text("RETRY_PROGRESS")] },
		});
		expect(rendered(ctx)).toContain("RETRY_PROGRESS");
		await main.emit(toolEnd("switch-grep", [text("RETRY_MATCH")]));
		expect(ctx.pendingTools.has("switch-grep")).toBe(false);
		expect(rendered(ctx)).toContain("RETRY_MATCH");
	});

	it("draws an older reply that ends after the transcript is read before restoring the newer live reply", async () => {
		const older = reply("OLDER_REPLY", 11);
		const newer = reply("NEWER_REPLY", 12);
		const continued = reply("NEWER_REPLY AND_AFTER", 12);
		const main = makeSession([], true);
		main.setLiveAssistant(older, []);
		const { ctx, focus, stuckEnd, release } = await focusBehindHeldLinkCheck(main);
=======
		const { ctx, focus, stuckEnd, release, dispose } = await focusBehindHeldLinkCheck(main);
		try {
			const returning = focus.unfocus();
			for (let i = 0; i < 20; i++) await Promise.resolve();
			// The tool runs and its result is persisted before the rebuild reads the transcript.
			mainMessages.push(finished);
			const tool = { toolCallId: "switch-grep", toolName: "grep" };
			const arrivals = [
				main.emit({ type: "tool_execution_start", ...tool, args: { pattern: "TOOL_DURING_SWITCH" } }),
				main.emit({ type: "tool_execution_end", ...tool, result: { content: finished.content }, isError: true }),
				main.emit({ type: "message_start", message: finished }),
				main.emit({ type: "message_end", message: finished }),
			];
			release();
			await Promise.all([returning, stuckEnd, ...arrivals]);

			const rendered = () => renderTranscript(ctx).join("\n");
			expect(rendered().match(/TOOL_DURING_SWITCH/g)).toHaveLength(1);

			// F5 retry after switching back re-runs the same toolCallId.
			await main.emit({ type: "agent_start" });
			await main.emit({ type: "tool_execution_start", ...tool, args: { pattern: "TOOL_DURING_SWITCH" } });
			expect(ctx.pendingTools.has("switch-grep")).toBe(true);
			await main.emit({
				type: "tool_execution_update",
				...tool,
				args: { pattern: "TOOL_DURING_SWITCH" },
				partialResult: { content: [{ type: "text", text: "RETRY_PROGRESS" }] },
			});
			expect(rendered()).toContain("RETRY_PROGRESS");
			await main.emit({
				type: "tool_execution_end",
				...tool,
				result: { content: [{ type: "text", text: "RETRY_MATCH" }] },
				isError: false,
			});
			expect(ctx.pendingTools.has("switch-grep")).toBe(false);
			expect(rendered()).toContain("RETRY_MATCH");
		} finally {
			dispose();
		}
	});

	it("draws an older reply that ends after the transcript is read before restoring the newer live reply", async () => {
		const older: AssistantMessage = { ...paused, content: [{ type: "text", text: "OLDER_REPLY" }], timestamp: 11 };
		const newer: AssistantMessage = { ...paused, content: [{ type: "text", text: "NEWER_REPLY" }], timestamp: 12 };
		const continued: AssistantMessage = { ...newer, content: [{ type: "text", text: "NEWER_REPLY AND_AFTER" }] };
		const main = makeSession([], true);
		main.setLiveAssistant(older, []);
		const { ctx, focus, stuckEnd, release, dispose } = await focusBehindHeldLinkCheck(main);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		// Right after the rebuild reads the transcript, the older reply ends and the newer one starts.
		const stub = main.session as unknown as { buildTranscriptSessionContext: () => SessionContext };
		const read = stub.buildTranscriptSessionContext.bind(stub);
		let raced: Promise<unknown> | undefined;
		stub.buildTranscriptSessionContext = () => {
			const context = read();
			raced ??= Promise.resolve().then(() => {
				const ended = main.emit({ type: "message_end", message: older });
				main.setLiveAssistant(newer, []);
				return Promise.all([ended, main.emit({ type: "message_start", message: newer })]);
			});
			return context;
		};
<<<<<<< HEAD
		const returning = focus.unfocus();
		release();
		await Promise.all([returning, stuckEnd]);
		await raced;
		// Before the newer reply sends anything else, both are on screen, the older one first.
		const switched = rendered(ctx);
		expect(count(ctx, "OLDER_REPLY")).toBe(1);
		expect(count(ctx, "NEWER_REPLY")).toBe(1);
		expect(switched.indexOf("OLDER_REPLY")).toBeLessThan(switched.indexOf("NEWER_REPLY"));

		main.setLiveAssistant(continued, []);
		await main.emit(textDelta(continued, " AND_AFTER"));
		await main.emit({ type: "message_end", message: continued });
		expect(count(ctx, "OLDER_REPLY")).toBe(1);
		expect(count(ctx, "NEWER_REPLY")).toBe(1);
		expect(rendered(ctx)).toContain("AND_AFTER");
	});

	it.each([
		{
			label: "a tool-calling message update",
			home: "MAIN_AFTER_SWITCH",
			head: "WORKER_HEAD [h](head.md)",
			// The update's first tool call makes `syncAssistantMessage` await link resolution.
			tail: [],
			last: grep("stale-grep", "STALE_TOOL"),
			calls: ["stale-grep"],
			held: () => true,
			stale: ["WORKER_HEAD", "STALE_TOOL"],
		},
		{
			label: "a post-tool segment",
			home: "MAIN_SEGMENT_HOME",
			head: "WORKER_SEG_HEAD [h](head.md)",
			tail: [grep("seg-grep-1", "SEG_ONE"), text("STALE_SEGMENT [s](segment.md)")],
			last: grep("seg-grep-2", "SEG_TWO"),
			calls: ["seg-grep-1", "seg-grep-2"],
			// Only the closed post-tool segment's own check is held; the before-tools check resolves.
			held: (hrefs: readonly string[]) => hrefs.includes("segment.md"),
			stale: ["STALE_SEGMENT"],
		},
	])(
		"drops $label whose link check finishes after a focus switch",
		async ({ home, head, tail, last, calls, held, stale }) => {
			const main = makeSession([user(home, 20)], false);
			const worker = makeSession([], true);
			const { ctx, focus } = createFixture(main, worker, { smoothStreaming: false });
			const started = reply(head, 21);
			const toolUpdate = reply(head, 21, { content: [text(head), ...tail, last] });
			const links = holdLinks(ctx, held);
=======
		try {
			const returning = focus.unfocus();
			release();
			await Promise.all([returning, stuckEnd]);
			await raced;
			const rendered = () => renderTranscript(ctx).join("\n");
			// Before the newer reply sends anything else, both are on screen, the older one first.
			const switched = rendered();
			expect(switched.match(/OLDER_REPLY/g)).toHaveLength(1);
			expect(switched.match(/NEWER_REPLY/g)).toHaveLength(1);
			expect(switched.indexOf("OLDER_REPLY")).toBeLessThan(switched.indexOf("NEWER_REPLY"));

			main.setLiveAssistant(continued, []);
			await main.emit({
				type: "message_update",
				message: continued,
				assistantMessageEvent: { type: "text_delta", contentIndex: 0, delta: " AND_AFTER", partial: continued },
			});
			await main.emit({ type: "message_end", message: continued });
			expect(rendered().match(/OLDER_REPLY/g)).toHaveLength(1);
			expect(rendered().match(/NEWER_REPLY/g)).toHaveLength(1);
			expect(rendered()).toContain("AND_AFTER");
		} finally {
			dispose();
		}
	});
	it("drops a tool-calling message update whose link check finishes after a focus switch", async () => {
		const mainPrompt = {
			role: "user",
			content: [{ type: "text", text: "MAIN_AFTER_SWITCH" }],
			timestamp: 20,
		} as unknown as AgentMessage;
		const main = makeSession([mainPrompt], false);
		const worker = makeSession([], true);
		const { ctx, focus } = createFixture(main, worker);
		ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
		const started: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "WORKER_HEAD [h](head.md)" }],
			timestamp: 21,
		};
		const toolUpdate: AssistantMessage = {
			...paused,
			content: [
				{ type: "text", text: "WORKER_HEAD [h](head.md)" },
				{ type: "toolCall", id: "stale-grep", name: "grep", arguments: { pattern: "STALE_TOOL" } },
			],
			timestamp: 21,
		};
		const linkStarted = Promise.withResolvers<void>();
		const linkGate = Promise.withResolvers<ReadonlyMap<string, string>>();
		ctx.resolveAssistantMessageLinkHrefs = async () => {
			linkStarted.resolve();
			return linkGate.promise;
		};
		try {
			await focus.focusAgent("Worker");
			await worker.emit({ type: "message_start", message: started });
			// The update's first tool call makes `syncAssistantMessage` await link
			// resolution before finalizing the streaming block.
			const stuckUpdate = worker.emit({
				type: "message_update",
				message: toolUpdate,
				assistantMessageEvent: {
					type: "toolcall_end",
					contentIndex: 1,
					toolCall: { type: "toolCall", id: "stale-grep", name: "grep", arguments: { pattern: "STALE_TOOL" } },
					partial: toolUpdate,
				},
			});
			await linkStarted.promise;

			// The switch resets the streaming state synchronously, then queues its
			// rebuild behind this in-flight update.
			const returning = focus.unfocus();
			linkGate.resolve(new Map());
			await Promise.all([returning, stuckUpdate]);

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered).toContain("MAIN_AFTER_SWITCH");
			expect(rendered).not.toContain("WORKER_HEAD");
			expect(rendered).not.toContain("STALE_TOOL");
			expect(ctx.pendingTools.has("stale-grep")).toBe(false);
			expect(ctx.streamingMessage).toBeUndefined();
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
	});

	it("drops a post-tool segment whose link check finishes after a focus switch", async () => {
		const mainPrompt = {
			role: "user",
			content: [{ type: "text", text: "MAIN_SEGMENT_HOME" }],
			timestamp: 22,
		} as unknown as AgentMessage;
		const main = makeSession([mainPrompt], false);
		const worker = makeSession([], true);
		const { ctx, focus } = createFixture(main, worker);
		ctx.settings = Settings.isolated({ "display.smoothStreaming": false });
		const started: AssistantMessage = {
			...paused,
			content: [{ type: "text", text: "WORKER_SEG_HEAD [h](head.md)" }],
			timestamp: 23,
		};
		const toolUpdate: AssistantMessage = {
			...paused,
			content: [
				{ type: "text", text: "WORKER_SEG_HEAD [h](head.md)" },
				{ type: "toolCall", id: "seg-grep-1", name: "grep", arguments: { pattern: "SEG_ONE" } },
				{ type: "text", text: "STALE_SEGMENT [s](segment.md)" },
				{ type: "toolCall", id: "seg-grep-2", name: "grep", arguments: { pattern: "SEG_TWO" } },
			],
			timestamp: 23,
		};
		const segmentStarted = Promise.withResolvers<void>();
		const segmentGate = Promise.withResolvers<ReadonlyMap<string, string>>();
		ctx.resolveAssistantMessageLinkHrefs = async hrefs => {
			// Only the closed post-tool segment's own link check is held; the
			// before-tools check ahead of it resolves immediately.
			if (hrefs.includes("segment.md")) {
				segmentStarted.resolve();
				return segmentGate.promise;
			}
			return new Map();
		};
		try {
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
			await focus.focusAgent("Worker");
			await worker.emit({ type: "message_start", message: started });
			const stuckUpdate = worker.emit({
				type: "message_update",
				message: toolUpdate,
				assistantMessageEvent: {
					type: "toolcall_end",
<<<<<<< HEAD
					contentIndex: tail.length + 1,
					toolCall: last,
					partial: toolUpdate,
				},
			});
			await links.started;

			// The switch resets the streaming state synchronously, then queues its rebuild behind this update.
			const returning = focus.unfocus();
			links.release();
			await Promise.all([returning, stuckUpdate]);

			expect(rendered(ctx)).toContain(home);
			for (const needle of stale) expect(rendered(ctx)).not.toContain(needle);
			for (const id of calls) expect(ctx.pendingTools.has(id)).toBe(false);
			expect(ctx.streamingMessage).toBeUndefined();
		},
	);

	it("draws a later message that only collides with a replayed one on its timestamp key", async () => {
		const { ctx, main } = await roundTrip(makeSession([note("FIRST_NOTE", 30), user("FIRST_PROMPT", 31)], false));
		// Same custom type and timestamp as the replayed note, and same timestamp/attribution as the
		// replayed prompt: the cheap identity keys collide, but these are different messages.
		for (const message of [note("SECOND_NOTE", 30), user("SECOND_PROMPT", 31)]) {
			await main.emit({ type: "message_start", message });
			await main.emit({ type: "message_end", message });
		}
		for (const needle of ["FIRST_NOTE", "SECOND_NOTE", "FIRST_PROMPT", "SECOND_PROMPT"]) {
			expect(count(ctx, needle)).toBe(1);
		}
	});
});

describe("a focused subagent's shared context", () => {
	it("opens the subagent's view, above its assignment, and stays out of the main view", async () => {
		const worker = makeSession([user("AUDIT_THE_PARSER", 2)], false);
		const init: SessionInitEntry = {
			type: "session_init",
			id: "init",
			parentId: null,
			timestamp: new Date(1).toISOString(),
			systemPrompt: ["rules"],
			task: "AUDIT_THE_PARSER",
			tools: ["read"],
			context: "HARDEN_THE_TOKENIZER before the release.",
		};
		worker.session.sessionManager.getEntries = () => [init];
		const { ctx, focus } = createFixture(undefined, worker);
		await ctx.renderInitialMessages();
		expect(rendered(ctx)).not.toContain("shared context");

		await focus.focusAgent("Worker");
		const view = rendered(ctx);
		expect(view.indexOf("shared context")).toBeGreaterThan(-1);
		expect(view.indexOf("shared context")).toBeLessThan(view.indexOf("AUDIT_THE_PARSER"));
		// Collapsed like the other summaries until the transcript is expanded.
		expect(view).not.toContain("HARDEN_THE_TOKENIZER");
		ctx.toolOutputExpanded = true;
		expect(rendered(ctx)).toContain("HARDEN_THE_TOKENIZER");

		await focus.unfocus();
		expect(rendered(ctx)).not.toContain("shared context");
	});
});
=======
					contentIndex: 3,
					toolCall: { type: "toolCall", id: "seg-grep-2", name: "grep", arguments: { pattern: "SEG_TWO" } },
					partial: toolUpdate,
				},
			});
			await segmentStarted.promise;

			const returning = focus.unfocus();
			segmentGate.resolve(new Map());
			await Promise.all([returning, stuckUpdate]);

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered).toContain("MAIN_SEGMENT_HOME");
			expect(rendered).not.toContain("STALE_SEGMENT");
			expect(ctx.pendingTools.has("seg-grep-1")).toBe(false);
			expect(ctx.pendingTools.has("seg-grep-2")).toBe(false);
			expect(ctx.streamingMessage).toBeUndefined();
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
	});

	it("draws a later message that only collides with a replayed one on its timestamp key", async () => {
		const firstNote = {
			role: "custom",
			customType: "ext-note",
			content: "FIRST_NOTE",
			display: true,
			timestamp: 30,
		} as unknown as AgentMessage;
		const firstPrompt = {
			role: "user",
			content: [{ type: "text", text: "FIRST_PROMPT" }],
			timestamp: 31,
		} as unknown as AgentMessage;
		const main = makeSession([firstNote, firstPrompt], false);
		const worker = makeSession([], false);
		const { ctx, focus } = createFixture(main, worker);
		try {
			await focus.focusAgent("Worker");
			await focus.unfocus();

			// Same custom type and timestamp as the replayed note, and same
			// timestamp/attribution as the replayed prompt — the cheap identity
			// keys collide, but these are different messages.
			const secondNote = {
				role: "custom",
				customType: "ext-note",
				content: "SECOND_NOTE",
				display: true,
				timestamp: 30,
			} as unknown as AgentMessage;
			const secondPrompt = {
				role: "user",
				content: [{ type: "text", text: "SECOND_PROMPT" }],
				timestamp: 31,
			} as unknown as AgentMessage;
			for (const message of [secondNote, secondPrompt]) {
				await main.emit({ type: "message_start", message });
				await main.emit({ type: "message_end", message });
			}

			const rendered = renderTranscript(ctx).join("\n");
			expect(rendered.match(/FIRST_NOTE/g)).toHaveLength(1);
			expect(rendered.match(/SECOND_NOTE/g)).toHaveLength(1);
			expect(rendered.match(/FIRST_PROMPT/g)).toHaveLength(1);
			expect(rendered.match(/SECOND_PROMPT/g)).toHaveLength(1);
		} finally {
			focus.dispose();
			ctx.unsubscribe?.();
			ctx.eventController.dispose();
			for (const component of ctx.pendingTools.values()) component.seal();
		}
	});
});
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
