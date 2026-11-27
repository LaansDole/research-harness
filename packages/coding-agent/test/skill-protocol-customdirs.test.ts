import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { Settings } from "@oh-my-pi/pi-coding-agent/config/settings";
import {
	buildSkillPromptMessage,
	loadSkills,
	resetActiveSkillsForTests,
	type Skill,
	setActiveSkills,
} from "@oh-my-pi/pi-coding-agent/extensibility/skills";
import { parseInternalUrl } from "@oh-my-pi/pi-coding-agent/internal-urls/parse";
import { SkillProtocolHandler } from "@oh-my-pi/pi-coding-agent/internal-urls/skill-protocol";
import type { ToolSession } from "@oh-my-pi/pi-coding-agent/tools";
import { ReadTool } from "@oh-my-pi/pi-coding-agent/tools/read";
import { TempDir } from "@oh-my-pi/pi-utils";
import { toolText } from "./helpers/tool-text";

function makeSkillMd(name: string, dir: string) {
	return `---\nname: ${name}\ndescription: ${name} skill.\n---\n\n# ${name} from ${dir}\n`;
}

const ALL_DEFAULT_SOURCES_DISABLED = {
	enableClaudeProject: false,
	enablePiUser: false,
	enablePiProject: false,
	enableAgentsUser: false,
	enableAgentsProject: false,
} as const;

describe("skill:// resolution honors skills.customDirectories (#7190)", () => {
	let temp: TempDir;
	let root: string;
	beforeEach(async () => {
		temp = TempDir.createSync("@pi-skill-protocol-");
		root = await fs.realpath(temp.path());
	});
	afterEach(async () => {
		resetActiveSkillsForTests();
		await temp.remove();
	});

	async function writeSkill(dir: string, name: string, body = "", label = dir): Promise<string> {
		const file = path.join(dir, name, "SKILL.md");
		await Bun.write(file, `${makeSkillMd(name, label)}${body}`);
		return file;
	}

	async function activate(dirs: string[], cwd?: string) {
		const loaded = await loadSkills({
			...ALL_DEFAULT_SOURCES_DISABLED,
			customDirectories: dirs,
			cwd,
			enableClaudeProject: cwd !== undefined,
		});
		setActiveSkills(loaded.skills);
		return loaded;
	}

	const resolve = (name: string) => new SkillProtocolHandler().resolve(parseInternalUrl(`skill://${name}/`));
	function reader(cwd = root) {
		const session: ToolSession = {
			cwd,
			hasUI: false,
			getSessionFile: () => null,
			getSessionSpawns: () => "*",
			settings: Settings.isolated(),
		};
		const tool = new ReadTool(session);
		return (path: string) => tool.execute("read-skill", { path });
	}
	const text = (result: { content: readonly ({ type: "text"; text: string } | { type: "image" })[] }) =>
		result.content.flatMap(block => (block.type === "text" ? [block.text] : [])).join("\n");

	it("resolves the custom skill and uses only the selected tail plus its context", async () => {
		const body = Array.from({ length: 30 }, (_, i) => `body-${i + 1}`).join("\n");
		const file = await writeSkill(root, "custom", `${body}\n`);
		await activate([root]);
		const resource = await resolve("custom");
		expect(resource.sourcePath).toBe(file);
		expect(resource.content).toContain(`from ${root}`);
		const tail = text(await reader()("skill://custom:-4"));
		expect(tail).not.toContain("body-25");
		for (let n = 26; n <= 30; n++) expect(tail).toContain(`body-${n}`);
		expect(tail).not.toContain("custom skill.");
	});

	it("exposes the file location for a helper in another plugin (#8740)", async () => {
		const skills: Skill[] = [];
		for (const [plugin, name] of [
			["plugin-a", "router"],
			["plugin-b", "helper"],
		]) {
			const containRoot = path.join(root, plugin);
			const filePath = await writeSkill(path.join(containRoot, "skills"), name, "Run scripts/helper.ts.\n", plugin);
			skills.push({
				name,
				description: name,
				filePath,
				baseDir: path.dirname(filePath),
				source: "agent-plugins:user",
				containRoot,
			});
		}
		const [router, helper] = skills;
		await Bun.write(
			path.join(helper.baseDir, "scripts", "helper.ts"),
			'process.stdout.write("helper from plugin-b");',
		);
		setActiveSkills(skills);
		expect((await buildSkillPromptMessage(router, { args: "" })).message).toContain(
			`[Skill directory: ${router.baseDir}]`,
		);
		const read = reader(router.baseDir);
		const result = await read("skill://helper");
		const source = text(result).match(/\[Skill file: (.+)\]/)?.[1];
		expect(source).toBe(helper.filePath);
		const proc = Bun.spawn([process.execPath, path.join(path.dirname(source!), "scripts/helper.ts")], {
			cwd: router.baseDir,
			stdout: "pipe",
			stderr: "pipe",
		});
		expect(await Promise.all([proc.exited, new Response(proc.stdout).text()])).toEqual([0, "helper from plugin-b"]);
		expect(result.details?.meta?.source).toEqual({ type: "internal", value: "skill://helper" });

		const args = { path: "skill://helper:9999" };
		const outOfRange = await read(args.path);
		expect(outOfRange.details?.displayContent).toBeUndefined();
		expect(text(outOfRange)).toContain(`[Skill file: ${helper.filePath}]`);
		for (const expanded of [false, true]) {
			expect(toolText({ name: "read", args, result: outOfRange, expanded })).toContain(
				"Line 9999 is beyond end of file",
			);
		}
		expect(text(await read("skill://helper:raw"))).toBe(await Bun.file(helper.filePath).text());
	});

	it.each(["skill", "history"])("reads semicolon-delimited %s URLs independently", async scheme => {
		const names = ["first-skill", "second-skill"];
		if (scheme === "skill") {
			for (const name of names) await writeSkill(root, name);
			await activate([root]);
		}
		const urls = names.map(name => `${scheme}://${name}:1-3`);
		const output = text(await reader()(urls.join("; ")));
		expect(output).toContain(`Note: interpreted as 2 paths: ${urls.join(", ")}`);
		for (const [index, name] of names.entries()) {
			expect(output).toContain(scheme === "skill" ? `${name} skill.` : `Could not read ${urls[index]}`);
		}
	});

	it("keeps the first custom directory on the bare name and namespaces the other", async () => {
		const name = "same-name";
		const first = path.join(root, "first");
		const second = path.join(root, "second");
		const a = await writeSkill(first, name);
		const b = await writeSkill(second, name);
		const { warnings } = await activate([first, second]);
		expect(warnings.some(warning => warning.message.includes("collision"))).toBe(true);
		expect((await resolve(name)).sourcePath).toBe(a);
		expect((await resolve(`second/${name}`)).sourcePath).toBe(b);
	});

	it.each([false, true])("lets a custom skill override the default path (identical=%s)", async identical => {
		const name = "shared-name";
		const custom = path.join(root, "custom");
		const fallback = await writeSkill(
			path.join(root, ".claude", "skills"),
			name,
			"",
			identical ? "custom" : "default",
		);
<<<<<<< HEAD
		const file = await writeSkill(custom, name, "", "custom");
		const { skills } = await activate([custom], root);
		const primary = await resolve(name);
		expect(primary.sourcePath).toBe(file);
		expect(primary.content).toContain("from custom");
		const namespaced = skills.find(skill => skill.name === `claude/${name}`);
		expect(namespaced?.filePath).toBe(identical ? undefined : fallback);
=======
		expect(historyText).toContain("Could not read history://missing-first:1-3");
		expect(historyText).toContain("Could not read history://missing-second:1-3");
	});

	it("tails an in-memory internal resource with :-N", async () => {
		const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "pi-tail-skill-"));
		tempDirs.push(tempDir);
		const skillDir = path.join(tempDir, "tail-skill");
		await fs.mkdir(skillDir, { recursive: true });
		const body = Array.from({ length: 30 }, (_, i) => `body-line-${i + 1}`).join("\n");
		await Bun.write(path.join(skillDir, "SKILL.md"), `${makeSkillMd("tail-skill", tempDir)}${body}\n`);

		const { skills } = await loadSkills({
			...ALL_DEFAULT_SOURCES_DISABLED,
			customDirectories: [tempDir],
		});
		setActiveSkills(skills);
		const session: ToolSession = {
			cwd: tempDir,
			hasUI: false,
			getSessionFile: () => null,
			getSessionSpawns: () => "*",
			settings: Settings.isolated(),
		};
		const result = await new ReadTool(session).execute("read-skill-tail", {
			path: "skill://tail-skill:-4",
		});
		const text = result.content.flatMap(block => (block.type === "text" ? [block.text] : [])).join("\n");

		// Last 4 body lines plus one leading context line; nothing earlier.
		expect(text).not.toContain("body-line-25");
		expect(text).toContain("body-line-26");
		expect(text).toContain("body-line-27");
		expect(text).toContain("body-line-30");
		expect(text).not.toContain("tail-skill skill.");
	});

	it("keeps the first-admitted custom directory on the bare name", async () => {
		const dirA = await fs.mkdtemp(path.join(os.tmpdir(), "pi-custom-a-"));
		tempDirs.push(dirA);
		const dirB = await fs.mkdtemp(path.join(os.tmpdir(), "pi-custom-b-"));
		tempDirs.push(dirB);
		const skillA = path.join(dirA, "same-name");
		const skillB = path.join(dirB, "same-name");
		await fs.mkdir(skillA, { recursive: true });
		await fs.mkdir(skillB, { recursive: true });
		await Bun.write(path.join(skillA, "SKILL.md"), makeSkillMd("same-name", dirA));
		await Bun.write(path.join(skillB, "SKILL.md"), makeSkillMd("same-name", dirB));

		const { skills, warnings } = await loadSkills({
			...ALL_DEFAULT_SOURCES_DISABLED,
			customDirectories: [dirA, dirB],
		});
		setActiveSkills(skills);

		const nsB = path.basename(dirB);
		const bareEntry = skills.find(s => s.name === "same-name");
		const skillBEntry = skills.find(s => s.name === `${nsB}/same-name`);
		expect(bareEntry).toBeDefined();
		expect(skillBEntry).toBeDefined();
		expect(bareEntry!.filePath).toBe(path.join(skillA, "SKILL.md"));
		expect(skillBEntry!.filePath).toBe(path.join(skillB, "SKILL.md"));
		expect(warnings.some(w => w.message.includes("collision"))).toBe(true);

		const handler = new SkillProtocolHandler();
		const bareResource = await handler.resolve(parseInternalUrl("skill://same-name/"));
		expect(bareResource.sourcePath).toBe(path.join(skillA, "SKILL.md"));
		const namespaced = await handler.resolve(parseInternalUrl(`skill://${nsB}/same-name/`));
		expect(namespaced.sourcePath).toBe(path.join(skillB, "SKILL.md"));
	});

	it("lets a custom-directory skill override a same-named default-path skill", async () => {
		const cwd = await fs.mkdtemp(path.join(os.tmpdir(), "pi-default-skill-"));
		tempDirs.push(cwd);
		const customDir = await fs.mkdtemp(path.join(os.tmpdir(), "pi-custom-skill-"));
		tempDirs.push(customDir);

		// A default discovery path (Claude project skills) claims the name first.
		const defaultSkill = path.join(cwd, ".claude", "skills", "shared-name");
		await fs.mkdir(defaultSkill, { recursive: true });
		await Bun.write(path.join(defaultSkill, "SKILL.md"), makeSkillMd("shared-name", "default"));

		// The explicitly configured custom directory holds the same name.
		const customSkill = path.join(customDir, "shared-name");
		await fs.mkdir(customSkill, { recursive: true });
		await Bun.write(path.join(customSkill, "SKILL.md"), makeSkillMd("shared-name", "custom"));

		const { skills } = await loadSkills({
			cwd,
			enableClaudeProject: true,
			enablePiUser: false,
			enablePiProject: false,
			enableAgentsUser: false,
			enableAgentsProject: false,
			customDirectories: [customDir],
		});
		setActiveSkills(skills);

		// The custom-directory skill overrides onto the bare name (#7190); the
		// displaced provider skill stays reachable under its namespaced form.
		const bareEntry = skills.find(s => s.name === "shared-name");
		const defaultEntry = skills.find(s => s.name === "claude/shared-name");
		expect(bareEntry).toBeDefined();
		expect(defaultEntry).toBeDefined();
		expect(bareEntry!.filePath).toBe(path.join(customSkill, "SKILL.md"));
		expect(defaultEntry!.filePath).toBe(path.join(defaultSkill, "SKILL.md"));

		const handler = new SkillProtocolHandler();
		const resource = await handler.resolve(parseInternalUrl("skill://shared-name/"));
		expect(resource.sourcePath).toBe(path.join(customSkill, "SKILL.md"));
		expect(resource.content).toContain("from custom");
	});

	it("overrides a default-path skill even when both bodies are byte-identical (#7190)", async () => {
		const cwd = await fs.mkdtemp(path.join(os.tmpdir(), "pi-default-skill-identical-"));
		tempDirs.push(cwd);
		const customDir = await fs.mkdtemp(path.join(os.tmpdir(), "pi-custom-skill-identical-"));
		tempDirs.push(customDir);

		// A default discovery path (Claude project skills) claims the name first,
		// with the SAME body the custom-directory skill below will also carry.
		const defaultSkill = path.join(cwd, ".claude", "skills", "shared-name");
		await fs.mkdir(defaultSkill, { recursive: true });
		await Bun.write(path.join(defaultSkill, "SKILL.md"), makeSkillMd("shared-name", "same"));

		// The explicitly configured custom directory holds an identical body.
		const customSkill = path.join(customDir, "shared-name");
		await fs.mkdir(customSkill, { recursive: true });
		await Bun.write(path.join(customSkill, "SKILL.md"), makeSkillMd("shared-name", "same"));

		const { skills } = await loadSkills({
			cwd,
			enableClaudeProject: true,
			enablePiUser: false,
			enablePiProject: false,
			enableAgentsUser: false,
			enableAgentsProject: false,
			customDirectories: [customDir],
		});
		setActiveSkills(skills);

		// An identical body must not short-circuit the override contract: the
		// custom-directory copy still has to be the one reachable on the bare
		// name, not whichever side happened to admit first. The provider copy
		// carries nothing the override lacks, so it is not re-admitted either.
		const sharedNames = skills.filter(s => s.name.endsWith("shared-name"));
		expect(sharedNames.map(s => s.name)).toEqual(["shared-name"]);
		const bareEntry = sharedNames[0];
		expect(bareEntry.filePath).toBe(path.join(customSkill, "SKILL.md"));

		const handler = new SkillProtocolHandler();
		const resource = await handler.resolve(parseInternalUrl("skill://shared-name/"));
		expect(resource.sourcePath).toBe(path.join(customSkill, "SKILL.md"));
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});
});
