import { describe, expect, test, vi } from "bun:test";
import * as path from "node:path";
<<<<<<< HEAD
import { loadCapability } from "@oh-my-pi/pi-coding-agent/capability";
import type { MCPServer } from "@oh-my-pi/pi-coding-agent/capability/mcp";
=======
import { clearCache as clearFsCache } from "@oh-my-pi/pi-coding-agent/capability/fs";
import { enableProvider, loadCapability } from "@oh-my-pi/pi-coding-agent/capability";
import {
	clearClaudePluginRootsCache,
	listClaudePluginRoots,
	parseClaudePluginsRegistry,
} from "@oh-my-pi/pi-coding-agent/discovery/helpers";
<<<<<<< HEAD
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
=======
import type { MCPServer } from "@oh-my-pi/pi-coding-agent/capability/mcp";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import type { Skill } from "@oh-my-pi/pi-coding-agent/capability/skill";
import { listClaudePluginRoots, parseClaudePluginsRegistry } from "@oh-my-pi/pi-coding-agent/discovery/helpers";
import { loadSkillPromptBody, loadSkills } from "@oh-my-pi/pi-coding-agent/extensibility/skills";
import { loadSlashCommands } from "@oh-my-pi/pi-coding-agent/extensibility/slash-commands";
<<<<<<< HEAD
<<<<<<< HEAD
import { logger } from "@oh-my-pi/pi-utils";
=======
import { __resetDirsFromEnvForTests, logger, removeWithRetries, setAgentDir } from "@oh-my-pi/pi-utils";
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
=======
import { __resetDirsFromEnvForTests, getPluginsDir, logger, removeWithRetries, setAgentDir } from "@oh-my-pi/pi-utils";
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
import "@oh-my-pi/pi-coding-agent/discovery/claude-plugins";
import {
	clearDiscoveryCaches,
	skillMd,
	useTempHome,
	writeFiles,
	writeRegistry,
} from "../helpers/tcodingagen30-discovery-plugins";

// Concatenation avoids the noTemplateCurlyInString lint on literal placeholder names.
const CLAUDE_ROOT = "$" + "{CLAUDE_PLUGIN_ROOT}";
const OMP_ROOT = "$" + "{OMP_PLUGIN_ROOT}";

test.each([
	"not json",
	JSON.stringify({ plugins: {} }),
	JSON.stringify({ version: 2 }),
	'{"version":2,"plugins":null}',
])("parseClaudePluginsRegistry rejects %s", content => {
	expect(parseClaudePluginsRegistry(content)).toBeNull();
});

describe("listClaudePluginRoots", () => {
<<<<<<< HEAD
	const ctx = useTempHome("claude-plugins-test-");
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
		restoreEnvValue("HOME", originalHome);
		restoreEnvValue("OMP_PROFILE", originalOmpProfileEnv);
		restoreEnvValue("PI_PROFILE", originalPiProfileEnv);
		restoreEnvValue("PI_CODING_AGENT_DIR", originalAgentDirEnv);
		enableProvider("claude-plugins");
		__resetDirsFromEnvForTests();
		await removeWithRetries(tempDir);
		await removeWithRetries(testAgentDir);
	});
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)

	test("returns empty roots when no registry file exists", async () => {
		expect(await listClaudePluginRoots(ctx.home)).toEqual({ roots: [], warnings: [] });
	});

<<<<<<< HEAD
	test("logs registry warnings once per cached computation, including concurrent callers", async () => {
		const registryPath = path.join(ctx.home, ".omp", "plugins", "installed_plugins.json");
		await Bun.write(registryPath, "not json");
=======
	test("logs registry warnings once per cached computation", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });
		const registryPath = path.join(pluginsDir, "installed_plugins.json");
		await fs.writeFile(registryPath, "not json");
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		const warnSpy = vi.spyOn(logger, "warn").mockImplementation(() => {});

		const results = await Promise.all([1, 2, 3].map(() => listClaudePluginRoots(ctx.home)));
		const later = await listClaudePluginRoots(ctx.home);

<<<<<<< HEAD
=======
		expect(first.warnings).toEqual([`Failed to parse OMP plugin registry: ${registryPath}`]);
		expect(second).toBe(first);
		expect(warnSpy.mock.calls.filter(([message]) => message === first.warnings[0])).toHaveLength(1);
	});

	test("logs registry warnings once for concurrent callers", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });
		const registryPath = path.join(pluginsDir, "installed_plugins.json");
		await fs.writeFile(registryPath, "not json");
		const warnSpy = vi.spyOn(logger, "warn").mockImplementation(() => {});

		const results = await Promise.all([
			listClaudePluginRoots(tempDir),
			listClaudePluginRoots(tempDir),
			listClaudePluginRoots(tempDir),
		]);

>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		const message = `Failed to parse OMP plugin registry: ${registryPath}`;
		for (const result of results) expect(result.warnings).toEqual([message]);
		expect(later).toBe(results[0]);
		expect(warnSpy.mock.calls.filter(([m]) => m === message)).toHaveLength(1);
	});

<<<<<<< HEAD
	test("parses every entry per plugin ID, defaults scope, and warns on malformed entries", async () => {
		await writeRegistry(ctx.home, {
			"multi@market": [
				{ scope: "user", installPath: "/path/to/v2", version: "2.0.0" },
				{ scope: "project", installPath: "/path/to/v1", version: "1.0.0" },
			],
			"no-scope@market": [{ installPath: "/path/to/no-scope", version: "1.0.0" }],
			"invalid-no-at-symbol": "/path/to/invalid",
			"no-path@market": [{ scope: "user", version: "1.0.0" }],
=======
	test("parses plugin with user scope", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				"test-plugin@test-market": [
					{
						scope: "user",
						installPath: "/path/to/test-plugin",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		const result = await listClaudePluginRoots(tempDir);
		expect(result.roots).toHaveLength(1);
		expect(result.roots[0]).toEqual({
			id: "test-plugin@test-market",
			marketplace: "test-market",
			plugin: "test-plugin",
			version: "1.0.0",
			path: "/path/to/test-plugin",
			scope: "user",
			origin: "omp",
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		});

<<<<<<< HEAD
		const { roots, warnings } = await listClaudePluginRoots(ctx.home, ctx.home);
		expect(roots).toEqual([
			{
				id: "multi@market",
				marketplace: "market",
				plugin: "multi",
				version: "2.0.0",
				path: "/path/to/v2",
				scope: "user",
				origin: "omp",
			},
			expect.objectContaining({ id: "multi@market", version: "1.0.0", scope: "project" }),
			expect.objectContaining({ id: "no-scope@market", scope: "user" }),
		]);
		expect(warnings).toHaveLength(2);
		expect(warnings.some(w => w.includes("Invalid plugin ID format"))).toBe(true);
		expect(warnings.some(w => w.includes("has no installPath"))).toBe(true);
	});

	test("caches results per home until the cache is cleared", async () => {
		const otherHome = path.join(ctx.home, "other-home");
		await writeRegistry(ctx.home, { "cached@market": "/path/to/cached" });
		await writeRegistry(otherHome, { "other@market": "/path/to/other" });

		expect((await listClaudePluginRoots(ctx.home)).roots).toHaveLength(1);
		expect((await listClaudePluginRoots(otherHome)).roots.map(root => root.id)).toEqual(["other@market"]);

		await writeRegistry(ctx.home, { "cached@market": "/path/to/cached", "new@market": "/path/to/new" });
		expect((await listClaudePluginRoots(ctx.home)).roots).toHaveLength(1);

		clearDiscoveryCaches();
		expect((await listClaudePluginRoots(ctx.home)).roots).toHaveLength(2);
=======
	test("handles multiple entries per plugin ID", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				"multi-plugin@market": [
					{
						scope: "user",
						installPath: "/path/to/v2",
						version: "2.0.0",
						installedAt: "2025-01-02T00:00:00Z",
						lastUpdated: "2025-01-02T00:00:00Z",
					},
					{
						scope: "project",
						installPath: "/path/to/v1",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		const result = await listClaudePluginRoots(tempDir, tempDir);
		// Should return both entries, not just the first one
		expect(result.roots).toHaveLength(2);
		expect(result.roots[0].version).toBe("2.0.0");
		expect(result.roots[0].scope).toBe("user");
		expect(result.roots[1].version).toBe("1.0.0");
		expect(result.roots[1].scope).toBe("project");
	});

	test("warns on invalid plugin ID format", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				"invalid-no-at-symbol": [
					{
						scope: "user",
						installPath: "/path/to/invalid",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		const result = await listClaudePluginRoots(tempDir);
		expect(result.roots).toHaveLength(0);
		expect(result.warnings).toHaveLength(1);
		expect(result.warnings[0]).toContain("Invalid plugin ID format");
	});

	test("warns on entry without installPath", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				"no-path@market": [
					{
						scope: "user",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		const result = await listClaudePluginRoots(tempDir);
		expect(result.roots).toHaveLength(0);
		expect(result.warnings).toHaveLength(1);
		expect(result.warnings[0]).toContain("has no installPath");
	});

	test("caches results for same home directory", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry: {
			version: number;
			plugins: Record<
				string,
				Array<{ scope: string; installPath: string; version: string; installedAt: string; lastUpdated: string }>
			>;
		} = {
			version: 2,
			plugins: {
				"cached-plugin@market": [
					{
						scope: "user",
						installPath: "/path/to/cached",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		// First call
		const result1 = await listClaudePluginRoots(tempDir);
		expect(result1.roots).toHaveLength(1);

		// Modify the file
		registry.plugins["new-plugin@market"] = [
			{
				scope: "user",
				installPath: "/path/to/new",
				version: "1.0.0",
				installedAt: "2025-01-01T00:00:00Z",
				lastUpdated: "2025-01-01T00:00:00Z",
			},
		];
		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		// Second call should return cached result (still 1 plugin)
		const result2 = await listClaudePluginRoots(tempDir);
		expect(result2.roots).toHaveLength(1);

		// After clearing cache, should see new plugin
		clearClaudePluginRootsCache();
		clearFsCache(); // Also clear fs cache so the file is re-read
		const result3 = await listClaudePluginRoots(tempDir);
		expect(result3.roots).toHaveLength(2);
	});

	test("isolates cached plugin roots by home", async () => {
		const firstHome = path.join(tempDir, "first-home");
		const secondHome = path.join(tempDir, "second-home");
		for (const [home, pluginId] of [
			[firstHome, "first@market"],
			[secondHome, "second@market"],
		] as const) {
			const pluginsDir = path.join(home, ".omp", "plugins");
			await fs.mkdir(pluginsDir, { recursive: true });
			await fs.writeFile(
				path.join(pluginsDir, "installed_plugins.json"),
				JSON.stringify({
					version: 2,
					plugins: {
						[pluginId]: [
							{
								scope: "user",
								installPath: `/path/to/${pluginId.split("@")[0]}`,
								version: "1.0.0",
							},
						],
					},
				}),
			);
		}

		const first = await listClaudePluginRoots(firstHome);
		const second = await listClaudePluginRoots(secondHome);

		expect(first.roots.map(root => root.id)).toEqual(["first@market"]);
		expect(second.roots.map(root => root.id)).toEqual(["second@market"]);
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});

	test("derives the namespace from the plugin name, not the Claude cache version segment (#12151)", async () => {
		// Claude Code's cache keeps `<marketplace>/<plugin>/<version>/skills/...`; deriving the
		// namespace from the segment owning `skills/` would collide both plugins on "1-0-0".
		const marketRoot = path.join(ctx.home, ".claude", "plugins", "cache", "test-market");
		const pluginA = path.join(marketRoot, "plugin-a", "1.0.0");
		const pluginB = path.join(marketRoot, "plugin-b", "1.0.0");
		await writeFiles(marketRoot, {
			"plugin-a/1.0.0/skills/shared-skill/SKILL.md": skillMd("name: shared-skill\ndescription: A"),
			"plugin-b/1.0.0/skills/shared-skill/SKILL.md": skillMd("name: shared-skill\ndescription: B"),
		});
		await writeRegistry(ctx.home, { "plugin-a@test-market": pluginA, "plugin-b@test-market": pluginB });

		const { skills, warnings } = await loadSkills({ cwd: ctx.home });
		const names = skills
			.map(skill => skill.name)
			.filter(name => name === "shared-skill" || name.endsWith("/shared-skill"))
			.sort();
		expect(names).toEqual(["plugin-b/shared-skill", "shared-skill"]);
		expect(warnings.some(warning => warning.message.includes("1-0-0"))).toBe(false);
	});

	test("ignores Claude Code's own plugin registry", async () => {
<<<<<<< HEAD
		const ompPlugin = path.join(ctx.home, "plugins", "omp-owned");
		const claudePlugin = path.join(ctx.home, "plugins", "claude-owned");
		await writeFiles(ctx.home, {
			"plugins/omp-owned/skills/omp-demo/SKILL.md": skillMd("name: omp-demo\ndescription: OMP skill"),
			"plugins/claude-owned/skills/claude-demo/SKILL.md": skillMd("name: claude-demo\ndescription: Claude skill"),
			".claude/plugins/installed_plugins.json": JSON.stringify({
				version: 2,
				plugins: { "claude-owned@market": [{ scope: "user", installPath: claudePlugin, version: "1.0.0" }] },
			}),
=======
		const ompPluginPath = path.join(tempDir, "plugins", "omp-owned");
		const claudePluginPath = path.join(tempDir, "plugins", "claude-owned");
		const ompRegistryPath = path.join(tempDir, ".omp", "plugins", "installed_plugins.json");
		const claudeRegistryPath = path.join(tempDir, ".claude", "plugins", "installed_plugins.json");
		await Promise.all([
			fs.mkdir(path.join(ompPluginPath, "skills", "omp-demo"), { recursive: true }),
			fs.mkdir(path.join(claudePluginPath, "skills", "claude-demo"), { recursive: true }),
			fs.mkdir(path.dirname(ompRegistryPath), { recursive: true }),
			fs.mkdir(path.dirname(claudeRegistryPath), { recursive: true }),
		]);
		await Promise.all([
			fs.writeFile(
				path.join(ompPluginPath, "skills", "omp-demo", "SKILL.md"),
				"---\nname: omp-demo\ndescription: OMP skill\n---\nBody\n",
			),
			fs.writeFile(
				path.join(claudePluginPath, "skills", "claude-demo", "SKILL.md"),
				"---\nname: claude-demo\ndescription: Claude skill\n---\nBody\n",
			),
			fs.writeFile(
				ompRegistryPath,
				JSON.stringify({
					version: 2,
					plugins: {
						"omp-owned@market": [{ scope: "user", installPath: ompPluginPath, version: "1.0.0" }],
					},
				}),
			),
			fs.writeFile(
				claudeRegistryPath,
				JSON.stringify({
					version: 2,
					plugins: {
						"claude-owned@market": [{ scope: "user", installPath: claudePluginPath, version: "1.0.0" }],
					},
				}),
			),
		]);

		const roots = await listClaudePluginRoots(tempDir, tempDir);
		expect(roots.roots.map(root => root.id)).toEqual(["omp-owned@market"]);

		const result = await loadCapability<Skill>("skills", { cwd: tempDir });
		expect(result.all.find(skill => skill.name === "omp-demo")?._source.provider).toBe("claude-plugins");
		expect(result.all.find(skill => skill.name === "claude-demo")).toBeUndefined();
	});

	for (const catalogDir of [".claude-plugin", ".omp-plugin"]) {
		test(`marketplace-root ${catalogDir} entry limits shared skills to declared paths`, async () => {
			const pluginPath = path.join(tempDir, "plugins", "anthropic-skills");
			const registryPath = path.join(tempDir, ".omp", "plugins", "installed_plugins.json");
			await Promise.all([
				fs.mkdir(path.join(pluginPath, "skills", "xlsx"), { recursive: true }),
				fs.mkdir(path.join(pluginPath, "skills", "skill-creator"), { recursive: true }),
				fs.mkdir(path.dirname(registryPath), { recursive: true }),
				fs.mkdir(path.join(pluginPath, catalogDir), { recursive: true }),
			]);
			await Promise.all([
				fs.writeFile(
					path.join(pluginPath, "skills", "xlsx", "SKILL.md"),
					"---\nname: xlsx\ndescription: Spreadsheet skill\n---\nBody\n",
				),
				fs.writeFile(
					path.join(pluginPath, "skills", "skill-creator", "SKILL.md"),
					"---\nname: skill-creator\ndescription: Skill creation skill\n---\nBody\n",
				),
				fs.writeFile(
					path.join(pluginPath, catalogDir, "marketplace.json"),
					JSON.stringify({
						name: "anthropic-agent-skills",
						owner: { name: "Anthropic" },
						plugins: [
							{
								name: "document-skills",
								source: "./",
								strict: false,
								skills: ["./skills/xlsx"],
							},
							{
								name: "example-skills",
								source: "./",
								strict: false,
								skills: ["./skills/skill-creator"],
							},
						],
					}),
				),
				fs.writeFile(
					registryPath,
					JSON.stringify({
						version: 2,
						plugins: {
							"document-skills@anthropic-agent-skills": [
								{ scope: "user", installPath: pluginPath, version: "1.0.0" },
							],
						},
					}),
				),
			]);

			const result = await loadCapability<Skill>("skills", { cwd: tempDir });

			expect(result.all.find(skill => skill.name === "xlsx")).toBeDefined();
			expect(result.all.find(skill => skill.name === "skill-creator")).toBeUndefined();
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		});
		await writeRegistry(ctx.home, { "omp-owned@market": ompPlugin });

<<<<<<< HEAD
		expect((await listClaudePluginRoots(ctx.home, ctx.home)).roots.map(root => root.id)).toEqual([
			"omp-owned@market",
		]);
		const skills = await loadCapability<Skill>("skills", { cwd: ctx.home });
		expect(skills.all.find(skill => skill.name === "omp-demo")?._source.provider).toBe("claude-plugins");
		expect(skills.all.find(skill => skill.name === "claude-demo")).toBeUndefined();
=======
	test("defaults scope to user when not specified", async () => {
		const pluginsDir = path.join(tempDir, ".omp", "plugins");
		await fs.mkdir(pluginsDir, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				"no-scope@market": [
					{
						installPath: "/path/to/no-scope",
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};

		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));

		const result = await listClaudePluginRoots(tempDir);
		expect(result.roots).toHaveLength(1);
		expect(result.roots[0].scope).toBe("user");
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});

	test.each([".claude-plugin", ".omp-plugin"])(
		"marketplace-root %s entry limits shared skills to declared paths",
		async catalogDir => {
			const pluginPath = path.join(ctx.home, "plugins", "anthropic-skills");
			await writeFiles(pluginPath, {
				"skills/xlsx/SKILL.md": skillMd("name: xlsx\ndescription: Spreadsheet skill"),
				"skills/skill-creator/SKILL.md": skillMd("name: skill-creator\ndescription: Skill creation skill"),
				[`${catalogDir}/marketplace.json`]: JSON.stringify({
					name: "anthropic-agent-skills",
					owner: { name: "Anthropic" },
					plugins: [
						{ name: "document-skills", source: "./", strict: false, skills: ["./skills/xlsx"] },
						{ name: "example-skills", source: "./", strict: false, skills: ["./skills/skill-creator"] },
					],
				}),
			});
			await writeRegistry(ctx.home, { "document-skills@anthropic-agent-skills": pluginPath });

			const skills = (await loadCapability<Skill>("skills", { cwd: ctx.home })).all;
			expect(skills.filter(s => s.name === "xlsx" || s.name === "skill-creator").map(s => s.name)).toEqual(["xlsx"]);
		},
	);

	// oxlint-disable-next-line no-template-curly-in-string -- literal plugin variable under test
	test("substitutes ${CLAUDE_PLUGIN_ROOT} in plugin skill and command Markdown bodies (#20165)", async () => {
		// Claude Code resolves the variables anywhere in skill/command/agent bodies so plugins
		// can reference bundled scripts (the variables are not exported to the bash tool).
		const pluginPath = path.join(ctx.home, "plugins", "var-plugin");
		await writeFiles(pluginPath, {
			"skills/var-skill/SKILL.md": skillMd(
				"name: var-skill\ndescription: Uses the plugin root.",
				`Run \`python3 "${CLAUDE_ROOT}/scripts/x.py"\`.`,
			),
			"commands/var-cmd.md": `Read ${CLAUDE_ROOT}/shared/notes.md, then run ${OMP_ROOT}/scripts/y.sh.\n`,
		});
		await writeRegistry(ctx.home, { "var-plugin@test-market": pluginPath });

		const { skills } = await loadSkills({ cwd: ctx.home });
		const skill = skills.find(s => s.name === "var-skill");
		if (!skill) throw new Error("var-skill not discovered");
		expect(skill.pluginRoot).toBe(pluginPath);
		// `/skill:` expansion re-reads the body from disk; substitution must happen there too.
		expect(await loadSkillPromptBody(skill)).toBe(`Run \`python3 "${pluginPath}/scripts/x.py"\`.`);

		const commands = await loadSlashCommands({ cwd: ctx.home });
		expect(commands.find(c => c.name === "var-plugin:var-cmd")?.content).toBe(
			`Read ${pluginPath}/shared/notes.md, then run ${pluginPath}/scripts/y.sh.\n`,
		);
	});

	test.each([false, true])("plugin-root SKILL.md with absent skills/ (explicit path: %s)", async declared => {
		const pluginPath = path.join(ctx.home, "plugins", "db");
		await writeFiles(pluginPath, {
			"SKILL.md": skillMd("name: db\ndescription: Database router."),
			"reference/nested/SKILL.md": skillMd("name: nested\ndescription: Not a skill."),
			...(declared ? { ".claude-plugin/plugin.json": JSON.stringify({ skills: "./skills" }) } : {}),
		});
		await writeRegistry(ctx.home, { "db@test-market": pluginPath });

		const { skills } = await loadSkills({ cwd: ctx.home });
		expect(skills.filter(s => s.pluginRoot === pluginPath).map(s => s.name)).toEqual(declared ? [] : ["db"]);
	});

	test("flat .mcp.json shape (top-level keys are server names) registers stdio and http servers", async () => {
		const plugins: Record<string, unknown> = {
			context7: { context7: { command: "npx", args: ["-y", "@upstash/context7-mcp"] } },
			gitlab: { gitlab: { url: "https://gitlab.com/mcp", type: "http" } },
			mixed: { good: { command: "npx" }, bad: { description: "missing command and url" } },
		};
		const registry: Record<string, string> = {};
		for (const id in plugins) {
			const pluginPath = path.join(ctx.home, "plugins", id);
			await Bun.write(path.join(pluginPath, ".mcp.json"), JSON.stringify(plugins[id]));
			registry[`${id}@claude-plugins-official`] = pluginPath;
		}
		await writeRegistry(ctx.home, registry);

		const servers = (await loadCapability<MCPServer>("mcps", { cwd: ctx.home })).all;
		const find = (name: string) => servers.find(s => s.name === name);
		expect(find("context7:context7")).toMatchObject({ command: "npx", args: ["-y", "@upstash/context7-mcp"] });
		expect(find("gitlab:gitlab")).toMatchObject({ url: "https://gitlab.com/mcp", transport: "http" });
		expect(find("mixed:good")).toBeDefined();
		expect(find("mixed:bad")).toBeUndefined();
	});
});

describe("claude-plugins flat .mcp.json shape", () => {
	let tempDir: string;
	let originalHome: string | undefined;

	beforeEach(async () => {
		clearClaudePluginRootsCache();
		clearFsCache();
		originalHome = process.env.HOME;
		tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "claude-plugins-flat-mcp-"));
		process.env.HOME = tempDir;
		vi.spyOn(os, "homedir").mockReturnValue(tempDir);
	});

	afterEach(async () => {
		clearClaudePluginRootsCache();
		clearFsCache();
		vi.restoreAllMocks();
		restoreEnvValue("HOME", originalHome);
		await removeWithRetries(tempDir);
	});

	async function setupPlugin(pluginId: string, mcpJson: unknown): Promise<void> {
		const pluginsDir = getPluginsDir(tempDir);
		const pluginPath = path.join(tempDir, "plugins", pluginId);
		await fs.mkdir(pluginsDir, { recursive: true });
		await fs.mkdir(pluginPath, { recursive: true });

		const registry = {
			version: 2,
			plugins: {
				[`${pluginId}@claude-plugins-official`]: [
					{
						scope: "user",
						installPath: pluginPath,
						version: "1.0.0",
						installedAt: "2025-01-01T00:00:00Z",
						lastUpdated: "2025-01-01T00:00:00Z",
					},
				],
			},
		};
		await fs.writeFile(path.join(pluginsDir, "installed_plugins.json"), JSON.stringify(registry));
		await fs.writeFile(path.join(pluginPath, ".mcp.json"), JSON.stringify(mcpJson));
	}

	test("flat shape (top-level keys are server names) registers servers", async () => {
		await setupPlugin("context7", {
			context7: { command: "npx", args: ["-y", "@upstash/context7-mcp"] },
		});

		const result = await loadCapability<MCPServer>("mcps", { cwd: tempDir });
		const found = result.all.find(s => s.name === "context7:context7");
		expect(found).toBeDefined();
		expect(found?.command).toBe("npx");
		expect(found?.args).toEqual(["-y", "@upstash/context7-mcp"]);
	});

	test("flat shape with HTTP transport (url) registers", async () => {
		await setupPlugin("gitlab", {
			gitlab: { url: "https://gitlab.com/mcp", type: "http" },
		});

		const result = await loadCapability<MCPServer>("mcps", { cwd: tempDir });
		const found = result.all.find(s => s.name === "gitlab:gitlab");
		expect(found).toBeDefined();
		expect(found?.url).toBe("https://gitlab.com/mcp");
		expect(found?.transport).toBe("http");
	});

	test("flat shape skips entries without command/url", async () => {
		await setupPlugin("mixed", {
			good: { command: "npx" },
			bad: { description: "missing command and url" },
		});

		const result = await loadCapability<MCPServer>("mcps", { cwd: tempDir });
		expect(result.all.find(s => s.name === "mixed:good")).toBeDefined();
		expect(result.all.find(s => s.name === "mixed:bad")).toBeUndefined();
	});
});
