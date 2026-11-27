<<<<<<< HEAD
import { beforeAll, beforeEach, describe, expect, it, vi } from "bun:test";
import type { UsageReport } from "@oh-my-pi/pi-ai";
import type { AgentSessionEvent } from "@oh-my-pi/pi-coding-agent/session/agent-session";
=======
import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";
import * as path from "node:path";
import { Agent } from "@oh-my-pi/pi-agent-core";
import type { UsageReport } from "@oh-my-pi/pi-ai";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { resetSettingsForTest, Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { InteractiveMode } from "@oh-my-pi/pi-coding-agent/modes/interactive-mode";
import { AgentSession, type AgentSessionEvent } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { type JSXNode, jsx } from "@oh-my-pi/pi-tui";
<<<<<<< HEAD
=======
import { createTestTerminal } from "@oh-my-pi/pi-tui/testing/terminal";
import { TempDir } from "@oh-my-pi/pi-utils";
>>>>>>> 5b49f7fe18 (feat(coding-agent): let esc hide the mid-turn command output preview)
import { showCommandMessage } from "../src/modes/controllers/command-controller-shared";
import { DeferredCommand } from "../src/ui/dock/deferred";
import { renderRows, transcriptText } from "./helpers/mode-terminal";
import { useModeHarness } from "./helpers/tcodingagen19";

/** A command's output panel. */
function panel(text: string): () => JSXNode {
	return () => jsx("text", { text });
}

describe("InteractiveMode deferred command preview", () => {
	const h = useModeHarness({ sessionManager: dir => SessionManager.inMemory(dir) }, "all");
	let streaming = false;

	beforeAll(async () => {
		await h.session.sessionManager.setSessionName("Deferred notice", "user");
		Object.defineProperty(h.session, "isStreaming", { configurable: true, get: () => streaming });
	});

	beforeEach(() => {
		streaming = true;
		h.mode.clearTransientSessionUi();
		for (const block of h.mode.shell.transcript.blocks()) h.mode.shell.transcript.remove(block);
	});

	/** The deferred-output preview above the prompt. */
	const notice = () => renderRows(() => DeferredCommand({ model: h.mode.hud.deferred })).join("\n");
	const transcript = () => transcriptText(h.mode.shell);
	const endTurn = async () => {
		streaming = false;
		await h.mode.eventController.handleEvent({ type: "agent_end", messages: [] } as AgentSessionEvent);
	};

	it("previews mid-turn output at once, counting commands, without touching the transcript (#4806/#6767)", () => {
		const { mode } = h;
		// One command commonly queues a spacer plus its panel; that is still one command.
		mode.presentCommandOutput(() => [
			jsx("text", { text: "spacer" }),
			jsx("text", { text: "Claude 5 Hour: 62% used" }),
		]);
		expect(notice()).toContain("Claude 5 Hour: 62% used");
		expect(notice()).toContain("1 command output");
		mode.presentCommandOutput(panel("advisor panel"));
		expect(notice()).toContain("2 command outputs");
		// A mid-turn transcript mount duplicates rows in native scrollback, which deferral stops.
		expect(mode.shell.transcript.blocks()).toHaveLength(0);
	});

	it("mounts mid-turn output straight into the transcript on a Tern surface", () => {
		vi.spyOn(h.mode.shell, "native").mockReturnValue(true);
		h.mode.presentCommandOutput(panel("Context 112K / 1m"));
		expect(notice()).toBe("");
		expect(transcript()).toContain("Context 112K / 1m");
	});

	it("caps a tall panel so the prompt stays on screen", () => {
		h.mode.presentCommandOutput(panel(Array.from({ length: 200 }, (_, i) => `row ${i}`).join("\n")));
		const rows = renderRows(() => DeferredCommand({ model: h.mode.hud.deferred }));
		expect(rows.length).toBeLessThan(60);
		expect(rows.join("\n")).toContain("row 0");
		expect(rows.join("\n")).toContain("more rows");
		expect(rows.join("\n")).not.toContain("row 199");
	});

	it("mounts deferred output once, after the live reply, when the turn ends", async () => {
		const streamedReply = h.mode.present(panel("agent is streaming"), { live: true });
		h.mode.presentCommandOutput(panel("Deferred Output"));
		expect(h.mode.shell.transcript.blocks()).toEqual([streamedReply]);

		await endTurn();

		expect(notice()).toBe("");
		expect(h.mode.shell.transcript.blocks()).toHaveLength(2);
		expect(transcript().match(/Deferred Output/g)).toHaveLength(1);
	});

	it("hides the preview on Esc without interrupting the turn and still mounts the output in order at the settle", async () => {
		const { mode, session } = h;
		const abort = vi.spyOn(session, "abort").mockResolvedValue(undefined);
		showCommandMessage(mode, "Reloading MCP servers and runtime tools...");
		showCommandMessage(mode, "MCP reload complete");
		expect(notice()).toContain("2 command outputs");
		expect(notice()).toContain("to hide");

		mode.interruptFromPointer();
		expect(notice()).toBe("");
		expect(abort).not.toHaveBeenCalled();
		expect(transcript()).not.toContain("MCP reload complete");

		// Output queued after the dismissal previews on its own.
		mode.presentCommandOutput(panel("usage panel"));
		expect(notice()).toContain("1 command output");
		expect(notice()).not.toContain("MCP reload complete");

		await endTurn();
		const text = transcript();
		const reloading = text.indexOf("Reloading MCP servers");
		expect(reloading).toBeGreaterThanOrEqual(0);
		expect(text.indexOf("MCP reload complete")).toBeGreaterThan(reloading);
		expect(text.indexOf("usage panel")).toBeGreaterThan(text.indexOf("MCP reload complete"));
		expect(notice()).toBe("");
	});

<<<<<<< HEAD
	it("shows no preview when the agent is idle, since output mounts immediately", () => {
		streaming = false;
		h.mode.presentCommandOutput(panel("usage panel"));
		expect(notice()).toBe("");
		expect(transcript()).toContain("usage panel");
=======
	it("hides the preview on Esc without interrupting the turn and still mounts the output at the settle", async () => {
		const { mode, session, setStreaming } = await createHarness();
		setStreaming(true);
		const abort = vi.spyOn(session, "abort").mockResolvedValue(undefined);

		// `/mcp reload` mid-turn: its status messages queue as command output.
		showCommandMessage(mode, "Reloading MCP servers and runtime tools...");
		showCommandMessage(mode, "MCP reload complete");
		expect(noticeText(mode)).toContain("2 command outputs");
		expect(noticeText(mode)).toContain("to hide");

		mode.interruptFromPointer();

		expect(noticeText(mode)).toBe("");
		expect(abort).not.toHaveBeenCalled();
		expect(transcriptText(mode)).not.toContain("MCP reload complete");

		// Output queued after the dismissal previews on its own.
		mode.presentCommandOutput(panel("usage panel"));
		expect(noticeText(mode)).toContain("1 command output");
		expect(noticeText(mode)).not.toContain("MCP reload complete");

		setStreaming(false);
		await mode.eventController.handleEvent({ type: "agent_end", messages: [] } as AgentSessionEvent);

		const transcript = transcriptText(mode);
		const reloading = transcript.indexOf("Reloading MCP servers");
		const complete = transcript.indexOf("MCP reload complete");
		const usage = transcript.indexOf("usage panel");
		expect(reloading).toBeGreaterThanOrEqual(0);
		expect(complete).toBeGreaterThan(reloading);
		expect(usage).toBeGreaterThan(complete);
		expect(noticeText(mode)).toBe("");
	});

	it("shows no preview when the agent is idle, since output mounts immediately", async () => {
		const { mode } = await createHarness();

		mode.presentCommandOutput(panel("usage panel"));

		expect(noticeText(mode)).toBe("");
		expect(transcriptText(mode)).toContain("usage panel");
>>>>>>> 5b49f7fe18 (feat(coding-agent): let esc hide the mid-turn command output preview)
	});

	it("a session reset drops the queued preview, so a later command previews alone", () => {
		h.mode.presentCommandOutput(panel("stale panel"));
		// The reset keeps the session id: nothing downstream can recognise the leftover queue as stale.
		h.mode.clearTransientSessionUi();
		expect(notice()).toBe("");

		h.mode.presentCommandOutput(panel("fresh panel"));
		expect(notice()).toContain("fresh panel");
		expect(notice()).not.toContain("stale panel");
		expect(notice()).toContain("1 command output");
	});

	it("drops deferred command output when the session changes before agent_end", async () => {
		const streamedReply = h.mode.present(panel("old session is streaming"), { live: true });
		const previousSessionId = h.session.sessionManager.getSessionId();
		h.mode.presentCommandOutput(panel("Deferred Output"));
		await h.session.newSession();
		expect(h.session.sessionManager.getSessionId()).not.toBe(previousSessionId);

		await endTurn();

		expect(h.mode.shell.transcript.blocks()).toEqual([streamedReply]);
	});

	it("opens the usage dashboard overlay without touching the transcript, even mid-stream (#6767)", async () => {
		const reports: UsageReport[] = [{ provider: "openai-codex", fetchedAt: 0, limits: [] }];
		const streamedReply = h.mode.present(panel("agent is streaming"), { live: true });
		const showDashboard = vi.spyOn(h.mode, "showUsageDashboard").mockImplementation(() => {});

		await h.mode.handleUsageCommand(reports);
		expect(showDashboard).toHaveBeenCalledWith(reports, undefined);
		expect(h.mode.shell.transcript.blocks()).toEqual([streamedReply]);

		await endTurn();
		expect(h.mode.shell.transcript.blocks()).toEqual([streamedReply]);
	});

	it("mounts deferred command output once after the active turn ends", async () => {
		const { mode, setStreaming } = await createHarness();
		setStreaming(true);
		const streamedReply = mode.present(panel("agent is streaming"), { live: true });

		mode.presentCommandOutput(panel("Deferred Output"));

		expect(mode.shell.transcript.blocks()).toEqual([streamedReply]);

		setStreaming(false);
		await mode.eventController.handleEvent({ type: "agent_end", messages: [] } as AgentSessionEvent);

		expect(mode.shell.transcript.blocks()).toHaveLength(2);
		expect(transcriptText(mode).match(/Deferred Output/g)).toHaveLength(1);
	});

	it("opens the usage dashboard overlay without touching the transcript, even mid-stream", async () => {
		const { mode, setStreaming } = await createHarness();
		setStreaming(true);
		const usageReports: UsageReport[] = [
			{
				provider: "openai-codex",
				fetchedAt: 1_700_000_000_000,
				limits: [
					{
						id: "codex-weekly",
						label: "Weekly",
						scope: { provider: "openai-codex", tier: "pro", accountId: "acct-1" },
						window: { id: "weekly", label: "weekly" },
						amount: { remainingFraction: 0.25, unit: "requests" },
						status: "ok",
					},
				],
				metadata: { email: "user@example.com" },
			},
		];
		const streamedReply = mode.present(panel("agent is streaming"), { live: true });
		const showDashboard = vi.spyOn(mode, "showUsageDashboard").mockImplementation(() => {});

		await mode.handleUsageCommand(usageReports);

		// /usage renders as an overlay (the /settings idiom): nothing may mount
		// into the transcript, mid-stream or otherwise — mounting above the
		// growing live block is what duplicated in native scrollback (#6767).
		expect(showDashboard).toHaveBeenCalledTimes(1);
		expect(showDashboard).toHaveBeenCalledWith(usageReports);
		expect(mode.shell.transcript.blocks()).toEqual([streamedReply]);

		setStreaming(false);
		await mode.eventController.handleEvent({ type: "agent_end", messages: [] } as AgentSessionEvent);

		// Turn end must not flush any deferred usage panel either.
		expect(mode.shell.transcript.blocks()).toEqual([streamedReply]);
	});

	it("drops deferred command output when the session changes before agent_end", async () => {
		const { mode, session, setStreaming } = await createHarness();
		setStreaming(true);
		const streamedReply = mode.present(panel("old session is streaming"), { live: true });
		const previousSessionId = session.sessionManager.getSessionId();

		mode.presentCommandOutput(panel("Deferred Output"));
		await session.newSession();

		expect(session.sessionManager.getSessionId()).not.toBe(previousSessionId);
		setStreaming(false);
		await mode.eventController.handleEvent({ type: "agent_end", messages: [] } as AgentSessionEvent);

		expect(mode.shell.transcript.blocks()).toEqual([streamedReply]);
	});
});
