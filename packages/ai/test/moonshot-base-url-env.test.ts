<<<<<<< HEAD
import { expect, test } from "bun:test";
import { resolveOpenAIRequestSetup } from "@oh-my-pi/pi-ai/providers/openai-shared";
import { withEnv } from "./helpers";
import { expectBearerProbe, loginAttempt } from "./helpers/uai9";

const china = "https://api.moonshot.cn/v1";
const international = "https://api.moonshot.ai/v1";

test.each([
	["moonshot", "kimi-k2.7-code", international, china, china],
	["moonshot", "kimi-k2.7-code", international, undefined, international],
	["openai", "gpt-5.5", "https://api.openai.com/v1", china, "https://api.openai.com/v1"],
] as const)(
	"routes %s/%s when MOONSHOT_BASE_URL is set or absent",
	async (provider, id, baseUrl, override, expected) => {
		await withEnv({ MOONSHOT_BASE_URL: override }, () => {
			const model = {
				provider,
				id,
				baseUrl,
				api: "openai-completions",
				reasoning: provider === "moonshot",
			} as const;
			expect(resolveOpenAIRequestSetup(model, { apiKey: "test-key", messages: [] }).baseUrl).toBe(expected);
		});
	},
);

test("validates Moonshot keys at the configured endpoint without double slashes", async () => {
	await withEnv({ MOONSHOT_BASE_URL: `${china}/` }, async () => {
		const { login, requests } = loginAttempt("moonshot", " sk-china-key ", () => Response.json({ data: [] }));
		expect(await login()).toBe("sk-china-key");
		expectBearerProbe(requests, `${china}/models`, "sk-china-key");
=======
import { afterEach, describe, expect, test, vi } from "bun:test";
import { resolveOpenAIRequestSetup } from "@oh-my-pi/pi-ai/providers/openai-shared";
import { getProviderDefinition } from "@oh-my-pi/pi-ai/registry/registry";
import type { FetchImpl } from "@oh-my-pi/pi-ai/types";

const loginMoonshot = getProviderDefinition("moonshot")!.login!;

const ORIGINAL_MOONSHOT_BASE_URL = Bun.env.MOONSHOT_BASE_URL;

function restoreMoonshotBaseUrl(): void {
	if (ORIGINAL_MOONSHOT_BASE_URL === undefined) {
		delete Bun.env.MOONSHOT_BASE_URL;
		return;
	}
	Bun.env.MOONSHOT_BASE_URL = ORIGINAL_MOONSHOT_BASE_URL;
}

afterEach(() => {
	restoreMoonshotBaseUrl();
});

describe("MOONSHOT_BASE_URL", () => {
	// Mirrors the bundled `kimi-k2.7-code` catalog entry, whose baseUrl is
	// hardcoded to the international platform (`api.moonshot.ai`).
	const moonshotModel = {
		provider: "moonshot",
		id: "kimi-k2.7-code",
		api: "openai-completions",
		reasoning: true,
		baseUrl: "https://api.moonshot.ai/v1",
	} as const;

	test("redirects the moonshot provider to api.moonshot.cn when MOONSHOT_BASE_URL is set", () => {
		Bun.env.MOONSHOT_BASE_URL = "https://api.moonshot.cn/v1";
		const setup = resolveOpenAIRequestSetup(moonshotModel, {
			apiKey: "sk-china-key",
			messages: [],
		});
		expect(setup.baseUrl).toBe("https://api.moonshot.cn/v1");
	});

	test("keeps the bundled international endpoint when MOONSHOT_BASE_URL is unset", () => {
		delete Bun.env.MOONSHOT_BASE_URL;
		const setup = resolveOpenAIRequestSetup(moonshotModel, {
			apiKey: "sk-intl-key",
			messages: [],
		});
		expect(setup.baseUrl).toBe("https://api.moonshot.ai/v1");
	});

	test("validates login against the configured Moonshot endpoint", async () => {
		Bun.env.MOONSHOT_BASE_URL = "https://api.moonshot.cn/v1/";
		const fetchMock: FetchImpl = vi.fn(async (input: string | URL | Request) => {
			const url = typeof input === "string" ? input : input.toString();
			expect(url).toBe("https://api.moonshot.cn/v1/models");
			return new Response(JSON.stringify({ object: "list", data: [] }), { status: 200 });
		});

		const apiKey = await loginMoonshot({
			onPrompt: async () => " sk-china-key ",
			fetch: fetchMock,
		});

		expect(apiKey).toBe("sk-china-key");
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	test("does not redirect other openai-completions providers", () => {
		Bun.env.MOONSHOT_BASE_URL = "https://api.moonshot.cn/v1";
		const setup = resolveOpenAIRequestSetup(
			{
				provider: "openai",
				id: "gpt-5.5",
				api: "openai-completions",
				reasoning: false,
				baseUrl: "https://api.openai.com/v1",
			} as const,
			{ apiKey: "sk-openai", messages: [] },
		);
		expect(setup.baseUrl).toBe("https://api.openai.com/v1");
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
