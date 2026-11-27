import { afterEach, expect, mock, spyOn, test } from "bun:test";
import * as path from "node:path";
import { clearClaudePluginRootsCache } from "@oh-my-pi/pi-coding-agent/discovery/helpers";
import {
	__resetLegacyPiResolutionCache,
	__rewriteLegacyExtensionSourceForTests,
} from "@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat";
<<<<<<< HEAD
import { TempDir } from "@oh-my-pi/pi-utils";

afterEach(() => {
=======
import { removeWithRetries } from "@oh-my-pi/pi-utils";

const tempRoots: string[] = [];

afterEach(async () => {
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	__resetLegacyPiResolutionCache();
	clearClaudePluginRootsCache();
	mock.restore();
});

const workspace = "@monorepo/contracts";
const writeJson = (path: string, data: object) => Bun.write(path, JSON.stringify(data));

async function source(dir: string, entry: string): Promise<string> {
	const file = path.join(dir, entry);
	await Bun.write(file, "export {};");
	return file;
}

function rewrite(importer: string, dependency: string) {
	return __rewriteLegacyExtensionSourceForTests(`import value from ${JSON.stringify(dependency)};`, importer);
}

function useCompiledFallback(): void {
	spyOn(Bun, "resolveSync").mockImplementation(() => {
		throw new Error("compiled fallback");
	});
}

test.each([false, true])("resolves workspace exports unless an installed copy shadows them (%s)", async installed => {
	await using temp = await TempDir.create("omp-workspace-resolve-");
	const repo = temp.join("plugins", "node_modules", "monorepo-plugin");
	const member = path.join(repo, "packages", "contracts");
	const alternate = path.join(repo, "alternate", "contracts");
	const importer = await source(repo, "packages/extension/extensions/entry.ts");
	await writeJson(path.join(repo, "package.json"), {
		name: "monorepo-plugin",
		workspaces: ["packages/*", "alternate/*"],
	});
	await writeJson(path.join(member, "package.json"), {
		name: workspace,
		main: "dist/index.js",
		exports: { ".": { bun: "./src/index.ts", default: "./dist/index.js" } },
	});
	await source(member, "src/index.ts");
	await writeJson(path.join(alternate, "package.json"), { name: workspace, main: "index.ts" });
	await source(alternate, "index.ts");
	if (installed) {
		const folder = path.join(repo, "node_modules", workspace);
		await writeJson(path.join(folder, "package.json"), { name: workspace, main: "installed.js" });
		await source(folder, "installed.js");
	}
	useCompiledFallback();
	const output = await rewrite(importer, workspace);
	expect(output).toContain(
		installed ? "/node_modules/@monorepo/contracts/installed.js" : "/packages/contracts/src/index.ts",
	);
});

test("caches fallback entry points until plugin discovery clears its caches", async () => {
	await using root = await TempDir.create("omp-legacy-cache-");
	const importer = await source(root.path(), "extension/src/entry.ts");
	const dep = root.join("extension", "node_modules", "left-pad");
	const update = (main: string) => writeJson(path.join(dep, "package.json"), { name: "left-pad", main });
	await source(dep, "index.js");
	await source(dep, "alt.js");
	await update("index.js");
	useCompiledFallback();

	const first = await rewrite(importer, "left-pad");
	expect(first).toContain("index.js");
	await update("alt.js");
	expect(await rewrite(importer, "left-pad")).toBe(first);
	clearClaudePluginRootsCache();
	expect(await rewrite(importer, "left-pad")).toContain("alt.js");
});

test("bare dependency rewrites cache fallback package resolution until plugin caches clear", async () => {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), "omp-legacy-cache-"));
	tempRoots.push(root);
	const importer = path.join(root, "extension", "src", "entry.ts");
	const depRoot = path.join(root, "extension", "node_modules", "left-pad");
	const manifestPath = path.join(depRoot, "package.json");
	await fs.mkdir(path.dirname(importer), { recursive: true });
	await fs.mkdir(depRoot, { recursive: true });
	await Bun.write(importer, "export {};\n");
	await writeJson(manifestPath, { name: "left-pad", version: "1.0.0", main: "index.js" });
	await Bun.write(path.join(depRoot, "index.js"), "export default function leftPad() {}\n");
	await Bun.write(path.join(depRoot, "alt.js"), "export default function altLeftPad() {}\n");

	spyOn(Bun, "resolveSync").mockImplementation(() => {
		throw new Error("compiled fallback");
	});

	const firstRewrite = await __rewriteLegacyExtensionSourceForTests('import leftPad from "left-pad";', importer);
	await writeJson(manifestPath, { name: "left-pad", version: "1.0.0", main: "alt.js" });
	const cachedRewrite = await __rewriteLegacyExtensionSourceForTests('import leftPad from "left-pad";', importer);

	expect(firstRewrite).toContain("index.js");
	expect(cachedRewrite).toBe(firstRewrite);

	clearClaudePluginRootsCache();
	const refreshedRewrite = await __rewriteLegacyExtensionSourceForTests('import leftPad from "left-pad";', importer);

	expect(refreshedRewrite).toContain("alt.js");
});
