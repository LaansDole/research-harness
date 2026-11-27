<<<<<<< HEAD
import { expect, it } from "bun:test";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { MemorySessionStorage } from "@oh-my-pi/pi-coding-agent/session/session-storage";

// The JSONL path is allocated up front but materialized only at the persistence gate; resume hints must gate on isSessionOnDisk().
it("reports the session on disk only once materialized, and never for in-memory sessions", async () => {
	const session = SessionManager.create("/tmp/omp-on-disk", "/tmp/omp-on-disk/sessions", new MemorySessionStorage());
	expect(session.getSessionFile()).toBeTruthy();
	expect(session.isSessionOnDisk()).toBe(false);
	await session.ensureOnDisk();
	expect(session.isSessionOnDisk()).toBe(true);
	expect(SessionManager.inMemory().isSessionOnDisk()).toBe(false);
=======
/**
 * Persistence is lazy: `getSessionFile()` returns
 * an allocated path from the start, but the JSONL is only materialized once the
 * history crosses the persistence gate (first assistant message / explicit
 * `ensureOnDisk()`). Consumers advertising a resume command must gate on
 * `isSessionOnDisk()` instead of just the allocated path.
 */
import { describe, expect, it } from "bun:test";
import * as path from "node:path";
import { SessionManager } from "@oh-my-pi/pi-coding-agent/session/session-manager";
import { MemorySessionStorage } from "@oh-my-pi/pi-coding-agent/session/session-storage";

function freshSession(): SessionManager {
	const cwd = path.join("/tmp", `omp-on-disk-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
	return SessionManager.create(cwd, path.join(cwd, "sessions"), new MemorySessionStorage());
}

describe("SessionManager.isSessionOnDisk", () => {
	it("returns false for a fresh lazy session whose JSONL was never materialized", () => {
		const session = freshSession();
		expect(session.getSessionId()).not.toBe("");
		expect(session.getSessionFile()).toBeTruthy();
		// The path is allocated up front, but no file exists yet.
		expect(session.isSessionOnDisk()).toBe(false);
	});

	it("returns true once ensureOnDisk() materializes the session file", async () => {
		const session = freshSession();
		expect(session.isSessionOnDisk()).toBe(false);
		await session.ensureOnDisk();
		expect(session.isSessionOnDisk()).toBe(true);
		expect(session.getSessionFile()).toBeTruthy();
	});

	it("stays false for an in-memory (non-persisting) session", () => {
		const session = SessionManager.inMemory();
		expect(session.isSessionOnDisk()).toBe(false);
	});
>>>>>>> 90e05bd611 (test: renamed issue-numbered test files after their behavior)
});
