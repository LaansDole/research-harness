/**
<<<<<<< HEAD
 * Regressions for MCP rebinding and task-agent discovery on `/reload keep` and `/reload`.
=======
 * Regressions for `/reload-plugins` runtime surfaces that must update without a
 * process restart: MCP reconnect/rebinding (#7189) and task-agent descriptions
 * published to existing tools (#7940), and the reported reload scope (#7260).
>>>>>>> e5fe7c80e0 (fix(coding-agent): reported actual scope of /reload-plugins)
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "bun:test";
import { AgentSession } from "@oh-my-pi/pi-coding-agent/session/agent-session";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import type { EffectiveExtensionRoots } from "@oh-my-pi/pi-coding-agent/capability/types";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import type { InteractiveModeContext } from "@oh-my-pi/pi-coding-agent/modes/types";
import { executeBuiltinSlashCommand } from "@oh-my-pi/pi-coding-agent/slash-commands/builtin-registry";
import { TaskTool } from "@oh-my-pi/pi-coding-agent/task";
import type { ToolSession } from "@oh-my-pi/pi-coding-agent/tools";
import * as terminalTitle from "@oh-my-pi/pi-coding-agent/utils/title-generator";
import { getProjectDir, removeWithRetries, setProjectDir } from "@oh-my-pi/pi-utils";

const originalProjectDir = getProjectDir();
const EXTENSION_ROOTS: EffectiveExtensionRoots = {
	explicit: [],
	mode: "merge",
	configured: [],
	configuredLevel: "user",
};

async function reloadPlugins(
	cwd: string,
	settingsValues: Record<string, unknown> = {},
	reloadExtensions?: (beforeStart?: () => void) => Promise<null>,
) {
	const mcpTools = [{ name: "mcp__srv_do" }];
	const mcpManager = {
		disconnectAll: vi.fn(async () => {}),
		discoverAndConnect: vi.fn(async (_options?: unknown) => ({ errors: new Map<string, string>() })),
		getTools: vi.fn(() => mcpTools),
	};
	const settings = Settings.isolated(settingsValues);
	const sessionManager = { getCwd: () => cwd };
	const session = {
		agentKind: "main",
		headChangeHeld: false,
		sessionManager,
		settings,
		effectiveExtensionRoots: EXTENSION_ROOTS,
		extensionRunner: reloadExtensions ? { reloadExtensions } : undefined,
		getEvalPreludes: () => [],
		getActiveToolNames: () => [],
		refreshMCPTools: vi.fn(async (_tools: unknown) => {}),
		setMCPPromptCommands: vi.fn((_commands: unknown) => {}),
		refreshSkillsAndCommands: async () => {},
		reloadSources: AgentSession.prototype.reloadSources,
		reloadAll: async (reload: () => Promise<unknown>) => {
			await reload();
			return { head: "unchanged", errors: [] };
		},
	};
	const showStatus = vi.fn((_message: string) => {});
<<<<<<< HEAD
	const showError = vi.fn((_message: string) => {});
	const refreshSlashCommandState = vi.fn(async () => {});
	const ctx = {
		mcpManager,
		session,
		sessionManager,
		settings,
		refreshSlashCommandState,
		showStatus,
		showError,
		composer: { clearDraft: vi.fn(() => {}) },
	} as never as InteractiveModeContext;
	const command = reloadExtensions ? "/reload" : "/reload keep";
	expect(await executeBuiltinSlashCommand(command, { ctx })).toBe(true);
	return { mcpManager, session, mcpTools, showStatus, showError, refreshSlashCommandState };
=======
	const ctx = {
		mcpManager,
		session,
		sessionManager: { getCwd: () => cwd },
		settings: Settings.isolated(settingsValues),
		refreshSkillState: vi.fn(async () => {}),
		refreshSlashCommandState: vi.fn(async () => {}),
		showStatus,
		composer: { setText: vi.fn(() => {}) },
	} as never as InteractiveModeContext;
	return { ctx, mcpManager, session, mcpTools, showStatus };
>>>>>>> e5fe7c80e0 (fix(coding-agent): reported actual scope of /reload-plugins)
}

describe("/reload keep runtime refresh", () => {
	let projectDir = "";

	beforeEach(async () => {
		projectDir = await fs.mkdtemp(path.join(os.tmpdir(), "omp-reload-plugins-mcp-"));
		setProjectDir(projectDir);
	});

	afterEach(async () => {
		vi.restoreAllMocks();
		setProjectDir(originalProjectDir);
		await removeWithRetries(projectDir);
	});

	test("reconnects MCP servers, rebinds tools, and clears stale prompt commands", async () => {
		const { mcpManager, session, mcpTools, showStatus, showError } = await reloadPlugins(projectDir);

		expect(mcpManager.disconnectAll).toHaveBeenCalledTimes(1);
		expect(mcpManager.discoverAndConnect).toHaveBeenCalledTimes(1);
		expect(session.refreshMCPTools.mock.calls).toEqual([[mcpTools]]);
		expect(session.setMCPPromptCommands.mock.calls).toEqual([[[]]]);
		expect(showStatus).toHaveBeenCalledTimes(1);
		const status = showStatus.mock.calls[0]?.[0];
		expect(status).toContain("Reloaded; the model already has the current context.");
		expect(showError).not.toHaveBeenCalled();
	});

<<<<<<< HEAD
	test("releases the extension title before restart and refreshes commands afterward", async () => {
		const steps: string[] = [];
		const release = vi.spyOn(terminalTitle, "setExtensionTerminalTitle").mockImplementation(title => {
			if (title === "") steps.push("released title");
		});
		const reloadExtensions = vi.fn(async (beforeStart?: () => void) => {
			beforeStart?.();
			steps.push("started extensions");
			return null;
		});
		const { refreshSlashCommandState, session, mcpTools } = await reloadPlugins(projectDir, {}, reloadExtensions);
		expect(session.refreshMCPTools.mock.calls).toEqual([[mcpTools]]);
		expect(steps).toEqual(["released title", "started extensions"]);
		expect(release).toHaveBeenCalledTimes(1);
		expect(refreshSlashCommandState.mock.invocationCallOrder[0]).toBeGreaterThan(
			reloadExtensions.mock.invocationCallOrder[0]!,
=======
	test("reports the reloaded surfaces and that extension hooks/tools need a restart", async () => {
		const { ctx, showStatus } = createFakeCtx(projectDir);
		const runtime: TuiSlashCommandRuntime = { ctx };

		await executeBuiltinSlashCommand("/reload-plugins", runtime);

		expect(showStatus).toHaveBeenCalledTimes(1);
		const status = showStatus.mock.calls[0]?.[0];
		expect(status).toContain("skills, slash commands, task agents, and MCP servers");
		expect(status).toContain("Extension hooks and tools are unchanged; restart omp");
	});

	test("honors mcp.enableProjectConfig=false so opted-out project servers are not started on reload", async () => {
		const { ctx, mcpManager } = createFakeCtx(projectDir, { "mcp.enableProjectConfig": false });
		const runtime: TuiSlashCommandRuntime = { ctx };

		await executeBuiltinSlashCommand("/reload-plugins", runtime);

		expect(mcpManager.discoverAndConnect).toHaveBeenCalledTimes(1);
		expect(mcpManager.discoverAndConnect).toHaveBeenCalledWith(
			expect.objectContaining({ enableProjectConfig: false }),
>>>>>>> e5fe7c80e0 (fix(coding-agent): reported actual scope of /reload-plugins)
		);
	});

	test("honors mcp.enableProjectConfig=false so opted-out project servers are not started on reload", async () => {
		const { mcpManager } = await reloadPlugins(projectDir, { "mcp.enableProjectConfig": false });

		expect(mcpManager.discoverAndConnect.mock.calls).toEqual([
			[expect.objectContaining({ enableProjectConfig: false })],
		]);
	});

	test("republishes edited agents to an existing task tool", async () => {
		const agentFile = path.join(projectDir, ".omp", "agents", "reload-agent.md");
		const agent = (description: string) =>
			`---\nname: reload-agent\ndescription: ${description}\n---\nReload agent.\n`;
		await Bun.write(agentFile, agent("VERSION_ONE"));
		const taskTool = await TaskTool.create({
			cwd: projectDir,
			hasUI: false,
			settings: Settings.isolated({}),
			effectiveExtensionRoots: () => EXTENSION_ROOTS,
			getSessionFile: () => null,
			getSessionSpawns: () => "*",
		} as unknown as ToolSession);
		expect(taskTool.description).toContain("VERSION_ONE");

		await Bun.write(agentFile, agent("VERSION_TWO"));
		await reloadPlugins(projectDir);

		expect(taskTool.description).toContain("VERSION_TWO");
		expect(taskTool.description).not.toContain("VERSION_ONE");
	});
});
