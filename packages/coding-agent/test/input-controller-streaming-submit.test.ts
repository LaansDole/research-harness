<<<<<<< HEAD
import { describe, expect, it } from "bun:test";
import { InputController } from "@oh-my-pi/pi-coding-agent/modes/controllers/input-controller";
import { createInputContext, pngImage, submitDraft } from "./helpers/tcodingagen16";

const image = pngImage("aW1hZ2U=");

/** A streaming session with an image-only draft; the composer stages the chip, which expands to `[Image #1]`. */
async function submit(text: string, hasInterruptibleInput: boolean, reject = false) {
	const t = createInputContext({ session: { isStreaming: true, hasInterruptibleInput } });
	t.editor.pendingImages.push(image);
	t.editor.pendingImageLinks.push("local://draft.png");
	if (reject) t.session.prompt.mockRejectedValueOnce(new Error("queue rejected"));
	new InputController(t.ctx).setupEditorSubmitHandler();
	await submitDraft(t.editor, text);
	return t;
}

describe("InputController submit while streaming", () => {
	it.each([false, true])("queues an image-only steer instead of aborting (queued input: %p)", async interruptible => {
		const t = await submit("[Image #1]", interruptible);
		expect(t.session.abort).not.toHaveBeenCalled();
		expect(t.session.prompt).toHaveBeenCalledWith("[Image #1]", {
			streamingBehavior: "steer",
			images: [image],
			richText: [{ type: "image", n: 1, link: "local://draft.png" }],
		});
		expect(t.editor.pendingImages).toEqual([]);
		expect(t.editor.pendingImageLinks).toEqual([]);
		expect(t.ctx.updatePendingMessagesDisplay).toHaveBeenCalledTimes(1);
	});

	it("restores an image-only steer when streaming dispatch rejects", async () => {
		const t = await submit("[Image #1]", false, true);
		expect(t.session.abort).not.toHaveBeenCalled();
		expect(t.ctx.showError).toHaveBeenCalledWith("queue rejected");
		expect(t.editor.expandedText()).toBe(`<IMG id="1" path="local://draft.png"/>`);
		expect(t.editor.pendingImages).toEqual([image]);
		expect(t.editor.pendingImageLinks).toEqual(["local://draft.png"]);
	});

	it("drops a pending image whose marker was deleted and aborts as an empty submit", async () => {
		const t = await submit("", true);
		expect(t.session.prompt).not.toHaveBeenCalled();
		// An empty Enter interrupts the streaming turn to deliver the queued input.
		expect(t.session.abort).toHaveBeenCalledWith(expect.objectContaining({ deliverQueuedMessages: true }));
		expect(t.editor.pendingImages).toEqual([]);
=======
import { describe, expect, it, vi } from "bun:test";
import type { ImageContent } from "@oh-my-pi/pi-ai";
import { InputController } from "@oh-my-pi/pi-coding-agent/modes/controllers/input-controller";
import type { InteractiveModeContext } from "@oh-my-pi/pi-coding-agent/modes/types";
import { draftComposer } from "./helpers/input-harness";

function createContext(options?: {
	hasInterruptibleInput?: boolean;
	pendingImages?: ImageContent[];
	pendingImageLinks?: (string | undefined)[];
}) {
	const abort = vi.fn(async () => {});
	const prompt = vi.fn(async () => {});
	const updatePendingMessagesDisplay = vi.fn();
	const showError = vi.fn();
	const ctx = {
		composer: draftComposer(options?.pendingImages, options?.pendingImageLinks),
		session: {
			isStreaming: true,
			isCompacting: false,
			isBashRunning: false,
			isEvalRunning: false,
			hasInterruptibleInput: options?.hasInterruptibleInput ?? true,
			extensionRunner: undefined,
			abort,
			prompt,
		},
		get viewSession() {
			return (this as typeof ctx).session;
		},
		compactionQueuedMessages: [],
		locallySubmittedUserSignatures: new Set<string>(),
		isBashMode: false,
		isPythonMode: false,
		loopModeEnabled: false,
		updatePendingMessagesDisplay,
		showError,
		hasActiveBtw: () => false,
		withLocalSubmission: async (_text: string, fn: () => Promise<unknown>) => fn(),
		hasActiveOmfg: () => false,
	} as unknown as InteractiveModeContext;
	return { ctx, abort, prompt, updatePendingMessagesDisplay, showError };
}

describe("InputController submit while streaming", () => {
	it("queues an image-only steer while streaming", async () => {
		// An image-only draft is a bare marker: the composer always stages the
		// chip token, which expands to `[Image #1]` at submit time.
		const image: ImageContent = { type: "image", mimeType: "image/png", data: "aW1hZ2U=" };
		const { ctx, abort, prompt, updatePendingMessagesDisplay } = createContext({
			hasInterruptibleInput: false,
			pendingImages: [image],
		});
		const controller = new InputController(ctx);
		controller.setupEditorSubmitHandler();

		await ctx.composer.onSubmit?.("[Image #1]");

		expect(abort).not.toHaveBeenCalled();
		expect(prompt).toHaveBeenCalledWith("[Image #1]", { streamingBehavior: "steer", images: [image] });
		expect(ctx.composer.pendingImages).toEqual([]);
		expect(ctx.composer.pendingImageLinks).toEqual([]);
		expect(updatePendingMessagesDisplay).toHaveBeenCalledTimes(1);
	});

	it("restores an image-only steer when streaming dispatch rejects", async () => {
		const image: ImageContent = { type: "image", mimeType: "image/png", data: "aW1hZ2U=" };
		const { ctx, abort, prompt, showError, updatePendingMessagesDisplay } = createContext({
			hasInterruptibleInput: false,
			pendingImages: [image],
			pendingImageLinks: ["local://draft.png"],
		});
		prompt.mockImplementationOnce(async () => {
			throw new Error("queue rejected");
		});
		const controller = new InputController(ctx);
		controller.setupEditorSubmitHandler();

		await ctx.composer.onSubmit?.("[Image #1]");

		expect(abort).not.toHaveBeenCalled();
		expect(showError).toHaveBeenCalledWith("queue rejected");
		expect(ctx.composer.expandedText()).toBe("[Image #1]");
		expect(ctx.composer.pendingImages).toEqual([image]);
		expect(ctx.composer.pendingImageLinks).toEqual(["local://draft.png"]);
		expect(updatePendingMessagesDisplay).toHaveBeenCalledTimes(1);
	});

	it("queues an image-only steer instead of aborting when messages are already queued", async () => {
		const image: ImageContent = { type: "image", mimeType: "image/png", data: "aW1hZ2U=" };
		const { ctx, abort, prompt } = createContext({ hasInterruptibleInput: true, pendingImages: [image] });
		const controller = new InputController(ctx);
		controller.setupEditorSubmitHandler();

		await ctx.composer.onSubmit?.("[Image #1]");

		expect(abort).not.toHaveBeenCalled();
		expect(prompt).toHaveBeenCalledWith("[Image #1]", { streamingBehavior: "steer", images: [image] });
	});

	it("drops a pending image whose marker was deleted and aborts as an empty submit", async () => {
		// Deleting the chip token removes the attachment: an empty submit with a
		// token-less pending image behaves like a plain empty submit (abort path).
		const image: ImageContent = { type: "image", mimeType: "image/png", data: "aW1hZ2U=" };
		const { ctx, abort, prompt } = createContext({ hasInterruptibleInput: true, pendingImages: [image] });
		const controller = new InputController(ctx);
		controller.setupEditorSubmitHandler();

		await ctx.composer.onSubmit?.("");

		expect(prompt).not.toHaveBeenCalled();
		expect(abort).toHaveBeenCalled();
		expect(ctx.composer.pendingImages).toEqual([]);
>>>>>>> 22537393ca (test: redistributed issue-numbered tests into topical test files)
	});
});
