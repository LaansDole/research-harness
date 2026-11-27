import { afterAll, describe, expect, it } from "bun:test";
<<<<<<< HEAD
import { currentTheme, setCurrentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { mountTreeSelector, renderTreeSelector } from "../../helpers/tree-selector";
import { messageNode, treeNode } from "../../helpers/ucodingagen12";
=======
import type { SessionEntry, SessionTreeNode } from "@oh-my-pi/pi-coding-agent/session/session-entries";
import { mountTreeSelector, renderTreeSelector } from "../../helpers/tree-selector";
import { currentTheme, setCurrentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)

const restoreTheme = currentTheme();
afterAll(() => setCurrentTheme(restoreTheme));

<<<<<<< HEAD
describe("tree-selector empty-state messaging", () => {
	it("explains that the filter — not missing data — is hiding entries on a fresh session", () => {
		// What `sdk.ts` writes on session start: bookkeeping entries the default filter hides.
		const root = treeNode({ type: "model_change", model: "anthropic/claude-sonnet-4-20250514" });
		const leaf = treeNode({ type: "thinking_level_change", thinkingLevel: "medium" }, root);
		const text = renderTreeSelector({ roots: [root], currentLeafId: leaf.entry.id }, { rows: 60 });
		// The hint and recovery key, and the real total rather than 0/0.
		expect(text).toContain("hidden by the current filter");
		expect(text).toContain("[default]");
=======
function freshSessionTree(): SessionTreeNode[] {
	// Mirror what `sdk.ts` writes on session start: a `model_change` plus a
	// `thinking_level_change`. Both are settings/bookkeeping entries that the
	// tree selector's default filter hides — a fresh session contains nothing
	// else, so the selector sees `flatNodes.length === 2`, `filteredNodes.length === 0`.
	const modelChange: SessionEntry = {
		type: "model_change",
		id: "e1",
		parentId: null,
		timestamp: new Date().toISOString(),
		model: "anthropic/claude-sonnet-4-20250514",
	};
	const thinkingChange: SessionEntry = {
		type: "thinking_level_change",
		id: "e2",
		parentId: "e1",
		timestamp: new Date().toISOString(),
		thinkingLevel: "medium",
	};
	return [
		{
			entry: modelChange,
			children: [{ entry: thinkingChange, children: [] }],
		},
	];
}

function userMessageTree(): SessionTreeNode[] {
	const entry: SessionEntry = {
		type: "message",
		id: "e1",
		parentId: null,
		timestamp: new Date().toISOString(),
		message: { role: "user", content: "hello there", timestamp: 1 },
	};
	return [{ entry, children: [] }];
}

describe("tree-selector empty-state messaging", () => {
	it("explains that the filter — not missing data — is hiding entries on a fresh session", () => {
		const text = renderTreeSelector({ roots: freshSessionTree(), currentLeafId: "e2" }, { rows: 60 });

		// Filter-hiding hint and recovery key must both be present so the user knows
		// the panel isn't broken and can widen the view without leaving the screen.
		expect(text).toContain("hidden by the current filter");
		expect(text).toContain("[default]");
		// Total count must reflect the real flatNodes count, not 0/0 (otherwise the
		// "filter hides things" framing is unconvincing).
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
		expect(text).toContain("(0/2)");
	});

	it("explains a zero-result search as a search problem, not a filter problem", () => {
<<<<<<< HEAD
		const root = messageNode("user", "hello there");
		const term = mountTreeSelector({ roots: [root], currentLeafId: root.entry.id }, { rows: 60 });
		term.type("z");
		const text = term.screen().join("\n");
		term.dispose();
		expect(text).toContain('No entries match search "z"');
=======
		const term = mountTreeSelector({ roots: userMessageTree(), currentLeafId: "e1" }, { rows: 60 });
		// Type a character that won't match anything in the tree.
		term.type("z");
		const text = term.screen().join("\n");
		term.dispose();

		expect(text).toContain('No entries match search "z"');
		// Must NOT misattribute the empty result to the filter mode.
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
		expect(text).not.toContain("hidden by the current filter");
	});

	it("falls back to the bare 'No entries found' line when the tree is genuinely empty", () => {
		const text = renderTreeSelector({ roots: [], currentLeafId: null }, { rows: 60 });
<<<<<<< HEAD
		expect(text).toContain("No entries found");
		expect(text).toContain("(0/0)");
=======

		expect(text).toContain("No entries found");
		expect(text).toContain("(0/0)");
		// Don't tell the user to widen the filter when there's nothing to widen to.
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
		expect(text).not.toContain("hidden by the current filter");
	});
});
