/**
<<<<<<< HEAD
 * Exiting plan mode mid-stream aborts the in-flight turn (#9699).
 * `/plan` turns plan mode fully off without approving the draft.
=======
 * Contract: exiting plan mode while a model turn is streaming interrupts that
 * turn immediately, rather than only affecting the next turn.
 *
 * Regression for #9699: `#enterPlanMode` steers a fresh plan context into a live
 * turn, but `#exitPlanMode` used to clear state without touching the in-flight
 * turn. The turn-start `plan-mode-active.md` block orders the model to keep
 * planning until it writes a plan, so a mid-turn user exit appeared to do nothing
 * — the agent kept acting in plan mode until it produced a plan. Exit must now
 * abort the streaming turn (mirroring `#exitVibeMode`).
 *
 * Contract: `/plan` cycles plan → plan_paused → none. Three consecutive
 * invocations from a fresh session land on `enabled=false, paused=false` with a
 * `mode_change` to `"none"`, so mode-gated commands such as `/goal` unblock.
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
 */
import { describe, expect, it, vi } from "bun:test";
import type { StreamFn } from "@oh-my-pi/pi-agent-core";
import { AssistantMessageEventStream } from "@oh-my-pi/pi-ai/utils/event-stream";
<<<<<<< HEAD
import { cfgPlanEnabled } from "@oh-my-pi/pi-coding-agent/plan-mode/settings";
=======
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { resetSettingsForTest, Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import { InteractiveMode } from "@oh-my-pi/pi-coding-agent/modes/interactive-mode";
import { cfgPlanEnabled } from "@oh-my-pi/pi-coding-agent/plan-mode/settings";
import { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import type { AuthStorage } from "@oh-my-pi/pi-coding-agent/session/auth-storage";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import { USER_INTERRUPT_LABEL } from "@oh-my-pi/pi-coding-agent/session/messages";
import { createAssistantMessage } from "./helpers/agent-session-setup";
import { useModeHarness } from "./helpers/tcodingagen19";

describe("InteractiveMode plan mode exit", () => {
	let streamFn: StreamFn | undefined;
	const h = useModeHarness({
		eventBus: true,
		setup: ({ authStorage }) => authStorage.keys.setRuntime("anthropic", "test-key"),
		agent: {
			streamFn: (...args) => {
				if (!streamFn) throw new Error("No test stream configured");
				return streamFn(...args);
			},
		},
	});

	it("aborts the in-flight turn when exited mid-stream (#9699)", async () => {
		const { mode, session } = h;
		const started = Promise.withResolvers<void>();
		let abortReason: unknown;
		streamFn = (_model, _context, options) => {
			const stream = new AssistantMessageEventStream();
			queueMicrotask(() => {
				stream.push({ type: "start", partial: createAssistantMessage("") });
				options?.signal?.addEventListener(
					"abort",
					() => {
						abortReason = options.signal?.reason;
						stream.push({ type: "error", reason: "aborted", error: createAssistantMessage("Aborted") });
					},
					{ once: true },
				);
				started.resolve();
			});
			return stream;
		};

		await mode.handlePlanModeCommand();
		const prompt = session.prompt("Investigate and plan");
		await started.promise;
		expect(session.isStreaming).toBe(true);

		await mode.handlePlanModeCommand();
		await prompt;

		expect(mode.planModeEnabled).toBe(false);
		expect(session.isStreaming).toBe(false);
		expect(session.getPlanModeState()).toBeUndefined();
		expect(abortReason).toBe(USER_INTERRUPT_LABEL);
	});

<<<<<<< HEAD
	it("exits in one toggle and starts a fresh plan on the next toggle", async () => {
		const { mode, session } = h;
		const { sessionManager } = session;
		await mode.handlePlanModeCommand();
		expect(sessionManager.buildSessionContext().mode).toBe("plan");

		await mode.handlePlanModeCommand();
		expect(sessionManager.buildSessionContext().mode).toBe("none");
		expect(session.getPlanModeState()).toBeUndefined();

		await mode.handlePlanModeCommand();
		expect(sessionManager.buildSessionContext().mode).toBe("plan");
		expect(session.getPlanModeState()?.reentry).toBe(false);
	});

	it("allows /plan to exit an active plan mode after plan.enabled is disabled", async () => {
		await h.mode.handlePlanModeCommand();
		cfgPlanEnabled.set(h.session.settings, false);
		vi.spyOn(h.mode, "showHookConfirm").mockResolvedValue(true);

		await h.mode.handlePlanModeCommand();

		expect(h.mode.planModeEnabled).toBe(false);
		expect(h.session.sessionManager.buildSessionContext().mode).toBe("none");
=======
	it("third /plan returns the session to mode 'none' instead of re-entering plan", async () => {
		// First /plan → enter plan mode.
		await mode.handlePlanModeCommand();
		expect(mode.planModeEnabled).toBe(true);
		expect(mode.planModePaused).toBe(false);
		expect(session.sessionManager.buildSessionContext().mode).toBe("plan");

		// Second /plan → pause (PLAN.md is empty so no confirm prompt).
		await mode.handlePlanModeCommand();
		expect(mode.planModeEnabled).toBe(false);
		expect(mode.planModePaused).toBe(true);
		expect(session.sessionManager.buildSessionContext().mode).toBe("plan_paused");

		// Third /plan → fully disable instead of cycling back into plan mode.
		await mode.handlePlanModeCommand();
		expect(mode.planModeEnabled).toBe(false);
		expect(mode.planModePaused).toBe(false);
		expect(session.sessionManager.buildSessionContext().mode).toBe("none");
	});

	it("after exiting through paused, /plan starts a fresh plan session (not a re-entry)", async () => {
		await mode.handlePlanModeCommand(); // enter
		await mode.handlePlanModeCommand(); // pause
		await mode.handlePlanModeCommand(); // off — clears the reentry marker

		await mode.handlePlanModeCommand();
		expect(mode.planModeEnabled).toBe(true);
		// `reentry` mirrors `#planModeHasEntered`. The fresh /plan after a full
		// exit should look like a first entry, not a resume, so plan-mode prompts
		// don't read "you're back in plan mode" on what is logically a new run.
		expect(session.getPlanModeState()?.reentry).toBe(false);
	});

	it("allows /plan to pause an active plan mode after plan.enabled is disabled", async () => {
		await mode.handlePlanModeCommand();
		expect(mode.planModeEnabled).toBe(true);

		cfgPlanEnabled.set(session.settings, false);
		vi.spyOn(mode, "showHookConfirm").mockResolvedValue(true);

		await mode.handlePlanModeCommand();

		expect(mode.planModeEnabled).toBe(false);
		expect(mode.planModePaused).toBe(true);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
