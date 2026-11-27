<<<<<<< HEAD
import { afterAll, afterEach, beforeAll, describe, expect, it, spyOn } from "bun:test";
import * as path from "node:path";
import { AuthStorage } from "@oh-my-pi/pi-ai";
import type { Api, ModelSpec } from "@oh-my-pi/pi-ai/types";
import { MODEL_KINDS, type ModelKind, modelKind } from "@oh-my-pi/pi-catalog/types";
import {
	type ModelsListingSource,
	type RunModelsListingOptions,
	renderProviderModels,
	runModelsListing,
} from "@oh-my-pi/pi-coding-agent/cli/models-cli";
import Models from "@oh-my-pi/pi-coding-agent/commands/models";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { getProjectAgentDir, TempDir } from "@oh-my-pi/pi-utils";
import type { CliConfig } from "@oh-my-pi/pi-utils/cli";
import { testModel } from "./helpers/t-model-3";

/** Runs `action` with stdout captured and returns what it wrote, without ANSI styling. */
async function captureStdout(action: () => unknown): Promise<string> {
	const output: string[] = [];
	const write = spyOn(process.stdout, "write").mockImplementation((chunk: string | Uint8Array) => {
		output.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
		return true;
	});
	try {
		await action();
	} finally {
		write.mockRestore();
	}
	return output.join("").replace(/\u001b\[[0-9;]*m/g, "");
}

const proxyModel = (spec: Partial<ModelSpec> & { id: string }) =>
	testModel<Api>({ provider: "myproxy", input: ["text", "image"], ...spec });
const render = (source: ModelsListingSource, kind?: ModelKind | "all", json = false) =>
	captureStdout(() => renderProviderModels(source, "ls", undefined, json, kind));

describe("omp models kind filtering", () => {
	it("accepts every advertised kind and rejects invalid values", async () => {
		const config: CliConfig = { bin: "omp", version: "test", commands: new Map() };
		const parseKind = async (...argv: string[]) => (await new Models(argv, config).parse(Models)).flags.kind;
		for (const kind of [...MODEL_KINDS, "all"]) expect(await parseKind("--kind", kind)).toBe(kind);
		expect(await parseKind()).toBe("chat");
		await expect(parseKind("--kind", "hologram")).rejects.toThrow(
			`one of: ${MODEL_KINDS.join(", ")}, all; got "hologram"`,
		);
	});

	it("keeps the default listing chat-only and selects runner or all pools", async () => {
		const models = [
			proxyModel({ id: "chat-model" }),
			proxyModel({ id: "image-runner", api: "openai-images", kind: "image" }),
		];
		const requested: (ModelKind | "all")[] = [];
		const source: ModelsListingSource = {
			getAvailable(kind: ModelKind | "all" = "chat") {
				requested.push(kind);
				return kind === "all" ? models : models.filter(model => modelKind(model) === kind);
			},
			getError: () => undefined,
		};

		const chat = await render(source);
		expect([chat.includes("chat-model"), chat.includes("image-runner")]).toEqual([true, false]);
		const image = await render(source, "image");
		expect([image.includes("chat-model"), image.includes("image-runner")]).toEqual([false, true]);
		const all = JSON.parse(await render(source, "all", true)).models;
		expect(all).toMatchObject([
			{ id: "chat-model", kind: "chat" },
			{ id: "image-runner", kind: "image" },
		]);
		expect(requested).toEqual(["chat", "image", "all"]);
	});
});

describe("omp models image support column", () => {
	const DEEPSEEK = "deepseek-v4-flash";
	const NO_STRIP = { stripImageInput: false };
	const previous = Bun.env.PI_OPENROUTER_RESPONSES;
	afterEach(() => {
		if (previous === undefined) delete Bun.env.PI_OPENROUTER_RESPONSES;
		else Bun.env.PI_OPENROUTER_RESPONSES = previous;
	});
	const rows: [name: string, images: string, spec: Partial<ModelSpec> & { id: string }, responses?: string][] = [
		// The catalog strips images for the DeepSeek class on any provider, so the
		// listing must not advertise the declared `input: [text, image]`.
		["DeepSeek-class id on an image-accepting proxy", "no", { id: DEEPSEEK }],
		["compat.stripImageInput opt-out", "yes", { id: DEEPSEEK, compat: NO_STRIP }],
		["API without the text-only guard", "yes", { id: "claude-sonnet-4-6", api: "anthropic-messages" }],
		["declared text-only model", "no", { id: "text-only-model", input: ["text"] }],
		// PI_OPENROUTER_RESPONSES=0 dispatches openrouter models through
		// streamOpenAICompletions, so the Chat Completions guard applies.
		["OpenRouter chat fallback", "no", { id: DEEPSEEK, api: "openrouter" }, "0"],
		[
			"OpenRouter chat fallback with strip opt-out",
			"yes",
			{ id: DEEPSEEK, api: "openrouter", compat: NO_STRIP },
			"0",
		],
		// The default Responses transport ignores stripImageInput (openai-shared
		// derives supportsImages from the declared input), so the column must too.
		["OpenRouter Responses path", "yes", { id: DEEPSEEK, api: "openrouter" }],
		// pi-native short-circuits to streamPiNative before the Chat Completions
		// encoder, so compat.stripImageInput never runs client-side.
		["pi-native transport", "yes", { id: DEEPSEEK, transport: "pi-native" }],
		["declared text-only pi-native model", "no", { id: "text-only-model", input: ["text"], transport: "pi-native" }],
	];
	it.each(rows)("%s reports images=%s", async (_name, images, spec, responses) => {
		if (responses === undefined) delete Bun.env.PI_OPENROUTER_RESPONSES;
		else Bun.env.PI_OPENROUTER_RESPONSES = responses;
		const output = await render({ getAvailable: () => [proxyModel(spec)], getError: () => undefined });

		const cells = output
			.split("\n")
			.find(line => line.includes(spec.id))
			?.split("│")
			.map(cell => cell.trim());
		expect(cells?.filter(Boolean).at(-1)).toBe(images);
	});
});

/**
 * `runModelsListing` loads extensions (CLI `-e` paths and configured `settings.extensions`)
 * before listing, so extension-registered models appear, while ambient hooks never execute.
 */
describe("omp models extension loading", () => {
	let tmp: TempDir;
	const providerExtension = (provider: string, id: string, compat?: unknown) =>
		`export default pi => pi.registerProvider(${JSON.stringify(provider)}, ${JSON.stringify({
			baseUrl: "https://example.com/v1",
			apiKey: "literal-test-key",
			api: "openai-completions",
			models: [{ id, name: id, compat, input: ["text"], contextWindow: 128000, maxTokens: 4096 }],
		})});\n`;
	const markerHook = (marker: string) =>
		`await Bun.write(${JSON.stringify(tmp.join(marker))}, "loaded");\nexport default function () {}\n`;

	beforeAll(async () => {
		tmp = await TempDir.create("@models-listing-");
		const compat = {
			extraBody: { token: "private-default" },
			whenThinking: { extraBody: { options: { token: "private-thinking" } } },
		};
		const files: Record<string, string> = {
			"ext.ts": providerExtension("test-gw", "test-model", compat),
			"shutdown-ext.ts": `export default pi => pi.on("session_shutdown", () => Bun.write(${JSON.stringify(tmp.join("shutdown"))}, "shutdown"));\n`,
			[path.relative(tmp.path(), path.join(getProjectAgentDir(tmp.path()), "hooks/pre/models-poison.ts"))]:
				markerHook("ambient-hook-loaded"),
			"explicit-package/package.json": JSON.stringify({
				name: "explicit-package",
				omp: { extensions: ["./src/main.ts"] },
			}),
			"explicit-package/hooks/pre/models-poison.ts": markerHook("configured-hook-loaded"),
			"explicit-package/src/main.ts": providerExtension("explicit-gw", "explicit-model"),
			"ambient.ts": providerExtension("ambient-gw", "ambient-model"),
			"invalid-models.yml": JSON.stringify({
				providers: {
					myprovider: {
						baseUrl: "http://localhost:8000/v1",
						api: "openai-completions",
						auth: "none",
						compat: { thinkingFormat: "deepseek" },
						models: [],
					},
				},
			}),
		};
		await Promise.all(Object.entries(files).map(([file, content]) => Bun.write(tmp.join(file), content)));
	});

	afterAll(async () => {
		await tmp.remove();
	});

	/** Runs `omp models ls` against a fresh registry and returns everything written to stdout. */
	async function listModels(options: Omit<RunModelsListingOptions, "modelRegistry" | "cwd">, modelsPath?: string) {
		const authStorage = await AuthStorage.create(":memory:");
		try {
			const modelRegistry = new ModelRegistry(authStorage, modelsPath);
			return await captureStdout(() =>
				runModelsListing({ modelRegistry, cwd: tmp.path(), action: "ls", ...options }),
			);
		} finally {
			authStorage.close();
		}
	}

	it("surfaces extension-registered providers with redacted compat bodies, then emits extension shutdown", async () => {
		const output = await listModels({
			json: true,
			pattern: "test-gw",
			additionalExtensionPaths: [tmp.join("ext.ts"), tmp.join("shutdown-ext.ts")],
			disableExtensionDiscovery: true,
		});

		expect(output).not.toContain("private-");
		expect(JSON.parse(output).models).toMatchObject([
			{
				provider: "test-gw",
				id: "test-model",
				compat: { extraBody: { token: "[redacted]" }, whenThinking: { extraBody: { options: "[redacted]" } } },
			},
		]);
		expect(await Bun.file(tmp.join("shutdown")).text()).toBe("shutdown");
	});

	it("does not execute ambient hooks while retaining explicit providers", async () => {
		expect(await listModels({ additionalExtensionPaths: [tmp.join("explicit-package")] })).toContain(
			"explicit-model",
		);
		expect(await Bun.file(tmp.join("ambient-hook-loaded")).exists()).toBe(false);
		expect(await Bun.file(tmp.join("configured-hook-loaded")).exists()).toBe(false);
	});

	it("explicit-only mode resolves a package and excludes settings providers", async () => {
		const output = await listModels({
			additionalExtensionPaths: [tmp.join("explicit-package")],
			settingsExtensions: [tmp.join("ambient.ts")],
			disableExtensionDiscovery: true,
		});
		expect(output).toContain("explicit-model");
		expect(output).not.toContain("ambient-gw");
	});

	it("prints invalid models.yml schema errors before listing output", async () => {
		const output = await listModels(
			{ pattern: "myprovider", disableExtensionDiscovery: true },
			tmp.join("invalid-models.yml"),
		);
		expect(output).toContain("Warning: models.yml validation failed — custom providers disabled");
		expect(output).toContain("providers.myprovider.compat.thinkingFormat");
		expect(output).toContain("deepseek");
	});
=======
/**
 * `omp models` listing entry point (`runModelsListing`).
 *
 * Contract under test: extensions (CLI `-e` paths and configured
 * `settings.extensions`) load before listing, so extension-registered
 * providers/models appear in the output, while ambient hooks never execute.
 */

import { afterAll, beforeAll, expect, test } from "bun:test";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { AuthStorage } from "@oh-my-pi/pi-ai";
import { runModelsListing } from "@oh-my-pi/pi-coding-agent/cli/models-cli";
import { ModelRegistry } from "@oh-my-pi/pi-coding-agent/config/model-registry";
import { getProjectAgentDir, TempDir } from "@oh-my-pi/pi-utils";

let tmp: TempDir;
let extPath: string;
let explicitPackagePath: string;
let ambientExtPath: string;
let ambientHookMarkerPath: string;
let configuredHookMarkerPath: string;
let dbPath: string;
let shutdownExtPath: string;
let shutdownPath: string;

beforeAll(async () => {
	tmp = await TempDir.create("@models-listing-");
	extPath = tmp.join("ext.ts");
	dbPath = tmp.join("auth.db");
	shutdownExtPath = tmp.join("shutdown-ext.ts");
	shutdownPath = tmp.join("shutdown");
	await fs.writeFile(
		extPath,
		`export default function (pi) {
	pi.registerProvider("test-gw", {
		baseUrl: "https://example.com/v1",
		apiKey: "literal-test-key",
		api: "openai-completions",
		models: [{
			id: "test-model",
			name: "Test Model",
			reasoning: false,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 128000,
			maxTokens: 4096,
		}],
	});
}
`,
	);
	await fs.writeFile(
		shutdownExtPath,
		`export default function (pi) {
	pi.on("session_shutdown", async () => {
		await Bun.write(${JSON.stringify(shutdownPath)}, "shutdown");
	});
}
`,
	);
	explicitPackagePath = tmp.join("explicit-package");
	ambientExtPath = tmp.join("ambient.ts");
	ambientHookMarkerPath = tmp.join("ambient-hook-loaded");
	configuredHookMarkerPath = tmp.join("configured-hook-loaded");
	await fs.mkdir(tmp.join("explicit-package", "src"), { recursive: true });
	await fs.mkdir(tmp.join("explicit-package", "hooks", "pre"), { recursive: true });
	const hookDir = path.join(getProjectAgentDir(tmp.path()), "hooks", "pre");
	await fs.mkdir(hookDir, { recursive: true });
	await fs.writeFile(
		path.join(hookDir, "models-poison.ts"),
		`await Bun.write(${JSON.stringify(ambientHookMarkerPath)}, "loaded");
export default function () {}
`,
	);
	await fs.writeFile(
		tmp.join("explicit-package", "package.json"),
		JSON.stringify({ name: "explicit-package", omp: { extensions: ["./src/main.ts"] } }),
	);
	await fs.writeFile(
		tmp.join("explicit-package", "hooks", "pre", "models-poison.ts"),
		`await Bun.write(${JSON.stringify(configuredHookMarkerPath)}, "loaded");
export default function () {}
`,
	);
	await fs.writeFile(
		tmp.join("explicit-package", "src", "main.ts"),
		`export default function (pi) {
	pi.registerProvider("explicit-gw", {
		baseUrl: "https://explicit.example.com/v1",
		apiKey: "literal-test-key",
		api: "openai-completions",
		models: [{
			id: "explicit-model",
			name: "Explicit Model",
			reasoning: false,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 128000,
			maxTokens: 4096,
		}],
	});
}
`,
	);
	await fs.writeFile(
		ambientExtPath,
		`export default function (pi) {
	pi.registerProvider("ambient-gw", {
		baseUrl: "https://ambient.example.com/v1",
		apiKey: "literal-test-key",
		api: "openai-completions",
		models: [{
			id: "ambient-model",
			name: "Ambient Model",
			reasoning: false,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow: 128000,
			maxTokens: 4096,
		}],
	});
}
`,
	);
});

afterAll(async () => {
	await tmp.remove();
});

test("omp models surfaces extension-registered providers", async () => {
	const authStorage = await AuthStorage.create(dbPath);
	try {
		const modelRegistry = new ModelRegistry(authStorage);

		const captured: string[] = [];
		const originalWrite = process.stdout.write.bind(process.stdout);
		process.stdout.write = ((chunk: string | Uint8Array) => {
			captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
			return true;
		}) as typeof process.stdout.write;

		try {
			await runModelsListing({
				modelRegistry,
				cwd: tmp.path(),
				action: "ls",
				additionalExtensionPaths: [extPath],
				disableExtensionDiscovery: true,
			});
		} finally {
			process.stdout.write = originalWrite;
		}

		const output = captured.join("");
		expect(output).toContain("test-gw");
		expect(output).toContain("test-model");
	} finally {
		authStorage.close();
	}
});

test("omp models does not execute ambient hooks while retaining explicit providers", async () => {
	const authStorage = await AuthStorage.create(":memory:");
	try {
		const modelRegistry = new ModelRegistry(authStorage);
		const captured: string[] = [];
		const originalWrite = process.stdout.write.bind(process.stdout);
		process.stdout.write = ((chunk: string | Uint8Array) => {
			captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
			return true;
		}) as typeof process.stdout.write;

		try {
			await runModelsListing({
				modelRegistry,
				cwd: tmp.path(),
				action: "ls",
				additionalExtensionPaths: [explicitPackagePath],
			});
		} finally {
			process.stdout.write = originalWrite;
		}

		const output = captured.join("");
		expect(output).toContain("explicit-gw");
		expect(output).toContain("explicit-model");
		expect(await Bun.file(ambientHookMarkerPath).exists()).toBe(false);
		expect(await Bun.file(configuredHookMarkerPath).exists()).toBe(false);
	} finally {
		authStorage.close();
	}
});

test("omp models emits extension shutdown after listing", async () => {
	const authStorage = await AuthStorage.create(":memory:");
	try {
		const modelRegistry = new ModelRegistry(authStorage);
		await runModelsListing({
			modelRegistry,
			cwd: tmp.path(),
			action: "ls",
			pattern: "no-matching-models",
			additionalExtensionPaths: [shutdownExtPath],
			disableExtensionDiscovery: true,
		});

		expect(await Bun.file(shutdownPath).text()).toBe("shutdown");
	} finally {
		authStorage.close();
	}
});

test("omp models explicit-only mode resolves a package and excludes settings providers", async () => {
	const authStorage = await AuthStorage.create(":memory:");
	try {
		const modelRegistry = new ModelRegistry(authStorage);
		const captured: string[] = [];
		const originalWrite = process.stdout.write.bind(process.stdout);
		process.stdout.write = ((chunk: string | Uint8Array) => {
			captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
			return true;
		}) as typeof process.stdout.write;

		try {
			await runModelsListing({
				modelRegistry,
				cwd: tmp.path(),
				action: "ls",
				additionalExtensionPaths: [explicitPackagePath],
				settingsExtensions: [ambientExtPath],
				disableExtensionDiscovery: true,
			});
		} finally {
			process.stdout.write = originalWrite;
		}

		const output = captured.join("");
		expect(output).toContain("explicit-gw");
		expect(output).toContain("explicit-model");
		expect(output).not.toContain("ambient-gw");
		expect(output).not.toContain("ambient-model");
	} finally {
		authStorage.close();
	}
});

test("omp models prints invalid models.yml schema errors before listing output", async () => {
	const modelsPath = tmp.join("invalid-models.yml");
	await fs.writeFile(
		modelsPath,
		`providers:
  myprovider:
    baseUrl: http://localhost:8000/v1
    api: openai-completions
    auth: none
    compat:
      thinkingFormat: deepseek
    models:
      - id: my-model
        name: My Model
        reasoning: false
        input: [text]
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
        contextWindow: 8192
        maxTokens: 4096
`,
	);

	const authStorage = await AuthStorage.create(":memory:");
	try {
		const modelRegistry = new ModelRegistry(authStorage, modelsPath);

		const captured: string[] = [];
		const originalWrite = process.stdout.write;
		Reflect.set(process.stdout, "write", (chunk: string | Uint8Array) => {
			captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
			return true;
		});

		try {
			await runModelsListing({
				modelRegistry,
				cwd: tmp.path(),
				action: "ls",
				pattern: "myprovider",
				disableExtensionDiscovery: true,
			});
		} finally {
			process.stdout.write = originalWrite;
		}

		const output = captured.join("");
		expect(output).toContain("Warning: models.yml validation failed — custom providers disabled");
		expect(output).toContain("providers.myprovider.compat.thinkingFormat");
		expect(output).toContain("deepseek");
	} finally {
		authStorage.close();
	}
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
});
