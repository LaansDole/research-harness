import { expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { IDLE_COMPACTION_MARKER_MESSAGE_TYPE } from "../../coding-agent/src/session/compaction/labels";
import { SHAKE_DELTA_TYPE } from "../../coding-agent/src/session/compaction/types";
import "./transcript-dom-shim";
import { followTranscriptTail, Transcript, updateTranscriptTailLock } from "../src/components/transcript/Transcript";
import type { ActiveTool } from "../src/lib/client";
import { assistant, message, TIMESTAMP, userEntry } from "./helpers/Ucollabweb1";

<<<<<<< HEAD
function render(props: Partial<React.ComponentProps<typeof Transcript>> = {}): string {
	return renderToStaticMarkup(
		<Transcript entries={[]} stream={null} streamDone activeTools={new Map()} working={false} {...props} />,
=======
const TOOL_CALL_ID = "call-running-tool";
const TOOL_NAME = "probe_tool";

const RAW_ASSISTANT_TARGET = "stale-raw-assistant-target";
const ACTIVE_TOOL_TARGET = "effective-active-tool-target";

function assistantUsage(): AssistantMessage["usage"] {
	return { input: 1, output: 2, cacheRead: 0, cacheWrite: 0, totalTokens: 3, cost: { total: 0 } };
}

function committedAssistantToolCall(): SessionEntry {
	return {
		type: "message",
		id: "assistant-entry-1",
		parentId: null,
		timestamp: "2026-07-09T00:00:00Z",
		message: {
			role: "assistant",
			content: [
				{ type: "text", text: "I will run the tool." },
				{
					type: "toolCall",
					id: TOOL_CALL_ID,
					name: TOOL_NAME,
					arguments: { target: RAW_ASSISTANT_TARGET },
					intent: "Inspect fixture input",
				},
			],
			model: "test/model",
			usage: assistantUsage(),
			stopReason: "stop",
			timestamp: 1,
		},
	};
}

function activeTool(): ActiveTool {
	return {
		toolCallId: TOOL_CALL_ID,
		toolName: TOOL_NAME,
		args: { target: ACTIVE_TOOL_TARGET },
		intent: "Inspect fixture input",
		startedAt: 1,
	};
}

function renderTranscript(props: {
	entries?: readonly SessionEntry[];
	committedEntries?: readonly SessionEntry[];
	pendingEntryId?: string;
	activeTools?: ReadonlyMap<string, ActiveTool>;
	working: boolean;
	foldActivity?: boolean;
}): string {
	return renderToStaticMarkup(
		<Transcript
			entries={props.entries ?? []}
			committedEntries={props.committedEntries}
			pendingEntryId={props.pendingEntryId}
			stream={null}
			streamDone={true}
			activeTools={props.activeTools ?? new Map()}
			working={props.working}
			foldActivity={props.foldActivity}
		/>,
>>>>>>> 5c1ec9a695 (perf(collab-web): scan committed entries for tool ids, not the streaming row)
	);
}

function countElements(html: string, selector: string): number {
	let count = 0;
	new HTMLRewriter()
		.on(selector, {
			element() {
				count++;
			},
		})
		.transform(html);
	return count;
}

<<<<<<< HEAD
it("uses active args for a single running card, replacing the working shimmer", () => {
	const call = { type: "toolCall", id: "call", name: "probe_tool", arguments: { target: "stale-target" } } as const;
	const active: ActiveTool = {
		toolCallId: call.id,
		toolName: call.name,
		args: { target: "effective-target" },
		startedAt: 1,
	};
	const entries = [message("reply", assistant([call]))];
	const html = render({ entries, activeTools: new Map([[call.id, active]]), working: true });
	expect(countElements(html, ".tv-card")).toBe(1);
	expect(countElements(html, '[aria-label="running"]')).toBe(1);
	expect(html).toContain("effective-target");
	expect(html).not.toContain("stale-target");
	expect(html).not.toContain("thinking…");
	expect(render({ working: true })).toContain("thinking…");
=======
function countOccurrences(text: string, needle: string): number {
	let count = 0;
	let start = 0;
	while (true) {
		const index = text.indexOf(needle, start);
		if (index === -1) return count;
		count++;
		start = index + needle.length;
	}
}

describe("Transcript live tool rendering", () => {
	it("renders one running card for a committed tool call using active args without the working shimmer", () => {
		const html = renderTranscript({
			entries: [committedAssistantToolCall()],
			activeTools: new Map([[TOOL_CALL_ID, activeTool()]]),
			working: true,
		});

		expect(countElements(html, ".tv-card")).toBe(1);
		expect(countElements(html, '[aria-label="running"]')).toBe(1);
		expect(countOccurrences(html, TOOL_NAME)).toBe(1);
		expect(html).not.toContain("thinking…");
		expect(html).toContain(ACTIVE_TOOL_TARGET);
		expect(html).not.toContain(RAW_ASSISTANT_TARGET);
	});

	it("renders one running card for a tool call only the streaming pending row carries", () => {
		const html = renderTranscript({
			entries: [committedAssistantToolCall()],
			committedEntries: [],
			pendingEntryId: "assistant-entry-1",
			activeTools: new Map([[TOOL_CALL_ID, activeTool()]]),
			working: true,
		});

		expect(countElements(html, ".tv-card")).toBe(1);
	});

	it("keeps the working shimmer when no tool is active", () => {
		const html = renderTranscript({ working: true, activeTools: new Map() });

		expect(html).toContain("thinking…");
	});
>>>>>>> 5c1ec9a695 (perf(collab-web): scan committed entries for tool ids, not the streaming row)
});

it("renders both host strings and guest text blocks as user Markdown", () => {
	const html = render({
		entries: [
			userEntry("host", "Use `code`"),
			{
				type: "custom_message",
				id: "guest",
				parentId: "host",
				timestamp: TIMESTAMP,
				customType: "collab-prompt",
				content: [{ type: "text", text: "Guest uses **Markdown**" }],
				details: { from: "guest" },
				display: true,
			},
		],
	});
	expect(countElements(html, ".tr-row--user .tr-md code")).toBe(1);
	expect(countElements(html, ".tr-row--user .tr-md strong")).toBe(1);
});

it("recomputes visible compaction titles from recorded metadata without displaying hidden custom messages", () => {
	const base = { parentId: null, timestamp: TIMESTAMP };
	const compact = {
		...base,
		type: "compaction" as const,
		firstKeptEntryId: "z",
		summary: "Earlier work",
		tokensBefore: 600,
	};
	const idle = {
		...base,
		type: "custom_message" as const,
		customType: IDLE_COMPACTION_MARKER_MESSAGE_TYPE,
		content: "Old idle marker",
		display: true,
		details: { method: "soft", trigger: "cold-resume", tokensBefore: 500, tokensAfter: 80 },
	};
	const handoff = {
		...base,
		type: "custom_message" as const,
		customType: "handoff",
		content: "Continue the earlier work",
		display: true,
	};
	const delta = { ...base, type: "custom" as const, customType: SHAKE_DELTA_TYPE };
	const html = render({
		entries: [
			{ ...compact, id: "c", method: "spotlight", tokensAfter: 50, warning: "Limited savings" },
			{ ...compact, id: "legacy" },
			{ ...idle, id: "i" },
			{ ...idle, id: "hidden-idle", display: false },
			{ ...handoff, id: "h" },
			{ ...handoff, id: "hidden-handoff", display: false, content: "Secret handoff" },
			{
				...delta,
				id: "s",
				data: { marker: { method: "shake", trigger: "shake", tokensBefore: 90, tokensAfter: 40 } },
			},
<<<<<<< HEAD
			{ ...delta, id: "old-delta", data: { edits: [] } },
		],
=======
		};

		const folded = renderTranscript({ entries: [entry], working: false, foldActivity: true });
		expect(countElements(folded, ".tv-card")).toBe(0);
		expect(countElements(folded, ".tr-think-head")).toBe(2);
		// Each fold reports how many steps it hides.
		expect([...folded.matchAll(/(\d+) steps?\b/g)].map(match => Number(match[1]))).toEqual([2, 1]);
		expect(countElements(folded, ".tr-md strong")).toBe(1);

		const unfolded = renderTranscript({ entries: [entry], working: false });
		expect(countElements(unfolded, ".tv-card")).toBe(3);
>>>>>>> 5c1ec9a695 (perf(collab-web): scan committed entries for tool ids, not the streaming row)
	});
	expect(html).toContain("🔦 Spotlighted · 600 → 50 tokens · Limited savings");
	expect(html).toContain("📦 Compacted · 600 tokens");
	expect(html).toContain("🪶 Soft compacted ❄️ · 500 → 80 tokens");
	expect(html).toContain("🫨 Shaken · 90 → 40 tokens");
	expect(html).toContain("🤝 Handed off");
	expect(html).toContain("Continue the earlier work");
	expect(html).not.toContain("Old idle marker");
	expect(html).not.toContain("Secret handoff");
	expect(countElements(html, ".tr-divider")).toBe(4);
});

it("follows the tail when live, but preserves manual scroll until the next reconnect", () => {
	const element = { scrollTop: 0, scrollHeight: 1_000, clientHeight: 200 };
	const lock = { current: false };
	followTranscriptTail(element, lock, true);
	expect(lock.current).toBe(true);
	expect(element.scrollTop).toBe(1_000);

	element.scrollTop = 600;
	updateTranscriptTailLock(element, lock);
	expect(lock.current).toBe(false);
	element.scrollHeight = 1_200;
	followTranscriptTail(element, lock);
	expect(element.scrollTop).toBe(600);
	followTranscriptTail(element, lock, true);
	expect(lock.current).toBe(true);
	expect(element.scrollTop).toBe(1_200);
});

it("collapses each thinking/tool run into one disclosure and keeps prose visible", () => {
	const toolCall = (id: string) => ({ type: "toolCall" as const, id, name: "probe_tool", arguments: {} });
	const entries = [
		message(
			"reply",
			assistant([
				{ type: "thinking", thinking: "plan" },
				toolCall("a"),
				{ type: "thinking", thinking: "more" },
				toolCall("b"),
				{ type: "text", text: "Found **three** papers." },
				toolCall("c"),
			]),
		),
	];

	const folded = render({ entries, foldActivity: true });
	expect(countElements(folded, ".tv-card")).toBe(0);
	expect(countElements(folded, ".tr-think-head")).toBe(2);
	expect(folded).toContain("thinking · 2 steps");
	expect(folded).toContain("thinking · 1 step");
	expect(countElements(folded, ".tr-md strong")).toBe(1);

	const unfolded = render({ entries });
	expect(countElements(unfolded, ".tv-card")).toBe(3);
});

it("mounts only the newest 100 entries and offers the rest", () => {
	const html = render({ entries: Array.from({ length: 102 }, (_, i) => userEntry(`message-${i}-end`)) });
	expect(countElements(html, ".tr-row--user")).toBe(100);
	expect(html).toContain("message-101-end");
	expect(html).toContain("message-2-end");
	expect(html).not.toContain("message-1-end");
	expect(html).toContain("show 2 earlier");
});
