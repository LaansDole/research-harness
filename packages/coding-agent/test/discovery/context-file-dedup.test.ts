import { describe, expect, test } from "bun:test";
import { type ContextFile, contextFileCapability } from "@oh-my-pi/pi-coding-agent/capability/context-file";

function contextFile(path: string, level: ContextFile["level"], depth?: number): ContextFile {
	return { path, level, depth, content: "x", _source: { provider: "test", providerName: "Test", path, level } };
}

describe("contextFileCapability", () => {
	const key = contextFileCapability.key.bind(contextFileCapability);

<<<<<<< HEAD
	test("user files share one key; project keys group by depth (default 0) and never collide with user", () => {
		expect(key(contextFile("/home/user/.omp/agent/AGENTS.md", "user"))).toBe("user");
		expect(key(contextFile("/home/user/.agents/AGENTS.md", "user"))).toBe("user");
		expect(key(contextFile("/repo/AGENTS.md", "project", 0))).toBe(
			key(contextFile("/repo/.claude/CLAUDE.md", "project", 0)),
		);
		expect(key(contextFile("/repo/AGENTS.md", "project"))).toBe(key(contextFile("/repo/AGENTS.md", "project", 0)));

		const projectKeys = new Set(
			Array.from({ length: 20 }, (_, depth) => key(contextFile("/repo/AGENTS.md", "project", depth))),
		);
		expect(projectKeys.size).toBe(20);
		expect(projectKeys.has("user")).toBe(false);
=======
	test("user-level files share the same key regardless of depth", () => {
		const a = makeContextFile({ path: "/home/user/.omp/agent/AGENTS.md", level: "user" });
		const b = makeContextFile({ path: "/home/user/.agents/AGENTS.md", level: "user" });
		expect(key(a)).toBe("user");
		expect(key(b)).toBe("user");
		expect(key(a)).toBe(key(b));
>>>>>>> c14ad6c5db (refactor(discovery): pruned foreign user-level config and minor providers)
	});

	test("validate rejects only a missing path", () => {
		expect(contextFileCapability.validate!(contextFile("/repo/AGENTS.md", "project", 0))).toBeUndefined();
		expect(contextFileCapability.validate!(contextFile("", "project"))).toBe("Missing path");
	});
});
