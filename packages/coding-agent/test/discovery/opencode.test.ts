import { afterEach, beforeEach, describe, expect, test, vi } from "bun:test";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { type MCPServer, mcpCapability } from "@oh-my-pi/pi-coding-agent/capability/mcp";
import { loadCapability } from "@oh-my-pi/pi-coding-agent/discovery";
import { removeWithRetries } from "@oh-my-pi/pi-utils";
import { writeFile } from "../helpers/tcodingagen30-discovery-builtin";

<<<<<<< HEAD
const OAUTH = {
	clientId: "configured-client",
	clientSecret: "configured-secret",
	scope: "mcp:read mcp:write",
	callbackPort: 53192,
	redirectUri: "http://127.0.0.1:53192/callback",
};
=======
async function loadOpenCodeMcpConfig(cwd: string): Promise<MCPServer[]> {
	const result = await loadCapability<MCPServer>(mcpCapability.id, {
		cwd,
		providers: ["opencode"],
	});
	return result.items;
}
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)

describe("OpenCode MCP discovery", () => {
	let tempDir = "";
	let project = "";

	beforeEach(async () => {
		tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "omp-opencode-mcp-"));
		project = path.join(tempDir, "project");
		vi.spyOn(os, "homedir").mockReturnValue(tempDir);
		// User-level OpenCode config is never loaded: every test asserts the exact project servers.
		writeFile(
			path.join(tempDir, ".config", "opencode", "opencode.jsonc"),
			JSON.stringify({ mcp: { "user-jsonc": { type: "local", command: ["user-server"] } } }),
		);
	});

	afterEach(async () => {
		vi.restoreAllMocks();
		await removeWithRetries(tempDir);
	});

<<<<<<< HEAD
	/** Writes `config` (JSONC text, or an object to serialize) to `project/<file>`. */
	function writeConfig(file: string, config: string | object): void {
		writeFile(path.join(project, file), typeof config === "string" ? config : JSON.stringify(config));
	}

	async function loadServers(): Promise<MCPServer[]> {
		return (await loadCapability<MCPServer>(mcpCapability.id, { cwd: project, providers: ["opencode"] })).items;
	}

	test.each<[string, string, string | object, Partial<MCPServer>]>([
		[
			"OpenCode v2 servers rather than the mcp.servers container",
			"opencode.jsonc",
			{ mcp: { timeout: 10_000, servers: { demo: { type: "local", command: ["node", "demo.js"] } } } },
			{ name: "demo", command: "node", args: ["demo.js"], transport: "stdio" },
		],
		[
			"a legacy flat server named servers",
			"opencode.json",
			{ mcp: { servers: { type: "local", command: ["node", "legacy.js"] } } },
			{ name: "servers", command: "node", args: ["legacy.js"] },
		],
		[
			"comments in opencode.json",
			"opencode.json",
			`{
				// OpenCode parses either extension as JSONC.
				"mcp": { "commented-json": { "type": "local", "command": ["commented-server"] } }
			}`,
			{ name: "commented-json", command: "commented-server" },
		],
		[
			"OAuth settings from remote servers",
			"opencode.json",
			{ mcp: { service: { type: "remote", url: "https://mcp.example.com/mcp", oauth: OAUTH } } },
			{ name: "service", oauth: OAUTH },
		],
	])("loads %s", async (_, file, config, expected) => {
		writeConfig(file, config);
		expect(await loadServers()).toEqual([expect.objectContaining(expected)]);
	});

	test("resolves same-named servers by precedence: opencode.json < opencode.jsonc < .opencode/opencode.jsonc", async () => {
		writeConfig("opencode.json", {
			model: "root-model",
			mcp: { shared: { type: "local", command: ["root-json-server"], enabled: true } },
		});
		writeConfig("opencode.jsonc", {
			mcp: { shared: { type: "local", command: ["root-jsonc-server"], enabled: false } },
		});
		writeConfig(
			".opencode/opencode.jsonc",
			`{
				// Project .opencode config has the highest precedence.
				"model": "dotdir-model",
				"mcp": { "shared": { "type": "local", "command": ["dotdir-server"], "enabled": false } }
			}`,
		);

		expect(await loadServers()).toEqual([
			expect.objectContaining({ name: "shared", command: "dotdir-server", transport: "stdio", enabled: false }),
		]);
	});

	// A partial .opencode override, flat or inside the v2 servers container, keeps the root command and merges env.
	test.each([
		["a legacy flat", { mcp: { demo: { timeout: 5000, environment: { REGION: "eu" } } } }, { timeout: 5000 }],
		["a v2", { mcp: { timeout: 10_000, servers: { demo: { environment: { REGION: "eu" } } } } }, {}],
	])("inherits lower-precedence fields on %s partial override", async (_, override, extra) => {
		writeConfig("opencode.json", {
			mcp: { demo: { type: "local", command: ["node", "demo.js"], environment: { TOKEN: "root" } } },
		});
		writeConfig(".opencode/opencode.jsonc", override);

		expect(await loadServers()).toEqual([
=======
	test("ignores user-level OpenCode config", async () => {
		const projectDir = path.join(tempDir, "project");
		const userConfigDir = path.join(tempDir, ".config", "opencode");
		await fs.mkdir(projectDir);
		await fs.mkdir(userConfigDir, { recursive: true });

		await fs.writeFile(
			path.join(userConfigDir, "opencode.jsonc"),
			JSON.stringify({ mcp: { "user-jsonc": { type: "local", command: ["user-server"] } } }),
		);
		await fs.writeFile(
			path.join(projectDir, "opencode.jsonc"),
			JSON.stringify({ mcp: { "project-jsonc": { type: "local", command: ["project-server"] } } }),
		);

		const servers = await loadOpenCodeMcpConfig(projectDir);

		expect(servers).toEqual([expect.objectContaining({ name: "project-jsonc", command: "project-server" })]);
	});

	test("discovers OpenCode v2 servers rather than the mcp.servers container", async () => {
		await fs.writeFile(
			path.join(tempDir, "opencode.jsonc"),
			JSON.stringify({
				mcp: {
					timeout: 10_000,
					servers: {
						demo: { type: "local", command: ["node", "demo.js"] },
					},
				},
			}),
		);

		const servers = await loadOpenCodeMcpConfig(tempDir);

		expect(servers).toEqual([
			expect.objectContaining({ name: "demo", command: "node", args: ["demo.js"], transport: "stdio" }),
		]);
	});

	test("merges v2 overrides with legacy flat servers across config layers", async () => {
		const projectDir = path.join(tempDir, "project");
		await fs.mkdir(path.join(projectDir, ".opencode"), { recursive: true });

		await fs.writeFile(
			path.join(projectDir, "opencode.json"),
			JSON.stringify({
				mcp: {
					demo: { type: "local", command: ["node", "demo.js"], environment: { TOKEN: "root" } },
				},
			}),
		);
		await fs.writeFile(
			path.join(projectDir, ".opencode", "opencode.jsonc"),
			JSON.stringify({
				mcp: { timeout: 10_000, servers: { demo: { environment: { REGION: "project" } } } },
			}),
		);

		const servers = await loadOpenCodeMcpConfig(projectDir);

		expect(servers).toEqual([
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
			expect.objectContaining({
				name: "demo",
				command: "node",
				args: ["demo.js"],
<<<<<<< HEAD
				transport: "stdio",
				env: { TOKEN: "root", REGION: "eu" },
				...extra,
=======
				env: { TOKEN: "root", REGION: "project" },
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
			}),
		]);
	});

<<<<<<< HEAD
	test("normalizes array and scalar commands and OpenCode environment fields", async () => {
		writeConfig("opencode.json", {
			mcp: {
				github: {
					type: "local",
					command: ["npx", "-y", "@modelcontextprotocol/server-github"],
					environment: { GITHUB_PERSONAL_ACCESS_TOKEN: "token" },
					enabled: true,
=======
	test("keeps a legacy flat server named servers", async () => {
		await fs.writeFile(
			path.join(tempDir, "opencode.json"),
			JSON.stringify({ mcp: { servers: { type: "local", command: ["node", "legacy.js"] } } }),
		);

		const servers = await loadOpenCodeMcpConfig(tempDir);

		expect(servers).toEqual([expect.objectContaining({ name: "servers", command: "node", args: ["legacy.js"] })]);
	});

	test("loads project .opencode config after project-root config", async () => {
		const projectDir = path.join(tempDir, "project");
		const projectConfigDir = path.join(projectDir, ".opencode");
		await fs.mkdir(projectConfigDir, { recursive: true });

		await fs.writeFile(
			path.join(projectDir, "opencode.json"),
			JSON.stringify({
				model: "root-model",
				mcp: { shared: { type: "local", command: ["root-server"] } },
			}),
		);
		await fs.writeFile(
			path.join(projectConfigDir, "opencode.jsonc"),
			`{
				// Project .opencode config has higher precedence.
				"model": "dotdir-model",
				"mcp": { "shared": { "command": ["dotdir-server"] } }
			}`,
		);

		const servers = await loadOpenCodeMcpConfig(projectDir);

		expect(servers.filter(server => server.name === "shared")).toEqual([
			expect.objectContaining({ command: "dotdir-server", transport: "stdio" }),
		]);
	});

	test("resolves same-named MCP servers by OpenCode precedence", async () => {
		const projectDir = path.join(tempDir, "project");
		const projectConfigDir = path.join(projectDir, ".opencode");
		await fs.mkdir(projectConfigDir, { recursive: true });

		// Lowest precedence: project-root opencode.json enables "shared" with the root command.
		await fs.writeFile(
			path.join(projectDir, "opencode.json"),
			JSON.stringify({
				mcp: { shared: { type: "local", command: ["root-json-server"], enabled: true } },
			}),
		);
		// Higher precedence: project-root opencode.jsonc disables it with a different command.
		await fs.writeFile(
			path.join(projectDir, "opencode.jsonc"),
			JSON.stringify({
				mcp: { shared: { type: "local", command: ["root-jsonc-server"], enabled: false } },
			}),
		);
		// Highest precedence: .opencode/opencode.jsonc wins outright.
		await fs.writeFile(
			path.join(projectConfigDir, "opencode.jsonc"),
			`{ "mcp": { "shared": { "type": "local", "command": ["dotdir-server"], "enabled": false } } }`,
		);

		const servers = await loadOpenCodeMcpConfig(projectDir);
		const shared = servers.filter(server => server.name === "shared");

		expect(shared).toHaveLength(1);
		expect(shared[0]).toMatchObject({ command: "dotdir-server", enabled: false });
	});

	test("preserves OAuth settings from remote OpenCode MCP servers", async () => {
		await fs.writeFile(
			path.join(tempDir, "opencode.json"),
			JSON.stringify({
				mcp: {
					service: {
						type: "remote",
						url: "https://mcp.example.com/mcp",
						oauth: {
							clientId: "configured-client",
							clientSecret: "configured-secret",
							scope: "mcp:read mcp:write",
							callbackPort: 53192,
							redirectUri: "http://127.0.0.1:53192/callback",
						},
					},
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
				},
				firecrawl: { type: "local", command: ["firecrawl-mcp"], env: { FIRECRAWL_API_KEY: "legacy-token" } },
				plain: { type: "local", command: "server-bin" },
			},
		});

<<<<<<< HEAD
		const byName = Object.fromEntries((await loadServers()).map(server => [server.name, server]));
=======
	test("inherits lower-precedence fields on partial overrides", async () => {
		const projectDir = path.join(tempDir, "project");
		await fs.mkdir(path.join(projectDir, ".opencode"), { recursive: true });

		// Project-root config carries the full definition.
		await fs.writeFile(
			path.join(projectDir, "opencode.json"),
			JSON.stringify({
				mcp: {
					github: {
						type: "local",
						command: ["gh-server"],
						environment: { TOKEN: "root-token" },
					},
				},
			}),
		);
		// .opencode config overrides only a single field; command/env must survive.
		await fs.writeFile(
			path.join(projectDir, ".opencode", "opencode.jsonc"),
			`{ "mcp": { "github": { "timeout": 5000, "environment": { "REGION": "eu" } } } }`,
		);

		const servers = await loadOpenCodeMcpConfig(projectDir);
		const github = servers.filter(server => server.name === "github");

		expect(github).toHaveLength(1);
		expect(github[0]).toMatchObject({
			command: "gh-server",
			transport: "stdio",
			timeout: 5000,
			env: { TOKEN: "root-token", REGION: "eu" },
		});
	});

	test("parses comments in opencode.json", async () => {
		await fs.writeFile(
			path.join(tempDir, "opencode.json"),
			`{
				// OpenCode parses either extension as JSONC.
				"mcp": {
					"commented-json": {
						"type": "local",
						"command": ["commented-server"]
					}
				}
			}`,
		);

		const servers = await loadOpenCodeMcpConfig(tempDir);

		expect(servers).toEqual([
			expect.objectContaining({
				name: "commented-json",
				command: "commented-server",
			}),
		]);
	});
	test("normalizes array commands and OpenCode environment fields", async () => {
		await fs.writeFile(
			path.join(tempDir, "opencode.json"),
			JSON.stringify({
				mcp: {
					sequentialthinking: {
						type: "local",
						command: ["npx", "-y", "@modelcontextprotocol/server-sequential-thinking"],
						enabled: true,
					},
					github: {
						type: "local",
						command: ["npx", "-y", "@modelcontextprotocol/server-github"],
						environment: {
							GITHUB_PERSONAL_ACCESS_TOKEN: "token",
						},
						enabled: true,
					},
					firecrawl: {
						type: "local",
						command: ["firecrawl-mcp"],
						env: {
							FIRECRAWL_API_KEY: "legacy-token",
						},
					},
				},
			}),
		);

		const servers = await loadOpenCodeMcpConfig(tempDir);
		const byName = Object.fromEntries(servers.map(server => [server.name, server]));

		expect(byName.sequentialthinking).toMatchObject({
			command: "npx",
			args: ["-y", "@modelcontextprotocol/server-sequential-thinking"],
			transport: "stdio",
		});
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
		expect(byName.github).toMatchObject({
			command: "npx",
			args: ["-y", "@modelcontextprotocol/server-github"],
			env: { GITHUB_PERSONAL_ACCESS_TOKEN: "token" },
			transport: "stdio",
		});
		expect(byName.firecrawl).toMatchObject({
			command: "firecrawl-mcp",
			env: { FIRECRAWL_API_KEY: "legacy-token" },
			transport: "stdio",
		});
		// Single-element and scalar commands carry no empty args.
		expect(byName.firecrawl?.args).toBeUndefined();
		expect(byName.plain).toMatchObject({ command: "server-bin" });
		expect(byName.plain?.args).toBeUndefined();
	});

	test("expands OpenCode {env:VAR} and {file:path} substitutions", async () => {
		writeFile(path.join(project, "mcp-key.txt"), "file-token\n");
		const remote = (url: string, auth: string) => ({ type: "remote", url, headers: { Authorization: auth } });
		writeConfig("opencode.json", {
			mcp: {
				"env-server": remote("https://mcp.example.xyz/{env:OMP_TEST_MCP_PATH}", "Bearer {env:OMP_TEST_MCP_KEY}"),
				"file-server": remote("https://mcp.example.xyz/mcp", "Bearer {file:./mcp-key.txt}"),
				"missing-server": remote("https://mcp.example.xyz/mcp", "Bearer {env:OMP_TEST_MCP_ABSENT}"),
			},
		});

		delete Bun.env.OMP_TEST_MCP_ABSENT;
		Bun.env.OMP_TEST_MCP_KEY = "secret-token";
		Bun.env.OMP_TEST_MCP_PATH = "mcp/server";
		try {
			const byName = Object.fromEntries((await loadServers()).map(server => [server.name, server]));
			expect(byName["env-server"]).toMatchObject({
				url: "https://mcp.example.xyz/mcp/server",
				headers: { Authorization: "Bearer secret-token" },
			});
			expect(byName["file-server"]?.headers).toEqual({ Authorization: "Bearer file-token" });
			// Unset env expands to empty string, matching OpenCode — never the literal token.
			expect(byName["missing-server"]?.headers).toEqual({ Authorization: "Bearer " });
		} finally {
			delete Bun.env.OMP_TEST_MCP_KEY;
			delete Bun.env.OMP_TEST_MCP_PATH;
		}
	});
});
