import { describe, expect, test } from "bun:test";
import { getEnvApiKey } from "@oh-my-pi/pi-ai/env-api-key";
import { getOAuthProviders } from "@oh-my-pi/pi-ai/registry/oauth";
import { restoreEnvAfterEach } from "./helpers/ucatalog2";

restoreEnvAfterEach("DEEPSEEK_API_KEY");

describe("DeepSeek built-in provider", () => {
	test("registers DeepSeek as an API-key login provider", () => {
		const provider = getOAuthProviders().find(item => item.id === "deepseek");
		expect(provider?.name).toBe("DeepSeek");
		expect(provider?.available).toBe(true);
	});

	test("resolves DEEPSEEK_API_KEY via env", () => {
		Bun.env.DEEPSEEK_API_KEY = "deepseek-test-key";
		expect(getEnvApiKey("deepseek")).toBe("deepseek-test-key");
	});
});
