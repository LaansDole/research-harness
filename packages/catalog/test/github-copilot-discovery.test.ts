<<<<<<< HEAD
import { afterEach, expect, it, spyOn, vi } from "bun:test";
import * as path from "node:path";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { resolveMaxContextWindow } from "@oh-my-pi/pi-catalog/compat/context-window";
import { Effort } from "@oh-my-pi/pi-catalog/effort";
import { resolveProviderModels } from "@oh-my-pi/pi-catalog/model-manager";
import { getBundledModel } from "@oh-my-pi/pi-catalog/models";
import * as bundledReferences from "@oh-my-pi/pi-catalog/provider-models/bundled-references";
import { githubCopilotModelManagerOptions } from "@oh-my-pi/pi-catalog/provider-models/openai-compat";
import { withTempDir } from "./helpers/ucatalog1";

const opus = "claude-opus-5";
const longOpus = `${opus}-1m`;
const price = { input_price: 500, output_price: 2500, cache_price: 50 };

function row(id: string, window: number, output: number, prompt?: number, tokenPrices?: object) {
=======
import { describe, expect, it, vi } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { buildModel } from "@oh-my-pi/pi-catalog/build";
import { Effort } from "@oh-my-pi/pi-catalog/effort";
import {
	createModelManager,
	type ModelRefreshStrategy,
	resolveProviderModels,
} from "@oh-my-pi/pi-catalog/model-manager";
import { githubCopilotModelManagerOptions } from "@oh-my-pi/pi-catalog/provider-models/openai-compat";

/** `/models` entry shaped like Copilot under `X-GitHub-Api-Version: 2026-08-01`. */
function copilotEntry(
	id: string,
	limits: { window: number; prompt: number; output: number },
	billing?: { defaultMax: number; longMax: number },
) {
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	return {
		id,
		name: id,
		capabilities: {
			type: "chat",
<<<<<<< HEAD
			supports: { vision: true },
			limits: { max_context_window_tokens: window, max_prompt_tokens: prompt, max_output_tokens: output },
		},
		...(tokenPrices && { billing: { token_prices: tokenPrices } }),
	};
}

function contextTier(base: number, long: number) {
	return { default: { ...price, context_max: base }, long_context: { ...price, context_max: long } };
}

function promptTier(base: number, long: number) {
	return { default: { ...price, max_prompt_tokens: base }, long_context: { ...price, max_prompt_tokens: long } };
}

function host(...data: object[]) {
	return githubCopilotModelManagerOptions({ apiKey: "copilot-test-key", fetch: async () => Response.json({ data }) });
}

// Unreviewed IDs avoid a model-scoped limits patch masking the response mapper.
it("bounds default and long context independently using each billed tier's prompt or context ceiling", async () => {
	const options = host(
		row("gpt-9-overlap", 1_050_000, 56_000, 272_000, contextTier(950_000, 994_000)),
		row("gpt-9-current-tiers", 1_050_000, 128_000, 922_000, promptTier(272_000, 922_000)),
		row("claude-fable-9", 1_000_000, 64_000, 900_000, contextTier(200_000, 936_000)),
		row("gpt-9-untiered", 400_000, 128_000, 272_000),
	);
	const specs = await options.fetchDynamicModels?.();
	const windows = new Map(specs?.map(spec => [spec.id, spec.contextWindow]));
	for (const [id, base, long] of [
		["gpt-9-overlap", 328_000, 1_050_000],
		["gpt-9-current-tiers", 400_000, 1_050_000],
		["claude-fable-9", 264_000, 1_000_000],
		["gpt-9-untiered", 400_000, undefined],
	] as const) {
		expect(windows.get(id)).toBe(base);
		expect(windows.get(`${id}-1m`)).toBe(long);
	}
});

it("keeps live default-tier limits over bundled limits on cached reads", async () => {
	await withTempDir(async dir => {
		const options = {
			...host(row(opus, 1_000_000, 64_000, 936_000, promptTier(136_000, 936_000))),
			cacheDbPath: path.join(dir, "models.db"),
			modelsDev: { additiveOnly: true, fetch: async () => [], map: () => [] },
		};
		for (const strategy of ["online", "online-if-uncached", "offline"] as const) {
			const { models } = await resolveProviderModels(options, strategy);
			expect(models.find(model => model.id === opus)?.contextWindow).toBe(200_000);
			expect(models.find(model => model.id === longOpus)?.contextWindow).toBe(1_000_000);
=======
			limits: {
				max_context_window_tokens: limits.window,
				max_prompt_tokens: limits.prompt,
				max_output_tokens: limits.output,
			},
		},
		...(billing && {
			billing: {
				token_prices: {
					default: { context_max: billing.defaultMax },
					long_context: { context_max: billing.longMax },
				},
			},
		}),
	};
}

/** Priced 1M Claude entry whose billed tiers are bounded by `context_max`. */
function pricedClaudeEntry(id: string, name: string) {
	return {
		id,
		name,
		capabilities: {
			type: "chat",
			limits: { max_context_window_tokens: 1_000_000, max_output_tokens: 64_000 },
			supports: { vision: true },
		},
		billing: {
			token_prices: {
				default: { context_max: 200_000, input_price: 500, output_price: 2500, cache_price: 50 },
				long_context: { context_max: 936_000, input_price: 500, output_price: 2500, cache_price: 50 },
			},
		},
	};
}

/** Priced 1M Claude entry whose billed tiers are bounded by `max_prompt_tokens`. */
function promptTieredClaudeEntry(id: string) {
	return {
		id,
		name: id,
		capabilities: {
			type: "chat",
			limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 936_000, max_output_tokens: 64_000 },
			supports: { vision: true },
		},
		billing: {
			token_prices: {
				default: { max_prompt_tokens: 136_000, input_price: 500, output_price: 2500, cache_price: 50 },
				long_context: { max_prompt_tokens: 936_000, input_price: 500, output_price: 2500, cache_price: 50 },
			},
		},
	};
}

async function discoverWindows(entries: unknown[]): Promise<Map<string, number | null>> {
	const fetch = vi.fn(async () => Response.json({ data: entries }));
	const specs =
		(await githubCopilotModelManagerOptions({ apiKey: "copilot-test-key", fetch }).fetchDynamicModels?.()) ?? [];
	return new Map(specs.map(spec => [spec.id, spec.contextWindow]));
}

function copilotFetch() {
	return vi.fn(
		async () =>
			new Response(JSON.stringify({ data: [pricedClaudeEntry("claude-opus-5", "Claude Opus 5")] }), {
				status: 200,
				headers: { "Content-Type": "application/json" },
			}),
	);
}

// Ids are deliberately absent from the KDL rules so no `limits-patch` masks the mapper.
describe("tiered default-lane window", () => {
	it("bounds the base row by max_prompt_tokens when the billed default overlaps the long lane", async () => {
		const windows = await discoverWindows([
			copilotEntry(
				"gpt-9-overlap",
				{ window: 1_050_000, prompt: 272_000, output: 56_000 },
				{ defaultMax: 950_000, longMax: 994_000 },
			),
		]);
		expect(windows.get("gpt-9-overlap")).toBe(328_000);
		expect(windows.get("gpt-9-overlap-1m")).toBe(1_050_000);
	});

	it("keeps a current tier-level prompt budget separate from the model-wide long-context budget", async () => {
		const windows = await discoverWindows([
			{
				id: "gpt-9-current-tiers",
				name: "GPT 9 Current Tiers",
				capabilities: {
					type: "chat",
					limits: {
						max_context_window_tokens: 1_050_000,
						max_prompt_tokens: 922_000,
						max_output_tokens: 128_000,
					},
				},
				billing: {
					token_prices: {
						default: { max_prompt_tokens: 272_000 },
						long_context: { max_prompt_tokens: 922_000 },
					},
				},
			},
		]);
		expect(windows.get("gpt-9-current-tiers")).toBe(400_000);
		expect(windows.get("gpt-9-current-tiers-1m")).toBe(1_050_000);
	});

	it("keeps the billed default ceiling when it is tighter than max_prompt_tokens", async () => {
		const windows = await discoverWindows([
			copilotEntry(
				"claude-fable-9",
				{ window: 1_000_000, prompt: 900_000, output: 64_000 },
				{ defaultMax: 200_000, longMax: 936_000 },
			),
		]);
		expect(windows.get("claude-fable-9")).toBe(264_000);
		expect(windows.get("claude-fable-9-1m")).toBe(1_000_000);
	});

	it("keeps the total window for untiered rows that report a smaller prompt budget", async () => {
		const windows = await discoverWindows([
			copilotEntry("gpt-9-untiered", { window: 400_000, prompt: 272_000, output: 128_000 }),
		]);
		expect(windows.get("gpt-9-untiered")).toBe(400_000);
		expect(windows.has("gpt-9-untiered-1m")).toBe(false);
	});
});

describe("cached base context windows", () => {
	it("keeps discovered default-tier windows for bundled ids on cached reads", async () => {
		const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "pi-catalog-copilot-cached-windows-"));
		try {
			const options = {
				...githubCopilotModelManagerOptions({
					apiKey: "copilot-test-key",
					fetch: async () => Response.json({ data: [promptTieredClaudeEntry("claude-opus-5")] }),
				}),
				cacheDbPath: path.join(tempDir, "models.db"),
				// ModelRegistry's shared-catalog layer for non-authoritative providers.
				modelsDev: { additiveOnly: true, fetch: async () => [], map: () => [] },
			};
			const windows = async (strategy: ModelRefreshStrategy) => {
				const { models } = await resolveProviderModels(options, strategy);
				const byId = new Map(models.map(model => [model.id, model.contextWindow]));
				return { base: byId.get("claude-opus-5"), long: byId.get("claude-opus-5-1m") };
			};

			const expected = { base: 136_000 + 64_000, long: 1_000_000 };
			expect(await windows("online")).toEqual(expected);
			expect(await windows("online-if-uncached")).toEqual(expected);
			expect(await windows("offline")).toEqual(expected);
		} finally {
			await fs.rm(tempDir, { recursive: true, force: true });
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
		}
	});
});

<<<<<<< HEAD
it("derives adaptive efforts for unreferenced modern Claude models but not legacy ones", async () => {
	const old = "claude-sonnet-3.5";
	const billing = contextTier(200_000, 936_000);
	const specs = await host(
		row(opus, 1_000_000, 64_000, undefined, billing),
		row(old, 1_000_000, 64_000, undefined, billing),
	).fetchDynamicModels?.();
	const modern = specs?.find(model => model.id === opus);
	const legacy = specs?.find(model => model.id === old);
	if (!modern || !legacy) throw new Error("Copilot did not discover both Claude rows");
	expect(modern).toMatchObject({ api: "anthropic-messages", reasoning: true });
	expect(buildModel(modern).thinking).toMatchObject({
		mode: "anthropic-adaptive",
		efforts: [Effort.Low, Effort.Medium, Effort.High, Effort.XHigh, Effort.Max],
	});
	expect(legacy).toMatchObject({ api: "anthropic-messages", reasoning: false });
	expect(buildModel(legacy).thinking).toBeUndefined();
});

it("restores the generated 1M sibling's wire id and trusted API headers offline", async () => {
	await withTempDir(async dir => {
		const options = {
			...host(row(opus, 1_000_000, 64_000, undefined, contextTier(200_000, 936_000))),
			cacheDbPath: path.join(dir, "models.db"),
		};
		await resolveProviderModels(options, "online");
		const { models } = await resolveProviderModels(options, "offline");
		const base = models.find(model => model.id === opus);
		const variant = models.find(model => model.id === longOpus);
		expect(base?.reasoning).toBe(true);
		expect(variant).toMatchObject({ requestModelId: opus, contextWindow: 1_000_000 });
		for (const model of [base, variant]) expect(model?.headers?.["X-GitHub-Api-Version"]).toBe("2026-08-01");
	});
});

it("routes unreviewed Copilot models from supported_endpoints and derives reasoning/efforts from supports", async () => {
	const specs = await host(
		{
			id: "acme-responses-next",
			name: "Acme Responses Next",
			supported_endpoints: ["/responses", "ws:/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 400_000, max_prompt_tokens: 272_000, max_output_tokens: 128_000 },
				supports: {
					vision: true,
					streaming: true,
					tool_calls: true,
					reasoning_effort: ["none", "low", "medium", "high", "xhigh", "max"],
				},
			},
		},
		{
			id: "acme-messages-next",
			name: "Acme Messages Next",
			supported_endpoints: ["/chat/completions", "/v1/messages"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 900_000, max_output_tokens: 64_000 },
				supports: {
					vision: true,
					streaming: true,
					tool_calls: true,
					adaptive_thinking: true,
					reasoning_effort: ["low", "medium", "high", "xhigh", "max"],
				},
			},
		},
		{
			id: "copilot-search-x",
			name: "Copilot Search X",
			supported_endpoints: ["/chat/completions"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 260_000, max_prompt_tokens: 244_000, max_output_tokens: 16_000 },
				supports: { streaming: true, tool_calls: true },
			},
		},
	).fetchDynamicModels?.();

	const byId = new Map(specs?.map(spec => [spec.id, buildModel(spec)]));
	expect(byId.get("acme-responses-next")).toMatchObject({
		api: "openai-responses",
		reasoning: true,
		thinking: {
			mode: "effort",
			efforts: [Effort.Low, Effort.Medium, Effort.High, Effort.XHigh, Effort.Max],
		},
	});
	expect(byId.get("acme-messages-next")).toMatchObject({
		api: "anthropic-messages",
		reasoning: true,
		thinking: {
			mode: "anthropic-adaptive",
			efforts: [Effort.Low, Effort.Medium, Effort.High, Effort.XHigh, Effort.Max],
		},
	});
	expect(byId.get("copilot-search-x")).toMatchObject({
		api: "openai-completions",
		reasoning: false,
	});
	expect(byId.get("copilot-search-x")?.thinking).toBeUndefined();
});

it("keeps reviewed KDL routes, Claude 4.5 thinking modes, and bundled reasoning flags over live endpoint/support omissions", async () => {
	const specs = await host(
		{
			id: "claude-sonnet-5",
			name: "Claude Sonnet 5",
			supported_endpoints: ["/chat/completions"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 936_000, max_output_tokens: 64_000 },
				supports: { vision: true, streaming: true, tool_calls: true, adaptive_thinking: true },
			},
		},
		{
			id: "gemini-4-neon",
			name: "Gemini 4 Neon",
			supported_endpoints: ["/chat/completions", "/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_048_576, max_prompt_tokens: 983_040, max_output_tokens: 65_536 },
				supports: {
					vision: true,
					streaming: true,
					tool_calls: true,
					reasoning_effort: ["low", "medium", "high", "xhigh"],
				},
			},
		},
		{
			id: "claude-opus-4.5",
			name: "Claude Opus 4.5",
			supported_endpoints: ["/v1/messages", "/chat/completions"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 200_000, max_prompt_tokens: 168_000, max_output_tokens: 32_000 },
				supports: { vision: true, streaming: true, tool_calls: true, reasoning_effort: ["low", "medium", "high"] },
			},
		},
		{
			id: "claude-sonnet-4.5",
			name: "Claude Sonnet 4.5",
			supported_endpoints: ["/v1/messages", "/chat/completions"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 200_000, max_prompt_tokens: 168_000, max_output_tokens: 32_000 },
				supports: { vision: true, streaming: true, tool_calls: true, reasoning_effort: ["low", "medium", "high"] },
			},
		},
		{
			id: "grok-code-fast-1",
			name: "Grok Code Fast 1",
			supported_endpoints: ["/chat/completions"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 192_000, max_prompt_tokens: 128_000, max_output_tokens: 64_000 },
				supports: { streaming: true, tool_calls: true },
			},
		},
	).fetchDynamicModels?.();

	const byId = new Map(specs?.map(spec => [spec.id, buildModel(spec)]));
	expect(byId.get("claude-sonnet-5")?.api).toBe("anthropic-messages");
	expect(byId.get("gemini-4-neon")?.api).toBe("openai-completions");
	expect(byId.get("claude-opus-4.5")).toMatchObject({
		api: "anthropic-messages",
		reasoning: true,
		thinking: { mode: "anthropic-budget-effort", efforts: [Effort.Low, Effort.Medium, Effort.High] },
	});
	expect(byId.get("claude-sonnet-4.5")).toMatchObject({
		api: "anthropic-messages",
		reasoning: true,
		thinking: { mode: "budget", efforts: [Effort.Low, Effort.Medium, Effort.High] },
	});
	expect(byId.get("grok-code-fast-1")).toMatchObject({
		api: "openai-completions",
		reasoning: true,
	});
	expect(byId.get("grok-code-fast-1")?.thinking).toBeDefined();
});

it("caps tiered Copilot base rows at their default-tier threshold while keeping the full window reachable", () => {
	for (const [baseId, defaultWindow, fullWindow] of [
		["gpt-5.6-luna", 200_000, 1_050_000],
		["gpt-6.2-sol", 272_000, 1_050_000],
		["claude-haiku-5.5", 100_000, 1_000_000],
		["grok-4.7", 200_000, 500_000],
	] as const) {
		// An upstream row reporting the long tier's full window is capped by the KDL limits-patch.
		const built = buildModel({ ...getBundledModel("github-copilot", baseId), contextWindow: fullWindow });
		expect(built.contextWindow).toBe(defaultWindow);
		expect(resolveMaxContextWindow(built)).toBe(fullWindow);
	}
});
afterEach(() => vi.restoreAllMocks());

it("ignores adaptive_thinking outside anthropic-messages and preserves Copilot reference thinking metadata", async () => {
	const realCreateMap = bundledReferences.createBundledReferenceMap;
	spyOn(bundledReferences, "createBundledReferenceMap").mockImplementation(((provider: string) => {
		const refs = realCreateMap(provider);
		if (provider === "github-copilot") {
			const sol = refs.get("gpt-6-sol");
			if (sol) {
				refs.set("gpt-6-sol-routed", {
					...sol,
					id: "gpt-6-sol-routed",
					requestModelId: "gpt-6-sol-wire",
					thinking: {
						mode: "effort",
						efforts: [Effort.Low, Effort.Medium],
						effortRouting: { high: "gpt-6-sol-wire-high" },
					},
				});
				// A cross-provider reference baked for another transport.
				refs.set("gpt-6-sol-crossref", {
					...sol,
					id: "gpt-6-sol-crossref",
					provider: "anthropic",
					thinking: {
						mode: "anthropic-adaptive",
						efforts: [Effort.Low, Effort.High],
						effortMap: { high: "max" },
						supportsDisplay: true,
					},
				});
			}
		}
		return refs;
	}) as typeof realCreateMap);

	const specs = await host(
		{
			id: "gpt-6-sol",
			name: "GPT-6 Sol",
			supported_endpoints: ["/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 872_000, max_output_tokens: 128_000 },
				supports: {
					vision: true,
					streaming: true,
					tool_calls: true,
					adaptive_thinking: true,
					reasoning_effort: ["low", "medium", "high"],
				},
			},
		},
		{
			id: "acme-responses-adaptive",
			name: "Acme Responses Adaptive",
			supported_endpoints: ["/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 500_000, max_prompt_tokens: 372_000, max_output_tokens: 128_000 },
				supports: {
					streaming: true,
					tool_calls: true,
					adaptive_thinking: true,
					reasoning_effort: ["low", "high"],
				},
			},
		},
		{
			id: "gpt-6-sol-routed",
			name: "GPT-6 Sol Routed",
			supported_endpoints: ["/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 872_000, max_output_tokens: 128_000 },
				supports: {
					streaming: true,
					tool_calls: true,
					reasoning_effort: ["low", "medium", "high"],
				},
			},
		},
		{
			id: "gpt-6-sol-crossref",
			name: "GPT-6 Sol Cross",
			supported_endpoints: ["/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 1_000_000, max_prompt_tokens: 872_000, max_output_tokens: 128_000 },
				supports: { streaming: true, tool_calls: true, reasoning_effort: ["low", "medium", "high"] },
			},
		},
		{
			id: "grok-4.7",
			name: "Grok 4.7",
			supported_endpoints: ["/responses"],
			capabilities: {
				type: "chat",
				limits: { max_context_window_tokens: 500_000, max_prompt_tokens: 372_000, max_output_tokens: 128_000 },
				supports: { streaming: true, tool_calls: true, reasoning_effort: ["low", "medium", "high", "xhigh"] },
			},
			billing: {
				token_prices: {
					batch_size: 1_000_000,
					default: { max_prompt_tokens: 200_000, input_price: 200, output_price: 600, cache_read_price: 50 },
					long_context: {
						max_prompt_tokens: 372_000,
						input_price: 400,
						output_price: 1200,
						cache_read_price: 100,
					},
				},
			},
		},
	).fetchDynamicModels?.();

	const byId = new Map(specs?.map(spec => [spec.id, buildModel(spec)]));
	expect(byId.get("gpt-6-sol")).toMatchObject({
		api: "openai-responses",
		thinking: { mode: "effort", efforts: [Effort.Low, Effort.Medium, Effort.High] },
	});
	expect(byId.get("acme-responses-adaptive")).toMatchObject({
		api: "openai-responses",
		thinking: { mode: "effort", efforts: [Effort.Low, Effort.High] },
	});
	expect(byId.get("gpt-6-sol-routed")).toMatchObject({
		requestModelId: "gpt-6-sol-wire",
		thinking: {
			mode: "effort",
			efforts: [Effort.Low, Effort.Medium, Effort.High],
			effortRouting: { high: "gpt-6-sol-wire-high" },
		},
	});
	// Transport metadata from a reference with another thinking mode must not leak onto the Copilot row.
	const crossref = byId.get("gpt-6-sol-crossref");
	expect(crossref?.thinking).toMatchObject({ mode: "effort", efforts: [Effort.Low, Effort.Medium, Effort.High] });
	expect(crossref?.thinking?.effortMap?.high).not.toBe("max");
	expect(crossref?.thinking?.supportsDisplay).toBeUndefined();
	expect(byId.get("grok-4.7-1m")).toMatchObject({
		name: "Grok 4.7 (500K)",
		contextWindow: 500_000,
=======
describe("reference-less Claude model", () => {
	it("derives reasoning + adaptive efforts and synthesizes the 1M sibling", async () => {
		const options = githubCopilotModelManagerOptions({ apiKey: "copilot-test-key", fetch: copilotFetch() });
		const specs = (await options.fetchDynamicModels?.()) ?? [];

		const base = specs.find(m => m.id === "claude-opus-5");
		expect(base).toBeDefined();
		expect(base?.api).toBe("anthropic-messages");
		expect(base?.reasoning).toBe(true);

		// buildModel derives the adaptive effort ladder from the id, matching how
		// bundled Copilot Opus 4.7/4.8 resolve.
		if (!base) throw new Error("missing base spec");
		const built = buildModel(base);
		expect(built.thinking?.mode).toBe("anthropic-adaptive");
		expect(built.thinking?.efforts).toEqual([Effort.Low, Effort.Medium, Effort.High, Effort.XHigh, Effort.Max]);

		const variant = specs.find(m => m.id === "claude-opus-5-1m");
		expect(variant).toBeDefined();
		expect(variant?.requestModelId).toBe("claude-opus-5");
		expect(variant?.contextWindow).toBe(1_000_000);
	});

	it("keeps the model and its 1M sibling alive across an offline read", async () => {
		const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "pi-catalog-copilot-offline-"));
		const cacheDbPath = path.join(tempDir, "models.db");
		try {
			const manager = createModelManager({
				...githubCopilotModelManagerOptions({ apiKey: "copilot-test-key", fetch: copilotFetch() }),
				cacheDbPath,
			});

			const online = await manager.refresh("online");
			expect(online.models.find(m => m.id === "claude-opus-5")).toBeDefined();
			expect(online.models.find(m => m.id === "claude-opus-5-1m")).toBeDefined();

			// The header-restore path drops unrestorable dynamic-only models on
			// offline reads; the trusted COPILOT_API_HEADERS constant must survive.
			const offline = await manager.refresh("offline");
			const opus5 = offline.models.find(m => m.id === "claude-opus-5");
			const opus5_1m = offline.models.find(m => m.id === "claude-opus-5-1m");
			expect(opus5).toBeDefined();
			expect(opus5?.reasoning).toBe(true);
			expect(opus5?.headers?.["X-GitHub-Api-Version"]).toBe("2026-08-01");
			expect(opus5_1m).toBeDefined();
			expect(opus5_1m?.headers?.["X-GitHub-Api-Version"]).toBe("2026-08-01");
		} finally {
			await fs.rm(tempDir, { recursive: true, force: true });
		}
	});

	it("does not fabricate a thinking dial for a pre-thinking reference-less Claude", async () => {
		// A lagging enterprise catalog could surface an old kind-first Claude on
		// the Messages proxy. It must stay non-reasoning so no effort dial is
		// offered for thinking parameters the model would reject.
		const fetchMock = vi.fn(
			async () =>
				new Response(JSON.stringify({ data: [pricedClaudeEntry("claude-sonnet-3.5", "Claude Sonnet 3.5")] }), {
					status: 200,
					headers: { "Content-Type": "application/json" },
				}),
		);
		const options = githubCopilotModelManagerOptions({ apiKey: "copilot-test-key", fetch: fetchMock });
		const specs = (await options.fetchDynamicModels?.()) ?? [];

		const base = specs.find(m => m.id === "claude-sonnet-3.5");
		expect(base).toBeDefined();
		expect(base?.api).toBe("anthropic-messages");
		expect(base?.reasoning).toBe(false);
		if (!base) throw new Error("missing base spec");
		expect(buildModel(base).thinking).toBeUndefined();
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
