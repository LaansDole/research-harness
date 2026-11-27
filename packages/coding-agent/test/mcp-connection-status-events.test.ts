import { expect, it } from "bun:test";
import { MCPManager } from "@oh-my-pi/pi-coding-agent/mcp/manager";
import type { McpConnectionStatusEvent } from "@oh-my-pi/pi-coding-agent/mcp/startup-events";
import { TempDir } from "@oh-my-pi/pi-utils";

it("reports connecting, success, and failure from discovered servers, with the failure's source path", async () => {
	using dir = TempDir.createSync("@omp-mcp-status-");
	const manager = new MCPManager(dir.path());
	const events: McpConnectionStatusEvent[] = [];
	const sourcePath = dir.join(".codex", "config.toml");
	try {
		const result = await manager.connectServers(
			{
				alpha: {
					type: "stdio",
					command: process.execPath,
					args: [`${import.meta.dir}/fixtures/many-tools-mcp.ts`],
				},
				invalid: { type: "stdio", command: "" },
				missing: { type: "stdio", command: dir.join("missing-mcp-server") },
			},
			{ missing: { provider: "codex", providerName: "Codex", path: sourcePath, level: "project" } },
			event => events.push(event),
			0, // Wait for every fixture to settle.
		);
		const invalid = 'Server "invalid": stdio server requires "command" field';
		const missing = result.errors.get("missing") ?? "";
		expect(result.connectedServers).toEqual(["alpha"]);
		expect(result.errors.get("invalid")).toBe(invalid);
		expect(missing).toMatch(/ENOENT|No such file|not found/i);
		expect(events[0]).toEqual({ type: "connecting", serverNames: ["alpha", "invalid", "missing"] });
		expect(events).toHaveLength(4);
		expect(events.slice(1)).toEqual(
			expect.arrayContaining([
				{ type: "connected", serverName: "alpha" },
<<<<<<< HEAD
				{ type: "failed", serverName: "invalid", error: invalid },
				{ type: "failed", serverName: "missing", error: missing, sourcePath },
			]),
		);
	} finally {
		await manager.disconnectAll();
	}
=======
			]);
		} finally {
			await manager.disconnectAll();
		}
	});

	it("includes the originating config path when a discovered server fails to start", async () => {
		const manager = new MCPManager(workDir);
		const events: McpConnectionStatusEvent[] = [];
		const missingCommand = path.join(workDir, "missing-mcp-server");
		const configPath = path.join(workDir, ".codex", "config.toml");

		try {
			const result = await manager.connectServers(
				{
					broken: {
						type: "stdio",
						command: missingCommand,
					},
				},
				{
					broken: {
						provider: "codex",
						providerName: "Codex",
						path: configPath,
						level: "project",
					},
				},
				event => events.push(event),
				0,
			);

			const message = result.errors.get("broken") ?? "";
			expect(message).toMatch(/ENOENT|No such file|not found/i);
			expect(events).toEqual([
				{ type: "connecting", serverNames: ["broken"] },
				{
					type: "failed",
					serverName: "broken",
					error: message,
					sourcePath: configPath,
				},
			]);
		} finally {
			await manager.disconnectAll();
		}
	});
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
});
