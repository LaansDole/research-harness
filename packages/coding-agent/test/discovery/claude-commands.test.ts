<<<<<<< HEAD
import { describe, expect, test } from "bun:test";
=======
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
import * as path from "node:path";
import { type SlashCommand, slashCommandCapability } from "@oh-my-pi/pi-coding-agent/capability/slash-command";
import { loadCapability } from "@oh-my-pi/pi-coding-agent/discovery";
import { useDiscoveryDirs, writeFile } from "../helpers/tcodingagen30-discovery-builtin";

describe("Claude Code slash command discovery", () => {
<<<<<<< HEAD
	const dirs = useDiscoveryDirs("omp-claude-commands-");

	test("names subdirectory commands by namespace and basename, keeping root commands ahead of nested duplicates", async () => {
		const commands = path.join(dirs.project, ".claude", "commands");
		writeFile(path.join(commands, "apply.md"), "Root apply prompt\n");
		writeFile(path.join(commands, "agent", "apply.md"), "Nested apply prompt\n");
		writeFile(path.join(commands, "opsx", "review.md"), "Review prompt\n");
=======
	let root = "";
	let project = "";

	beforeEach(async () => {
		clearFsCache();
		resetSettingsForTest();
		root = await fs.mkdtemp(path.join(os.tmpdir(), "omp-claude-commands-"));
		project = path.join(root, "project");
		await fs.mkdir(path.join(project, ".git"), { recursive: true });
	});

	afterEach(async () => {
		clearFsCache();
		resetSettingsForTest();
		await removeWithRetries(root);
	});

	test("loads subdirectory commands under both basename and namespace names", async () => {
		await writeFile(path.join(project, ".claude", "commands", "triage.md"), "Triage prompt\n");
		await writeFile(path.join(project, ".claude", "commands", "opsx", "apply.md"), "Apply prompt\n");
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)

		const result = await loadCapability<SlashCommand>(slashCommandCapability.id, {
			cwd: dirs.project,
			providers: ["claude"],
		});
		const byName = (name: string) => result.items.find(command => command.name === name);

		expect(result.warnings).toEqual([]);
<<<<<<< HEAD
		expect(byName("apply")).toMatchObject({ path: path.join(commands, "apply.md"), content: "Root apply prompt\n" });
		expect(byName("agent:apply")).toMatchObject({
			path: path.join(commands, "agent", "apply.md"),
			content: "Nested apply prompt\n",
		});
		expect(byName("review")?.path).toBe(path.join(commands, "opsx", "review.md"));
		expect(byName("opsx:review")?.path).toBe(path.join(commands, "opsx", "review.md"));
=======
		expect(names).toContain("triage");
		expect(names).toContain("apply");
		expect(names).toContain("opsx:apply");
	});

	test("keeps root commands ahead of nested basename duplicates", async () => {
		const rootApply = path.join(project, ".claude", "commands", "apply.md");
		const nestedApply = path.join(project, ".claude", "commands", "agent", "apply.md");
		await writeFile(rootApply, "Root apply prompt\n");
		await writeFile(nestedApply, "Nested apply prompt\n");

		const result = await loadCapability<SlashCommand>(slashCommandCapability.id, {
			cwd: project,
			providers: ["claude"],
		});
		const apply = result.items.find(command => command.name === "apply");
		const agentApply = result.items.find(command => command.name === "agent:apply");

		expect(result.warnings).toEqual([]);
		expect(apply?.path).toBe(rootApply);
		expect(apply?.content).toBe("Root apply prompt\n");
		expect(agentApply?.path).toBe(nestedApply);
		expect(agentApply?.content).toBe("Nested apply prompt\n");
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});
});
