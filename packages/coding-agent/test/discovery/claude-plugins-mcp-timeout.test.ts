import { describe, expect, test, vi } from "bun:test";
import * as path from "node:path";
import { loadCapability } from "@oh-my-pi/pi-coding-agent/capability";
import type { MCPServer } from "@oh-my-pi/pi-coding-agent/capability/mcp";
import { loadAllMCPConfigs } from "@oh-my-pi/pi-coding-agent/mcp/config";
import { logger } from "@oh-my-pi/pi-utils";
import "@oh-my-pi/pi-coding-agent/discovery/claude-plugins";
import { useTempHome, writeRegistry } from "../helpers/tcodingagen30-discovery-plugins";

describe("Claude plugin MCP timeout compatibility", () => {
<<<<<<< HEAD
	const ctx = useTempHome("claude-plugins-timeout-");

	/** Installs one user-scope plugin whose `.mcp.json` stdio server carries `timeout` (ms). */
	async function installPluginWithTimeout(timeout: number): Promise<void> {
		const pluginPath = path.join(ctx.home, "plugins", "sap-fiori-mcp-server");
		await Bun.write(
=======
	let tempDir: string;
	let testAgentDir: string;
	let originalHome: string | undefined;
	let originalAgentDirEnv: string | undefined;
	let originalOmpProfileEnv: string | undefined;
	let originalPiProfileEnv: string | undefined;

	beforeEach(async () => {
		clearClaudePluginRootsCache();
		clearFsCache();
		originalHome = process.env.HOME;
		originalAgentDirEnv = process.env.PI_CODING_AGENT_DIR;
		originalOmpProfileEnv = process.env.OMP_PROFILE;
		originalPiProfileEnv = process.env.PI_PROFILE;
		tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "claude-plugins-test-"));
		testAgentDir = await fs.mkdtemp(path.join(os.tmpdir(), "claude-plugins-test-agent-"));
		process.env.HOME = tempDir;
		vi.spyOn(os, "homedir").mockReturnValue(tempDir);
		// Point the agent dir at a temp dir so user-scope discovery (native MCP
		// config, skills, etc.) cannot read the real ~/.omp/agent profile.
		setAgentDir(testAgentDir);
		enableProvider("claude-plugins");
	});

	afterEach(async () => {
		clearClaudePluginRootsCache();
		clearFsCache();
		vi.restoreAllMocks();
		// setAgentDir() clears the profile env vars and snapshots the agent dir,
		// so restore every env var it can touch before rebuilding the resolver.
		if (originalHome === undefined) delete process.env.HOME;
		else process.env.HOME = originalHome;
		if (originalOmpProfileEnv === undefined) delete process.env.OMP_PROFILE;
		else process.env.OMP_PROFILE = originalOmpProfileEnv;
		if (originalPiProfileEnv === undefined) delete process.env.PI_PROFILE;
		else process.env.PI_PROFILE = originalPiProfileEnv;
		if (originalAgentDirEnv === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = originalAgentDirEnv;
		__resetDirsFromEnvForTests();
		await removeWithRetries(tempDir);
		await removeWithRetries(testAgentDir);
	});

	/**
	 * Install a single user-scope marketplace plugin whose `.mcp.json` declares
	 * one stdio server carrying `timeout` (milliseconds in OMP/Claude Code).
	 * Returns the temp paths involved.
	 */
	async function installPluginWithTimeout(timeout: unknown): Promise<void> {
		const pluginPath = path.join(tempDir, "plugins", "sap-fiori-mcp-server");
		const registryPath = path.join(tempDir, ".omp", "plugins", "installed_plugins.json");
		await fs.mkdir(path.join(tempDir, ".omp", "plugins"), { recursive: true });
		await fs.mkdir(pluginPath, { recursive: true });
		await fs.writeFile(
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
			path.join(pluginPath, ".mcp.json"),
			JSON.stringify({
				mcpServers: { "fiori-mcp": { type: "stdio", timeout, command: "npx", args: ["fiori-mcp"] } },
			}),
		);
		await writeRegistry(ctx.home, { "sap-fiori-mcp-server@claude-plugins-official": pluginPath });
	}

	// Regression (#12485): SAP plugins ship `"timeout": 600`, which Claude Code ignores (<1000 is
	// invalid there). Passing it verbatim gave npx servers a 600ms budget so they never came up;
	// dropping it lets resolveMCPTimeoutMs apply OMP's default.
	test.each([
		[600, undefined, true],
		[60000, 60000, false],
	])(".mcp.json timeout %p resolves to %p (warns: %p) (#12485)", async (timeout, expected, warns) => {
		await installPluginWithTimeout(timeout);

		const result = await loadCapability<MCPServer>("mcps", { cwd: ctx.home, providers: ["claude-plugins"] });
		const server = result.items.find(i => i.name === "sap-fiori-mcp-server:fiori-mcp");
		expect(server).toBeDefined();
		expect(server?.timeout).toBe(expected);
		expect(result.warnings.some(w => w.includes("timeout"))).toBe(warns);
	});

	test("the dropped-timeout warning survives the real MCP config consumer", async () => {
		// Regression (review on #14574): loadAllMCPConfigs() is what users hit at startup.
		await installPluginWithTimeout(600);
		const warn = vi.spyOn(logger, "warn").mockImplementation(() => {});
		await loadAllMCPConfigs(ctx.home, { enableProjectConfig: false });
		expect(warn.mock.calls.some(([message]) => String(message).includes("timeout"))).toBe(true);
	});
});
