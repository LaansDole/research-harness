import { afterEach, describe, expect, test } from "bun:test";
import * as os from "node:os";
import * as path from "node:path";
import { getConfigDirs } from "@oh-my-pi/pi-coding-agent/config";
import { resolveClaudePaths } from "@oh-my-pi/pi-coding-agent/config/claude-paths";
import { __resetDirsFromEnvForTests } from "@oh-my-pi/pi-utils";
import { restoreEnvValue } from "../helpers/settings-test-state";

const ENV_KEYS = ["PI_CONFIG_DIR", "PI_CODING_AGENT_DIR", "OMP_PROFILE", "PI_PROFILE", "CLAUDE_CONFIG_DIR"];
const original = new Map(ENV_KEYS.map(key => [key, process.env[key]]));

afterEach(() => {
	for (const [key, value] of original) restoreEnvValue(key, value);
	__resetDirsFromEnvForTests();
});

describe("getConfigDirs user base", () => {
	const agentDir = path.resolve(os.tmpdir(), "omp-custom-agent-dir");

	test.each<[Record<string, string>, string, string]>([
		[{ PI_CONFIG_DIR: ".config/omp" }, "commands", path.resolve(os.homedir(), ".config/omp", "agent", "commands")],
		// #18684: `omp agents unpack` writes to $PI_CODING_AGENT_DIR/agents; discovery must read there too.
		[{ PI_CODING_AGENT_DIR: agentDir }, "agents", path.join(agentDir, "agents")],
	])("env %p puts the %s user dir at %s", (env, subdir, expected) => {
		// Apply directory env the way process startup does: set env, then rebuild the resolver.
		for (const key of ENV_KEYS) restoreEnvValue(key, env[key]);
		__resetDirsFromEnvForTests();
<<<<<<< HEAD
		expect(getConfigDirs(subdir, { project: false })[0]).toEqual({ path: expected, level: "user" });
=======
	});

	/** Applies directory env the way process startup does: set env, then rebuild the resolver. */
	function startWith(env: { PI_CONFIG_DIR?: string; PI_CODING_AGENT_DIR?: string }): void {
		restoreEnvValue("PI_CONFIG_DIR", env.PI_CONFIG_DIR);
		restoreEnvValue("PI_CODING_AGENT_DIR", env.PI_CODING_AGENT_DIR);
		restoreEnvValue("OMP_PROFILE", undefined);
		restoreEnvValue("PI_PROFILE", undefined);
		__resetDirsFromEnvForTests();
	}

	test("getConfigDirs respects PI_CONFIG_DIR for user base", () => {
		startWith({ PI_CONFIG_DIR: ".config/omp" });
		const result = getConfigDirs("commands", { project: false });
		const expected = path.resolve(path.join(os.homedir(), ".config/omp", "agent", "commands"));
		expect(result[0]).toEqual({ path: expected, level: "user" });
	});

	// #18684: `omp agents unpack` writes to $PI_CODING_AGENT_DIR/agents; user agent
	// discovery and the agents hub must read and save under the same dir.
	test("getConfigDirs places the native user base at PI_CODING_AGENT_DIR", () => {
		const agentDir = path.resolve(os.tmpdir(), "omp-custom-agent-dir");
		startWith({ PI_CODING_AGENT_DIR: agentDir });
		const result = getConfigDirs("agents", { project: false });
		expect(result[0]).toEqual({ path: path.join(agentDir, "agents"), level: "user" });
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});
});

describe("CLAUDE_CONFIG_DIR", () => {
<<<<<<< HEAD
	test("relocates the Claude config dir and .claude.json together", () => {
		process.env.CLAUDE_CONFIG_DIR = "./fixtures/claude-home";
		const root = path.resolve("./fixtures/claude-home");
		expect(resolveClaudePaths("/home/tester")).toEqual({
			configDir: root,
			configFile: path.join(root, ".claude.json"),
=======
	const original = process.env.CLAUDE_CONFIG_DIR;
	afterEach(() => {
		if (original === undefined) {
			delete process.env.CLAUDE_CONFIG_DIR;
		} else {
			process.env.CLAUDE_CONFIG_DIR = original;
		}
	});

	test("relocates the Claude config dir and .claude.json together", () => {
		process.env.CLAUDE_CONFIG_DIR = "./fixtures/claude-home";
		const expectedRoot = path.resolve("./fixtures/claude-home");

		expect(resolveClaudePaths("/home/tester")).toEqual({
			configDir: expectedRoot,
			configFile: path.join(expectedRoot, ".claude.json"),
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		});
	});

	test("keeps the legacy split paths when the override is unset", () => {
		restoreEnvValue("CLAUDE_CONFIG_DIR", undefined);
		expect(resolveClaudePaths("/home/tester")).toEqual({
			configDir: path.join("/home/tester", ".claude"),
			configFile: path.join("/home/tester", ".claude.json"),
		});
	});
});
