import { afterAll, describe, expect, it } from "bun:test";
<<<<<<< HEAD
import type { SessionTreeNode } from "@oh-my-pi/pi-coding-agent/session/session-entries";
import { currentTheme, setCurrentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { treeListRows } from "../../helpers/tree-selector";
import { messageChain, messageNode, rowWith, treeNode } from "../../helpers/ucodingagen12";
=======
import type { AgentMessage } from "@oh-my-pi/pi-agent-core";
import type { SessionEntry, SessionTreeNode } from "@oh-my-pi/pi-coding-agent/session/session-entries";
import { treeListRows } from "../../helpers/tree-selector";
import { currentTheme, setCurrentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)

const restoreTheme = currentTheme();
afterAll(() => setCurrentTheme(restoreTheme));

<<<<<<< HEAD
const rows = (roots: SessionTreeNode[], leaf: SessionTreeNode) =>
	treeListRows({ roots, currentLeafId: leaf.entry.id }, { columns: 120, rows: 60 });

/** `original → resp` forking into two user heads; the second is the active branch (renders last, after the side branch closes). */
function forked() {
	const root = messageNode("user", "original");
	const fork = messageNode("assistant", "resp", root);
	const branch1 = messageNode("user", "branch1 head", fork);
	const branch2 = messageNode("user", "branch2 head", fork);
	return { root, branch1, leaf: messageNode("user", "fix it all", branch2) };
}

describe("linear branch continuations stay compact", () => {
	// Linear continuations align with their branch head: indenting them another level
	// disconnects the vertical anchor and makes heavily branched conversations drift right.
	it("aligns descendants of a last sibling with the branch head", () => {
		const { root, branch1, leaf } = forked();
		messageChain(branch1, ["assistant", "chain-asst-1"], ["user", "chain-user-2"]);
		const rendered = rows([root], leaf);

		const branch1Row = rowWith(rendered, "user: branch1 head");
		expect(branch1Row).toMatch(/└─\s+user: branch1 head/);
		const head = branch1Row.indexOf("user: branch1 head");
		for (const needle of ["assistant: chain-asst-1", "user: chain-user-2"]) {
			const row = rowWith(rendered, needle);
=======
let counter = 0;
function makeNode(role: "user" | "assistant", text: string, parentId: string | null = null): SessionTreeNode {
	const id = `e${counter++}`;
	const message: AgentMessage =
		role === "user"
			? { role: "user", content: text, timestamp: counter }
			: ({
					role: "assistant",
					content: [{ type: "text", text }],
					timestamp: counter,
					stopReason: "stop",
				} as AgentMessage);
	const entry: SessionEntry = {
		type: "message",
		id,
		parentId,
		timestamp: new Date().toISOString(),
		message,
	};
	return { entry, children: [] };
}

function chain(parent: SessionTreeNode, ...specs: Array<["user" | "assistant", string]>): SessionTreeNode {
	let cur = parent;
	for (const [role, text] of specs) {
		const n = makeNode(role, text, cur.entry.id);
		cur.children.push(n);
		cur = n;
	}
	return cur;
}

function renderStripped(tree: SessionTreeNode[], leafId: string, width = 120): string[] {
	return treeListRows({ roots: tree, currentLeafId: leafId }, { columns: width, rows: 60 });
}

describe("linear branch continuations stay compact", () => {
	// Linear continuations should align with their branch head. Indenting them
	// another level leaves the vertical anchor disconnected from the branch
	// connector and makes heavily branched conversations drift right.
	it("aligns descendants of a last sibling with the branch head", () => {
		const root = makeNode("user", "original");
		const rootAsst = makeNode("assistant", "resp", root.entry.id);
		root.children.push(rootAsst);

		// rootAsst branches; branch2 is active (renders first), branch1 is last.
		const branch1 = makeNode("user", "branch1 head", rootAsst.entry.id);
		const branch2 = makeNode("user", "branch2 head", rootAsst.entry.id);
		rootAsst.children.push(branch1, branch2);

		// Chain descendants under branch1 (the LAST sibling) — these are the
		// rows that used to lose the gutter.
		const chain1 = makeNode("assistant", "chain-asst-1", branch1.entry.id);
		branch1.children.push(chain1);
		const chain2 = makeNode("user", "chain-user-2", chain1.entry.id);
		chain1.children.push(chain2);

		const fixIt = makeNode("user", "fix it all", branch2.entry.id);
		branch2.children.push(fixIt);

		const rendered = renderStripped([root], fixIt.entry.id);

		const findRow = (needle: string): string => {
			const row = rendered.find(line => line.includes(needle));
			if (!row) throw new Error(`row containing ${JSON.stringify(needle)} not rendered`);
			return row;
		};

		// Branch1 is the last sibling at level 1, so its own connector is `└─`.
		const branch1Row = findRow("user: branch1 head");
		expect(branch1Row).toMatch(/└─\s+user: branch1 head/);
		const head = branch1Row.indexOf("user: branch1 head");

		// The terminal branch has no continuing sibling gutter. Its linear
		// descendants align with the branch head instead of inventing a
		// disconnected vertical one level farther right.
		for (const needle of ["assistant: chain-asst-1", "user: chain-user-2"]) {
			const row = findRow(needle);
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
			expect(row).not.toContain("│");
			expect(row.indexOf(needle)).toBe(head);
		}
	});

<<<<<<< HEAD
	// A fork inside a side branch follows the same rule: its larger branch (the newer of equals) goes on at the side
	// head's depth, the other closes under it first, and no `│` floats below the side branch's own `└─`.
	it("lays a fork inside a side branch out as the main line is laid out", () => {
		const { root, branch1, leaf } = forked();
		const d = messageNode("user", "grandchild d", branch1);
		const c = messageNode("user", "grandchild c", branch1);
		messageNode("assistant", "c continuation", c);
		messageNode("assistant", "d continuation", d);
		const rendered = rows([root], leaf);

		const headRow = rowWith(rendered, "user: branch1 head");
		const head = headRow.indexOf("user: branch1 head");
		const dRow = rowWith(rendered, "user: grandchild d");
		expect(dRow).toMatch(/└─ user: grandchild d/);
		expect(dRow.search(/└─/)).toBe(head);
		expect(rowWith(rendered, "assistant: d continuation").indexOf("assistant: d continuation")).toBe(
			dRow.indexOf("user: grandchild d"),
		);
		for (const needle of ["user: grandchild c", "assistant: c continuation"]) {
			const row = rowWith(rendered, needle);
			expect(row).not.toMatch(/[│├└]/);
			expect(row.indexOf(needle)).toBe(head);
		}
		// The side branch closes before the line it left goes on.
		expect(rendered.indexOf(dRow)).toBeLessThan(rendered.indexOf(rowWith(rendered, "user: grandchild c")));
		expect(rendered.indexOf(headRow)).toBeLessThan(rendered.indexOf(rowWith(rendered, "user: branch2 head")));
	});

	// A side branch whose linear chain branches again keeps every row at its logical depth.
	it("aligns chain rows with their branch heads and closes each side branch before its line goes on", () => {
		const root = messageNode("user", "proceed with implementation");
		const asst = messageNode("assistant", "resp", root);
		const b1 = messageNode("user", "first review head", asst);
		messageNode("user", "plain review head", asst);
		const b3 = messageNode("user", "second review head", asst);
		const leaf = messageChain(b1, ["assistant", "b1 reply"], ["user", "active leaf"]);
		const revAsst = messageChain(b3, ["assistant", "fix-asst"], ["user", "fix it all"], ["assistant", "rev-asst"]);
		const t1 = messageNode("user", "review the fixes", revAsst);
		messageNode("user", "other thread", revAsst);
		messageChain(t1, ["user", "all findings done"], ["user", "still have findings"]);
		const rendered = rows([root], leaf);

		expect(rowWith(rendered, "user: plain review head")).toMatch(/├─ \S/);
		const headRow = rowWith(rendered, "user: second review head");
		expect(headRow).toMatch(/└─ \S/);
		const head = headRow.indexOf("user: second review head");
		const otherRow = rowWith(rendered, "user: other thread");
		expect(otherRow).toMatch(/└─ \S/);
		expect(otherRow.search(/└─/)).toBe(head);
		for (const needle of [
			"assistant: fix-asst",
			"user: fix it all",
			"assistant: rev-asst",
			"user: review the fixes",
			"user: all findings done",
			"user: still have findings",
		]) {
			const row = rowWith(rendered, needle);
			expect(row).not.toMatch(/[│├└]/);
			expect(row.indexOf(needle)).toBe(head);
		}
		// The current branch goes on at the top fork's depth, after both side branches.
		const leafRow = rowWith(rendered, "user: active leaf");
		expect(rendered.indexOf(leafRow)).toBe(rendered.length - 1);
		expect(leafRow.indexOf("user: active leaf")).toBe(
			rowWith(rendered, "assistant: resp").indexOf("assistant: resp"),
		);
	});
});

// Multiple roots (e.g. orphaned parent chains after `resetLeaf`) render as children of a virtual
// branching root: the roots share column 0 and their own descendants nest one level in.
it("indents linear descendants of a root past the shared column-0 roots", () => {
	const root1 = messageNode("user", "root one head");
	messageChain(root1, ["assistant", "root one reply"], ["user", "root one follow"]);
	const root2 = messageNode("user", "root two head");
	const rendered = rows([root1, root2], messageNode("assistant", "root two reply", root2));

	const rootColumn = rowWith(rendered, "user: root one head").indexOf("user: root one head");
	expect(rowWith(rendered, "user: root two head").search(/\S/)).toBe(rootColumn);
	for (const needle of ["assistant: root one reply", "user: root one follow"]) {
		expect(rowWith(rendered, needle).indexOf(needle)).toBeGreaterThan(rootColumn);
	}
});

// A fork whose other branches hold only hidden bookkeeping entries reads as a linear chain in the
// filtered view: no connector, no extra indent.
it("does not indent past a fork whose other branches the filter hides entirely", () => {
	const root = messageNode("user", "original");
	const fork = messageNode("user", "hi again", messageNode("assistant", "resp", root));
	treeNode({ type: "custom", customType: "marker" }, fork);
	const rendered = rows([root], messageChain(fork, ["assistant", "still here"], ["user", "more"]));

	const column = rowWith(rendered, "user: original").indexOf("user: original");
	for (const needle of ["user: hi again", "assistant: still here", "user: more"]) {
		const row = rowWith(rendered, needle);
		expect(row).not.toMatch(/[│├└]/);
		expect(row.indexOf(needle)).toBe(column);
	}
});

// The current branch's head is a bookkeeping entry the default view drops: the side branch still closes under the
// fork, and the rows under the hidden head go on at the fork's depth.
it("closes the side branch before the line under a hidden head goes on", () => {
	const root = messageNode("user", "original");
	const fork = messageNode("assistant", "resp", root);
	messageNode("user", "other branch", fork);
	const hiddenHead = treeNode({ type: "custom", customType: "marker" }, fork);
	const rendered = rows(
		[root],
		messageChain(hiddenHead, ["user", "under the hidden head"], ["assistant", "its reply"]),
	);

	expect(rendered.some(line => line.includes("[custom: marker]"))).toBe(false);
	const otherRow = rowWith(rendered, "user: other branch");
	expect(otherRow).toMatch(/└─\s+user: other branch/);
	const column = rowWith(rendered, "assistant: resp").indexOf("assistant: resp");
	for (const needle of ["user: under the hidden head", "assistant: its reply"]) {
		const row = rowWith(rendered, needle);
		expect(rendered.indexOf(row)).toBeGreaterThan(rendered.indexOf(otherRow));
		expect(row).not.toMatch(/[│├└]/);
		expect(row.indexOf(needle)).toBe(column);
	}
=======
	// Branched grandchildren and their continuations must stay on the standard
	// tree convention so a `│` never floats below an unrelated `└─`. Only the
	// nearest connector gutter is extended for chain rows.
	it("does not extend the gutter through branched descendants of a last-sibling parent", () => {
		const root = makeNode("user", "original");
		const rootAsst = makeNode("assistant", "resp", root.entry.id);
		root.children.push(rootAsst);

		const branch1 = makeNode("user", "branch1 head", rootAsst.entry.id);
		const branch2 = makeNode("user", "branch2 head", rootAsst.entry.id);
		rootAsst.children.push(branch1, branch2);

		// branch1 itself branches into c, d (both have their own connectors),
		// and each grandchild continues linearly.
		const c = makeNode("user", "grandchild c", branch1.entry.id);
		const d = makeNode("user", "grandchild d", branch1.entry.id);
		branch1.children.push(c, d);
		const cContinuation = makeNode("assistant", "c continuation", c.entry.id);
		c.children.push(cContinuation);
		const dContinuation = makeNode("assistant", "d continuation", d.entry.id);
		d.children.push(dContinuation);

		const fixIt = makeNode("user", "fix it all", branch2.entry.id);
		branch2.children.push(fixIt);

		const rendered = renderStripped([root], fixIt.entry.id);

		const findRow = (needle: string): string => {
			const row = rendered.find(line => line.includes(needle));
			if (!row) throw new Error(`row containing ${JSON.stringify(needle)} not rendered`);
			return row;
		};

		// The grandchildren carry their own connectors; branch1's terminated
		// column stays blank so the standard `└─` semantics survive.
		const branch1Column = findRow("user: branch1 head").search(/└─/);
		for (const needle of ["grandchild c", "grandchild d"]) {
			const row = findRow(needle);
			expect(row[branch1Column]).toBe(" ");
			expect(row).toMatch(/[├└]─/);
		}

		// Linear continuations stay at their branch head's content depth. The
		// non-last branch keeps its sibling gutter; the terminal branch needs
		// no synthetic anchor.
		const cRow = findRow("c continuation");
		expect(cRow).toContain("│");
		expect(cRow.indexOf("assistant: c continuation")).toBe(findRow("grandchild c").indexOf("user: grandchild c"));
		const dRow = findRow("d continuation");
		expect(dRow).not.toContain("│");
		expect(dRow.indexOf("assistant: d continuation")).toBe(findRow("grandchild d").indexOf("user: grandchild d"));
	});
});

// A terminal branch whose linear chain branches again must keep every row at
// its logical depth without reviving the terminal gutter or drifting right.
describe("terminal branch chains keep compact alignment", () => {
	it("aligns chain rows with their branch heads and terminates last-sibling gutters", () => {
		counter = 0;
		const root = makeNode("user", "proceed with implementation");
		const asst = chain(root, ["assistant", "resp"]);
		const b1 = makeNode("user", "first review head", asst.entry.id);
		const b2 = makeNode("user", "plain review head", asst.entry.id);
		const b3 = makeNode("user", "second review head", asst.entry.id);
		asst.children.push(b1, b2, b3);
		const leaf = chain(b1, ["assistant", "b1 reply"], ["user", "active leaf"]);

		// Chain under the LAST sibling b3, with a branch point partway down.
		const fixIt = chain(b3, ["assistant", "fix-asst"], ["user", "fix it all"]);
		const revAsst = chain(fixIt, ["assistant", "rev-asst"]);
		const t1 = makeNode("user", "review the fixes", revAsst.entry.id);
		const t2 = makeNode("user", "other thread", revAsst.entry.id);
		revAsst.children.push(t1, t2);
		chain(t1, ["user", "all findings done"], ["user", "still have findings"]);

		const rendered = renderStripped([root], leaf.entry.id);
		const findRow = (needle: string): string => {
			const row = rendered.find(line => line.includes(needle));
			if (!row) throw new Error(`row containing ${JSON.stringify(needle)} not rendered`);
			return row;
		};

		// b3 is the last sibling: its connector is `└─`.
		const headRow = findRow("user: second review head");
		expect(headRow).toMatch(/└─ \S/);
		const head = headRow.indexOf("user: second review head");

		// Chain rows under the `└─` head align with its content. They neither
		// revive the terminated gutter nor create a disconnected anchor farther
		// right.
		for (const needle of ["assistant: fix-asst", "user: fix it all", "assistant: rev-asst"]) {
			const row = findRow(needle);
			expect(row).not.toContain("│");
			expect(row.indexOf(needle)).toBe(head);
		}

		// The deeper branch point advances one level from the compact chain.
		const reviewRow = findRow("user: review the fixes");
		expect(reviewRow).toMatch(/├─ \S/);
		expect(reviewRow.search(/├─/)).toBe(head);
		const otherRow = findRow("user: other thread");
		expect(otherRow).toMatch(/└─ \S/);
		expect(otherRow.search(/└─/)).toBe(head);

		// Continuations of the non-last grandchild stay aligned with that
		// grandchild while its sibling gutter remains visible.
		for (const needle of ["user: all findings done", "user: still have findings"]) {
			const row = findRow(needle);
			expect(row[head]).toBe("│");
			expect(row.indexOf(needle)).toBe(reviewRow.indexOf("user: review the fixes"));
		}
	});
});

// Multiple roots (e.g. orphaned parent chains after `resetLeaf`) render as
// children of a virtual branching root: the roots share column 0 and their
// own descendants must nest one level in rather than collapsing back.
describe("single-child roots stay nested under the virtual root", () => {
	it("indents linear descendants of a root past the shared column-0 roots", () => {
		counter = 0;
		const root1 = makeNode("user", "root one head");
		chain(root1, ["assistant", "root one reply"], ["user", "root one follow"]);
		const root2 = makeNode("user", "root two head");
		const leaf = chain(root2, ["assistant", "root two reply"]);

		const rendered = renderStripped([root1, root2], leaf.entry.id);
		const findRow = (needle: string): string => {
			const row = rendered.find(line => line.includes(needle));
			if (!row) throw new Error(`row containing ${JSON.stringify(needle)} not rendered`);
			return row;
		};

		// The roots share one column (the active one carries its path marker there).
		const rootColumn = findRow("user: root one head").indexOf("user: root one head");
		expect(findRow("user: root two head").search(/\S/)).toBe(rootColumn);

		// Their linear descendants nest one level in rather than collapsing back
		// to the roots' column.
		for (const needle of ["assistant: root one reply", "user: root one follow"]) {
			expect(findRow(needle).indexOf(needle)).toBeGreaterThan(rootColumn);
		}
	});
});

describe("a fork whose branch head the filter hides", () => {
	// The guide belongs to the fork, not to the head's row: a hidden head (a bookkeeping entry the
	// default view drops) still has siblings below it, and the rows under it must say so.
	it("keeps the fork's guide on the rows under the hidden head", () => {
		const root = makeNode("user", "original");
		const fork = makeNode("assistant", "resp", root.entry.id);
		root.children.push(fork);

		const hiddenHead: SessionTreeNode = {
			entry: {
				type: "custom",
				id: `e${counter++}`,
				parentId: fork.entry.id,
				timestamp: new Date().toISOString(),
				customType: "marker",
			},
			children: [],
		};
		const under = makeNode("user", "under the hidden head", hiddenHead.entry.id);
		hiddenHead.children.push(under);
		const reply = makeNode("assistant", "its reply", under.entry.id);
		under.children.push(reply);
		const other = makeNode("user", "other branch", fork.entry.id);
		fork.children.push(other, hiddenHead);

		// The leaf sits under the hidden head: that branch renders first, `other` is the last sibling.
		const rendered = renderStripped([root], reply.entry.id);
		const row = (needle: string): string => {
			const found = rendered.find(line => line.includes(needle));
			if (!found) throw new Error(`row containing ${JSON.stringify(needle)} not rendered`);
			return found;
		};

		expect(rendered.some(line => line.includes("[custom: marker]"))).toBe(false);
		const otherRow = row("user: other branch");
		expect(otherRow).toMatch(/└─\s+user: other branch/);
		const corner = otherRow.indexOf("└");
		for (const needle of ["user: under the hidden head", "assistant: its reply"]) {
			expect(row(needle)[corner]).toBe("│");
		}
	});
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
});
