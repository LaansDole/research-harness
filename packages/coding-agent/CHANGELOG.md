# Changelog

## [Unreleased]

### Breaking Changes

- Removed the `cwd` parameter from the `bash` tool; a leading `cd <path> && …` still selects the working directory
- Removed the `cwd` argument of the eval `sh` helper; every `sh` command starts in the session cwd (use `cd <path> && …` inside the command)
- The `providers.fetch` configuration values `native`, `trafilatura`, and `lynx` have been replaced by the single `local` value for the in-process reader engine.
- Removed unused `parse*Args` and `print*Help` exports from the CLI configuration, grep, plugin, setup, shell, web-search, and update modules.
- omp no longer reads other agents' user-level config (`~/.claude`, `~/.claude.json`, Claude Code plugins, `~/.codex`, `~/.config/opencode`, `~/.cursor`, `~/.codeium/windsurf`, `~/.copilot`); the `enabledProviders` setting, the `skills.enableClaudeUser`, `skills.enableCodexUser`, `commands.enableClaudeUser` and `commands.enableOpencodeUser` settings, and the dashboard's per-provider user toggle are gone. If you had opted in, the first launch offers to symlink or copy what you were inheriting into `~/.omp/agent`
- Dropped discovery of GitHub Copilot (`.github/copilot-instructions.md`, `.github/instructions`, `.github/prompts`, `.github/skills`), Cursor (`.cursor/rules`, `.cursorrules`, `.cursor/mcp.json`), Windsurf (`.windsurf/`), VS Code (`.vscode/mcp.json`) and Cline (`.clinerules`) config
- Project-level Claude Code, Codex and OpenCode config is limited to MCP servers, skills, commands and `.claude/CLAUDE.md`; `.claude/{tools,extensions,hooks,settings.json,SYSTEM.md}`, Codex commands, prompts, hooks, tools and settings, and OpenCode plugins and settings no longer load

### Added

- Added OSC 7577 Program Resume Protocol reporting so supporting terminals (Tern, Rex, etc.) automatically restore open omp sessions with `--restore` and their launch flags after a crash or restart
- Added a concise tool display mode, `display.toolActivity: concise`: each model tool call draws as one row with its time, status, tool and intent (`Ctrl+O`, or unfolding a row in Tern, opens the full card, and a failure keeps its last error line on the row); `display.toolActivity` (`detailed`, `concise`, `hidden`) replaces `display.hideToolActivity`, whose saved values migrate, and `Ctrl+Shift+O` now cycles the three modes ([#2785](https://github.com/can1357/oh-my-pi/issues/2785))
- Added the `wait.idleTimeout` setting: `ladder` (default) keeps today's 5s/4m windows, a duration such as `30m` makes `wait` on your own background jobs and services return a still-running snapshot only after that window, and `none` blocks until a job or service finishes, a message or steering arrives, or you interrupt; waits for a reply are unchanged ([#18485](https://github.com/can1357/oh-my-pi/issues/18485))
- Added the `tui.showLinkUrl` setting to hide the URL drawn after named Markdown links where the label is a clickable terminal hyperlink ([#13162](https://github.com/can1357/oh-my-pi/pull/13162) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Added `statusLine.segmentOptions.model.showProvider` to prefix the status-line model with its provider (`anthropic/Opus 4.8`) and `statusLine.segmentOptions.model.display` (`name`, `id` or `full`) to show the exact model id, with `statusLine.segmentOptions.model.maxLength` to cap the label ([#20559](https://github.com/can1357/oh-my-pi/pull/20559) by [@Xytronix](https://github.com/Xytronix))
- Dictation now works with xAI speech-to-text models such as `xai-oauth/grok-voice-transcribe-2.0` ([#19184](https://github.com/can1357/oh-my-pi/pull/19184) by [@Xytronix](https://github.com/Xytronix))
- `/fast` now switches Devin models onto their fast lanes, replacing the separate Devin Fast model entries; set `tier.devin: priority` to start every session in fast mode
- The glob tool's header shows the globs a call searches, a separate `pattern` included, with wildcards, character classes and `{a,b}` alternations highlighted like grep's regex ([#20616](https://github.com/can1357/oh-my-pi/pull/20616) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Ask forms highlight `<mark>` text, in the terminal and in Tern ([#19559](https://github.com/can1357/oh-my-pi/pull/19559) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Added the `gitlab` tool (`gitlab.enabled`, default off) covering project/file/issue reads, MR creation/updating/worktree checkout/push, discussions/notes/resolution, project/group/global search, and CI pipeline/job watching and logs, and expanded `mr://` URLs to support MR listings (`mr://`, `mr://<host>/<group>/<project>`) and cached MR overviews (`mr://<iid>`) alongside existing `/diff` slices ([#20396](https://github.com/can1357/oh-my-pi/pull/20396) by [@asuffield](https://github.com/asuffield))
- Included `tool_approvals` in `omp gc` stats database session purges ([#20294](https://github.com/can1357/oh-my-pi/pull/20294) by [@asuffield](https://github.com/asuffield))
- Added `voice` and `speechFormats` to `models.yml` speech models; the `tts` tool switches between MP3 and WAV output to match the formats a model returns ([#19183](https://github.com/can1357/oh-my-pi/pull/19183) by [@Xytronix](https://github.com/Xytronix))
- Added `speech.cloud` (default off) to vocalize `speech.enabled` output through the cloud speech models configured in the `speech` role ([#19183](https://github.com/can1357/oh-my-pi/pull/19183) by [@Xytronix](https://github.com/Xytronix))
- Added `tui.showLinkUrl` to hide the URL displayed after named Markdown links when their labels are terminal hyperlinks.
- Added model status-line options to show the provider, choose between model name, ID, or full identifier, and limit the displayed label length.
- Added xAI speech-to-text support for dictation, including models such as `xai-oauth/grok-voice-transcribe-2.0`.
- Updated `/fast` to switch Devin models to their fast lanes; use `tier.devin: priority` to start sessions in fast mode.
- Improved glob tool output with clearer search patterns and highlighted wildcards, character classes, and brace alternations.
- Added `<mark>` highlighting and preserved rich text styling in terminal and Tern ask forms.
- Learned (auto-learn managed) skills now record where they came from — the writing tool, created/updated dates, and the sessions and projects that taught them — in `x-omp-provenance` frontmatter; review them with `/skills learned` and delete one with `/skills forget <name>` ([#2189](https://github.com/can1357/oh-my-pi/issues/2189))
- Added an opt-in GitLab integration (`gitlab.enabled`) for project, file, issue, merge request, discussion, search, worktree, and CI workflows, along with expanded `mr://` resources for merge request listings, cached overviews, and diff slices.
- Included `tool_approvals` in `omp gc` session statistics and purge handling.
- Added `local/parakeet-tdt-0.6b-v2`, the most accurate local English dictation model.
- Added Codex's 17 new live voices to `live.voice`: `aube`, `bubbie`, `haetsal`, `hanul`, `himari`, `leher`, `marin`, `miko`, `neer`, `porto`, `rindo`, `rio`, `rivage`, `selva`, `sonna`, `tinta`, and `viola`.
- The `logout` RPC response carries `signOutError` when the provider could not confirm revoking the login; the login is removed regardless
- Esc hides the command output (`/mcp` and other slash commands) previewed above the editor while the agent streams, without interrupting the turn; the output still enters the transcript when the agent pauses ([#17954](https://github.com/can1357/oh-my-pi/issues/17954))
- Added an uninstaller to the install scripts: `curl -fsSL https://omp.sh/install | sh -s -- --uninstall` (PowerShell: `-Uninstall`) removes the installed binary or bun/npm global package and keeps `~/.omp` unless you confirm the prompt or pass `--purge` (`-Purge`) ([#3351](https://github.com/can1357/oh-my-pi/issues/3351))

### Changed

- `/btw` and mid-turn asides now show the model's thinking in the usual thinking color, following your thinking display settings. It is not kept in the saved `/btw` history.
- Updated task prompt to forbid full builds or test suites mid‑flight and allow quick scoped checks
- The shell's `find`, `grep -r`, `rg`, `fd` and `ast-grep` refuse to search a filesystem root such as `/` and explain why; `find`, `rg` and `fd` still allow a shallow look (max depth 2), and `-allow-root` (`find`) or `--allow-root` searches the whole disk on purpose
- The `grep`, `glob`, `ast_grep` and `ast_edit` tools refuse a search scope that resolves to a filesystem root (`/usr/..`, `../../..`, `C:\`) and explain why; a bare `/` still means the workspace
- `/tan` agents now treat the conversation they fork from as reference only and stop after finishing your request, instead of picking up or deferring to the main agent's in-progress work
- The main agent no longer sees `/tan` dispatch notices or gets woken when a tangent finishes; with your next message it gets a short record linking the tangent's output
- Redesigned the `/live` call panel in Tern: your voice as a moving wave in the call's color, the transcript as a caption, and the call's status beside Mute and End call.
- Redesigned the composer's dictation control in Tern: while recording it shows a live wave of your voice and the time recorded beside a stop button.
- In Tern, only a click on a `/btw` note's question line points the composer at the note; clicking its answer to read or select it no longer does.
- Bash can now load approved `.envrc` files and opt-in `.env` files without requiring `direnv`, using the exact approved file contents.
- URL reading now preserves cookies across redirects, follows meta refreshes, falls back to the headless browser when plain fetching is blocked, and uses the native reader for X, YouTube, docs.rs, Discourse, and Mastodon while raw reads bypass site-specific rendering.
- Expanded `bash.gitGuard` protection in shared checkouts to cover more history-changing Git operations, including rebase, merge, pull, cherry-pick, revert, amend, and non-dry-run clean operations.
- Improved bash approval guidance by explaining which shell syntax prevents a `bash.patterns` rule from bypassing approval prompts.
- Exiting or restarting no longer flashes a "Closing session…" toast; a status appears only when closing takes longer than 3 seconds.
- Local dictation now defaults to Fluid Speech Pro (`local/fluid-speech-pro`), a further-trained Parakeet TDT 0.6B v3 that stays accurate with noise or music in the room. `local/parakeet-tdt-0.6b-v3` roles and fallback chains migrate to it automatically.
- Live voice mode now uses Codex's `gpt-live-1.1-codex` realtime model.
- Updated the local speech runtimes to sherpa-onnx 2.0.3 and Transformers.js 4.3.2; they reinstall on first use.
- Shortened and bracketed bash's notices, e.g. `[next call: cwd → …, set -e off]`, `[timeout clamped: 7200s → 3600s]`, `[backgrounded as bg_3, killed at 300s total; …]`, `[took 1.23s]`, `[exit code 3]`, `[timed out after 30s]`, `[cancelled]`; eval's notices follow suit, e.g. `[Python kernel restarted; earlier state gone]`, `[timed out after 30s; kernel interrupted, state kept]`.
- `cfg://` writes to map settings such as `modelRoles` now change only the entries they name (`null` removes one), so approval prompts and transcripts show just those entries instead of the whole map, and saving one entry keeps the others in your config.
- The task tool's agent list now shows each restricted agent's tools (e.g. `scout` has no shell), and `scout` reports a requested method it cannot perform instead of silently substituting a weaker one ([#7020](https://github.com/can1357/oh-my-pi/issues/7020))

### Fixed

- A dropped omp pass connection (`websocket closed (1006)`) no longer stops the turn with "Request failed": omp reconnects and carries on, also when the reply had already started, and mentions it only if the connection keeps dropping.
- In Tern, a failed request that omp is retrying no longer shows a "Request failed" card while the retry is pending.

## [19.9.1] - 2026-12-30

### Added

- `omp auth-gateway serve --session-memory=<MB>` sets how much memory the gateway uses for conversations kept between turns, for running it on small devices ([#24772](https://github.com/can1357/oh-my-pi/issues/24772)).
- `models.yml` now documents and checks `compat.supportsObfuscationOptOut`; `false` stops omp sending `stream_options` on Responses requests, for proxies that reject it.
- ACP clients receive automatic session titles and live title changes, and can rename sessions with `session/set_title` ([#23021](https://github.com/can1357/oh-my-pi/pull/23021) by [@Phoenix-](https://github.com/Phoenix-))

### Changed

- Fuzzy search in large lists like the model picker is faster as you type, with the same result order ([#24820](https://github.com/can1357/oh-my-pi/pull/24820) by [@wraithen0](https://github.com/wraithen0)).
- Typing and rendering stay smoother while a bash command with a busy loop or a lot of output runs: its live view is prepared off the UI thread.

### Fixed

- Prompt-cache warming now weighs refreshes and compaction at the price of the speed you were actually served, and keeps the billed Fast mode cost when a refresh is cancelled ([#24985](https://github.com/can1357/oh-my-pi/pull/24985) by [@eggpeat](https://github.com/eggpeat)).
- Subagents start faster when an extension only registers a stream handler for a provider: the model catalog is no longer rebuilt for each one ([#24398](https://github.com/can1357/oh-my-pi/pull/24398) by [@iliaal](https://github.com/iliaal)).
- Print, RPC and other non-interactive sessions start with less CPU and memory: cached model lists of providers you have no credential for are built only when something reads them ([#24276](https://github.com/can1357/oh-my-pi/pull/24276) by [@iliaal](https://github.com/iliaal)).
- Fixed the subagent worker prewarm counting `task` calls over the whole session instead of per assistant message, which could start workers no subagent used or none for a wide fan-out ([#24275](https://github.com/can1357/oh-my-pi/pull/24275) by [@iliaal](https://github.com/iliaal)).
- An ACP session that an extension moved to a new conversation shows as one entry in the client's list, and opening, renaming or forking it uses that conversation ([#23021](https://github.com/can1357/oh-my-pi/pull/23021) by [@Phoenix-](https://github.com/Phoenix-))
- When an `apply_patch` hunk misses in a list of similar records, the error shows the record the hunk names instead of a neighbour ([#25153](https://github.com/can1357/oh-my-pi/pull/25153) by [@alphastorm](https://github.com/alphastorm)).
- Reviewers that finish while a security scan is stopping no longer stay behind after it, and SDK sessions with `bindProcessState: false` and no `agentId` no longer end the host's subagents ([#24945](https://github.com/can1357/oh-my-pi/pull/24945) by [@Xytronix](https://github.com/Xytronix))
- On Windows, Bash and Eval file tracking no longer probes named pipes such as the ConPTY input pipe before `node-pty` opens them ([#24762](https://github.com/can1357/oh-my-pi/issues/24762)).
- In the browser tool, `tab.requests({ limit: 0 })` now returns an empty list instead of every recorded request ([#24768](https://github.com/can1357/oh-my-pi/issues/24768))
- `find` now reports an error when an explicitly named file cannot be read instead of reporting no hits ([#24853](https://github.com/can1357/oh-my-pi/pull/24853) by [@eggpeat](https://github.com/eggpeat))
- In `bash`, `kill $!` now ends what a background `( … )` or pipeline runs, which kept running unseen, and its traps run ([#25154](https://github.com/can1357/oh-my-pi/pull/25154) by [@alphastorm](https://github.com/alphastorm)).
- On macOS, Node commands run through the bash tool no longer resolve the `und` locale from an empty `LC_ALL` and format dates as `M01 4` ([#24880](https://github.com/can1357/oh-my-pi/pull/24880) by [@cthulhu-bot](https://github.com/cthulhu-bot)).
- In `bash`, a loop that a killed background job was waiting for no longer runs on unseen, and output sent to `>(tee log)` is no longer lost when the script or subshell exits first ([#25155](https://github.com/can1357/oh-my-pi/pull/25155) by [@alphastorm](https://github.com/alphastorm)).
- `tab.uploadFile()` finds the file chooser that a button opens even when the click takes longer than 400 ms, as on a busy machine ([#24918](https://github.com/can1357/oh-my-pi/pull/24918) by [@nick-maderight](https://github.com/nick-maderight)).
- `lsp` names the longer name when a symbol is only part of one, instead of saying it occurs nowhere in the file ([#25156](https://github.com/can1357/oh-my-pi/pull/25156) by [@alphastorm](https://github.com/alphastorm)).
- `wait` no longer watches, reports, or consumes background `/tan` jobs, so a finished tangent still delivers its result card instead of interrupting the owner's wait ([#24952](https://github.com/can1357/oh-my-pi/pull/24952) by [@eggpeat](https://github.com/eggpeat))
- Hidden managed skills stay hidden and disabled skills stay disabled after an update ([#24975](https://github.com/can1357/oh-my-pi/pull/24975) by [@jasonharrison](https://github.com/jasonharrison))
- An `eval` cell's `sh()` command with its own `timeout` now runs to that timeout instead of being cut off when the cell's shorter timeout expires ([#25010](https://github.com/can1357/oh-my-pi/pull/25010) by [@eggpeat](https://github.com/eggpeat))
- `tool_call` and `tool_result` hooks now get the real target files in `path`/`paths` for `edit` calls in every edit format, including the default `sloppy` one; before, the fields were missing or held a bracketed row of file text ([#25012](https://github.com/can1357/oh-my-pi/issues/25012))
- `proc://` and `wait` reports now name a running task's `agent://` handle when its job id differs from its agent's id (workpool batches, woken turn jobs, `/tan` clones), so the worker can be messaged ([#25024](https://github.com/can1357/oh-my-pi/pull/25024) by [@eggpeat](https://github.com/eggpeat))
- Sessions stuck on HTTP 400 because remote compaction cut an emoji in half work again when reopened ([#24857](https://github.com/can1357/oh-my-pi/issues/24857)).
- Resumed long sessions no longer repeatedly plan a history trim while a turn is running ([#25001](https://github.com/can1357/oh-my-pi/issues/25001)).
- Goal and other automatic follow-up turns stay blocked after a failed compaction pass even when the turn ends just over the trigger, where a background summary used to stand in for the retry ([#25014](https://github.com/can1357/oh-my-pi/pull/25014) by [@eggpeat](https://github.com/eggpeat))
- In Tern, `/mcp reauth` shows the OAuth instructions, link, and progress in the same native text style, without `fallback` markers ([#24790](https://github.com/can1357/oh-my-pi/issues/24790)).
- Typing in a password field inside an `ask` form in Tern no longer jumps the cursor back to the start of the field after each character ([#24805](https://github.com/can1357/oh-my-pi/pull/24805) by [@jackjinke](https://github.com/jackjinke)).
- When `Ctrl+P` can't cycle models, omp identifies unset cycle roles and points to `/model` → **Roles** ([#24871](https://github.com/can1357/oh-my-pi/issues/24871)).
- `!` and `$` runs started while the agent works move into the transcript when the turn ends or pauses, instead of staying pinned above the editor until your next message ([#24872](https://github.com/can1357/oh-my-pi/issues/24872)).
- In Tern, `/usage` Details keeps the Account column when an account name is long, shortening the name instead, and no longer repeats the email for Anthropic accounts with the default organization name ([#24892](https://github.com/can1357/oh-my-pi/issues/24892)).
- `/usage` no longer truncates the `Last 30 days` headline figure beside its sparkline (wrapping the sparkline below on narrow views), and hovering `Past year`, `Last 30 days`, or `Busiest day` now shows the full cost and request counts ([#24947](https://github.com/can1357/oh-my-pi/pull/24947) by [@sjha2048](https://github.com/sjha2048)).
- Plan Review now ignores `Enter` and Approve actions during the first 500 ms after opening, and says so, so a stray key already in flight cannot approve a plan ([#24948](https://github.com/can1357/oh-my-pi/pull/24948) by [@azharpratama](https://github.com/azharpratama), fixes [#24930](https://github.com/can1357/oh-my-pi/issues/24930)).
- Collapsed write previews now fold long lines, including single-line JSON files created by Bash ([#25006](https://github.com/can1357/oh-my-pi/pull/25006) by [@hexwander](https://github.com/hexwander))
- In Python eval cells on Python 3.9, `write()` no longer fails with `unexpected keyword argument 'newline'` when it runs after an interrupted cell or without a tool bridge ([#24770](https://github.com/can1357/oh-my-pi/issues/24770)).
- Closing an SDK session releases its model registry subscriptions without disconnecting caller-owned registries ([#24819](https://github.com/can1357/oh-my-pi/pull/24819) by [@wraithen0](https://github.com/wraithen0)).
- Browser `open` reports an error when `argv` is passed without an executable path in `app`, instead of silently dropping the flags ([#24826](https://github.com/can1357/oh-my-pi/pull/24826) by [@koeria](https://github.com/koeria)).
- `omp auth-broker migrate --include-oauth` now moves OAuth logins to the broker instead of leaving a second active copy locally, finishes moves that were cut short, and reports a login whose refresh token no longer works as failed instead of uploaded. This also works with brokers that run an older version
- Automatic compaction that cannot get context under your compaction limit no longer repeats Spotlight, `@smol` or summary requests at every step: omp reports the failure, finishes the turn, and tries them again at the end of each turn. `shake` still trims as it goes.
- Automatic `smolscan` that would free too little now lets the next compaction method try first, and temporary Spotlight or `@smol` failures are retried once.
- An aside or `/btw` follow-up no longer loses the earlier questions and answers of its side conversation after one of them fails or is stopped, or after a restart.
- omp no longer starts another background daemon while the last one it started is still hanging, which could pile up thousands of processes; the error names the hung process ([#24061](https://github.com/can1357/oh-my-pi/issues/24061))
- `/compact spotlight` asks for Spotlight access again after a refusal, instead of failing for up to six hours after you get access ([#24537](https://github.com/can1357/oh-my-pi/issues/24537))
- `ultrathink` and `chillax` now apply when a message sent while the agent works is passed on by the side conversation ([#24073](https://github.com/can1357/oh-my-pi/issues/24073))
- Reloading a symlinked extension follows the link to its new target, as after a NixOS or home-manager switch
- `/reload tree`, and `/reload` in a subagent's view, give running subagents their parent's current rules, skills and context files instead of leaving them on those of their start
- When a multi-line edit does not match, the suggested retry now corrects every line instead of replacing them all with one, which could duplicate code ([#24199](https://github.com/can1357/oh-my-pi/pull/24199) by [@eggpeat](https://github.com/eggpeat))
- Cursor's StrReplace edits no longer write Spotlight's continuation markers into the file ([#24232](https://github.com/can1357/oh-my-pi/pull/24232) by [@eggpeat](https://github.com/eggpeat))
- Images published through `images.urls.backends` destinations that store files by name (shared folder, S3, R2, FTP, cloud drives) no longer overwrite each other, so the model no longer gets a newer image in place of an older one ([#24326](https://github.com/can1357/oh-my-pi/issues/24326))
- In Tern, the arrow, Page Up/Down, Home and End keys now scroll the answer in the `/btw` history, opening or sending a follow-up jumps to its end, and picking another question starts at its top ([#24211](https://github.com/can1357/oh-my-pi/issues/24211)).
- Fixed eval's `sh()` returning cut output as if complete when the shell stopped delivering it early; it now starts with the same notice as `bash` ([#24397](https://github.com/can1357/oh-my-pi/pull/24397) by [@will-bogusz](https://github.com/will-bogusz))
- `task` now reports an error instead of success when the background job limit let none of its agents start ([#24383](https://github.com/can1357/oh-my-pi/pull/24383) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Spotlight treating `tsc` errors and Bun's pass, fail, skip and todo counts as ordinary output when it shortened a long test log ([#24425](https://github.com/can1357/oh-my-pi/pull/24425) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `wait` saying a working subagent or `judge_batch` job had produced "no output since launch" under its progress line ([#24430](https://github.com/can1357/oh-my-pi/pull/24430) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed image omission notices changing on a later request, which rewrote the cached prompt ([#23687](https://github.com/can1357/oh-my-pi/pull/23687) by [@koeria](https://github.com/koeria))
- A prompt that fails because a stored login cannot be decrypted, as with a locked macOS keychain, now says so and how to unlock it instead of reporting a missing API key ([#24328](https://github.com/can1357/oh-my-pi/issues/24328))
- Fixed images dropped to fit a provider's limit coming back after a resume, fork, session switch or rewind, which rewrote the cached prompt ([#24267](https://github.com/can1357/oh-my-pi/pull/24267) by [@Xytronix](https://github.com/Xytronix))
- Fixed `/btw`, advisors and auto-learn changing which images the main conversation sends ([#24267](https://github.com/can1357/oh-my-pi/pull/24267) by [@Xytronix](https://github.com/Xytronix))
- Fixed large tool results sent as images being dropped, text and all, to fit an image size limit ([#24243](https://github.com/can1357/oh-my-pi/pull/24243) by [@Xytronix](https://github.com/Xytronix))
- `todo` `append` errors no longer tell the model to use `list`, which only `init` accepts; an `append` with a non-empty `list` is now rejected with the accepted shape instead of dropping those tasks ([#24286](https://github.com/can1357/oh-my-pi/issues/24286)).
- Images, pages and SVG figures in `/btw` and aside answers now show as pictures instead of raw `<img>`, `<iframe>` or SVG source.
- Background job results and `wait` progress no longer show what crosses a job's internal pipes, such as the unfiltered JSON in `echo "$json" | jq .field > /dev/null`; `proc://<id>/streams` still reads it on request ([#24279](https://github.com/can1357/oh-my-pi/issues/24279)).
- A parent and its subagents no longer sit blocked for minutes when all of them `wait` on each other: the last one to wait is told at once who is waiting on it ([#24146](https://github.com/can1357/oh-my-pi/issues/24146), [#24224](https://github.com/can1357/oh-my-pi/pull/24224) by [@ArcueidMP](https://github.com/ArcueidMP)).
- The setup wizard's composer step again previews each layout with its status line, including the default Status Band ([#23640](https://github.com/can1357/oh-my-pi/issues/23640), [#24171](https://github.com/can1357/oh-my-pi/pull/24171) by [@ArcueidMP](https://github.com/ArcueidMP)).
- In `bash` on Linux, `cmd | diff - <(program)` and `cmd | while read f; do program "$f" & done` no longer skip or reorder input that a running program inherited but never read ([#23555](https://github.com/can1357/oh-my-pi/issues/23555), [#24225](https://github.com/can1357/oh-my-pi/pull/24225) by [@ArcueidMP](https://github.com/ArcueidMP)).
- A `magic` edit that touches several files at once no longer fails on the Antigravity CLI provider, and its session ends when the edit does ([#24285](https://github.com/can1357/oh-my-pi/pull/24285) by [@eggpeat](https://github.com/eggpeat))
- On Windows, `omp bash script.sh` and `omp sh script.sh` now find a script that is in a `PATH` directory instead of failing with `No such file or directory` ([#24331](https://github.com/can1357/oh-my-pi/issues/24331)).
- In the bash tool, `bash script.sh`, `sh script.sh` and `zsh -o pathscript script.sh` now find a script that is only on `PATH` ([#24514](https://github.com/can1357/oh-my-pi/issues/24514)).
- Fixed `read()` of a web URL in an eval cell returning only the first 300 lines or 50 KiB with no sign that the rest was cut, and line ranges ending in a note on how to continue ([#24385](https://github.com/can1357/oh-my-pi/pull/24385) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a `bash` service that exits with an error before passing its `ready` check showing as a successful call ([#24384](https://github.com/can1357/oh-my-pi/pull/24384) by [@will-bogusz](https://github.com/will-bogusz))
- On Chromium and cmux tabs, `tab.waitForText` now takes a `RegExp` instead of throwing, and finds a string in any case ([#24405](https://github.com/can1357/oh-my-pi/pull/24405) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `history://` and `session://` views with a `budget` returning no messages when one message at full detail was larger than the budget; only that message is dropped now ([#24421](https://github.com/can1357/oh-my-pi/pull/24421) by [@will-bogusz](https://github.com/will-bogusz))
- Closing the terminal while a browser sign-in window is open no longer leaves that browser's temporary profile folder behind, nor does an SDK program that exits with a headless tab open ([#24506](https://github.com/can1357/oh-my-pi/pull/24506) by [@will-bogusz](https://github.com/will-bogusz))
- Browser refs from `tab.ariaSnapshot()` stay with their element when a later snapshot sees a changed page, instead of clicking or typing into whichever element took the number ([#24453](https://github.com/can1357/oh-my-pi/pull/24453) by [@will-bogusz](https://github.com/will-bogusz))
- `tab.text()`, `tab.html()` and `tab.extract()` no longer return `null` or fail when called before a new page's `<body>` has arrived (Chromium, WebKit and Tern; frames in Chromium only) ([#24451](https://github.com/can1357/oh-my-pi/pull/24451) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `browser.open` on omp's WebKit browser closing a page that had arrived but never finished loading (a hung image, script or iframe): the tab now stays open to read, as on Chromium ([#24449](https://github.com/can1357/oh-my-pi/pull/24449) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `browser.open` in Tern closing a page that had arrived but never finished loading: the tab now stays open to read, as on Chromium and WebKit
- On omp's WebKit browser and in Tern, `tab.goto` and a reopened tab no longer return the previous page as the new one when a frame on it had not finished loading ([#24493](https://github.com/can1357/oh-my-pi/pull/24493) by [@will-bogusz](https://github.com/will-bogusz))
- On Chromium, `tab.screenshot()` of a page that can't draw yet, such as one whose stylesheet never arrives, no longer breaks every later screenshot in that tab, and its error names the cause ([#24492](https://github.com/can1357/oh-my-pi/pull/24492) by [@will-bogusz](https://github.com/will-bogusz))
- On Chromium, a screenshot of a page that stopped drawing now says that it may be out of date, and that it shows the whole viewport when an element or the full page was asked for
- On Chromium, a browser call that has finished no longer waits for a busy page before answering, which could end with its result lost and the tab closed ([#24516](https://github.com/can1357/oh-my-pi/pull/24516) by [@will-bogusz](https://github.com/will-bogusz))
- `tab.expect()` right after a click or `tab.act()` no longer judges a Chromium page from before that step had landed, which returned `false` for steps that worked ([#24517](https://github.com/can1357/oh-my-pi/pull/24517) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed sessions that run many subagents re-reading their whole session file after each subagent finished, on the next subagent launch, `agent://` or `history://` read, or Agent Hub open ([#21921](https://github.com/can1357/oh-my-pi/pull/21921) by [@will-bogusz](https://github.com/will-bogusz))
- Killing an `&` job or a subagent now tells the agent once how it ended, with its last output, instead of also listing it as running or completed and sending a completion notice later ([#24422](https://github.com/can1357/oh-my-pi/pull/24422) by [@will-bogusz](https://github.com/will-bogusz))
- SnapCompact keeps background job results and matching output lines from jobs and services in archived history ([#23394](https://github.com/can1357/oh-my-pi/pull/23394) by [@will-bogusz](https://github.com/will-bogusz))
- `grep` and `ast_grep` now head matches from web pages with the page's URL instead of a cache file name, and no longer lose matches when two jq filters (`?q=`) read one JSON URL ([#24404](https://github.com/can1357/oh-my-pi/pull/24404) by [@will-bogusz](https://github.com/will-bogusz))

## [19.9.0] - 2026-12-29

### Breaking Changes

- Media generation now requires eval. Replace the `generate_image` and `tts` tools with `media.image.gen`, `media.image.edit`, and `media.speech.speak`, and update approval rules to use `media`.
- Replace `generate_image.enabled` and `speechgen.enabled` with `media.enabled`, which defaults to `true`.
- Removed the public exports `imageGenTool`, `imageGenSchema`, `getImageGenTools`, `getImageGenToolsWithRegistry`, and `ttsTool`.

### Added

- RPC `get_state` and collaboration guests now show saved model presets and the active preset ([#23161](https://github.com/can1357/oh-my-pi/pull/23161) by [@mttzzz](https://github.com/mttzzz)).
- RPC hosts can use `get_context_breakdown` to show token usage by `/context` category and read `compactionBoundaries` from `get_state` and subagent progress to show where automatic compaction is prepared and run ([#24731](https://github.com/can1357/oh-my-pi/pull/24731) by [@pasquale95](https://github.com/pasquale95), [#24733](https://github.com/can1357/oh-my-pi/pull/24733) by [@pasquale95](https://github.com/pasquale95)).
- Eval cells support image, speech, audio, video, and 3D mesh workflows, with examples at `help://eval/media` and file outputs you can pass directly to another action. Image and speech calls use configured model roles unless you specify a `model`; `media.speech.transcribe` accepts recordings and speech files. Speech output uses the returned audio format’s file extension and goes to a temporary directory if no path is specified. Mention `@media` to direct the agent to these capabilities or enable them for the current session without changing your config.
- Discover hosted media models and their options with `media.job.models` and `media.job.schema`. Use `media.job.run` to wait for results, or `media.job.submit` to start a job you can collect with `media.job.get` or stop with `media.job.cancel`. Hosted requests report any adjustments made to fit the model’s supported options. Tern previews audio, video, and 3D outputs inline, including results collected later.
- Opt in to sending a summary of omp’s CPU hotspots and stalls to your own service every 12 hours. Reporting requires `dev.perfSampling`, `dev.perfPush.endpoint`, and `dev.perfPush.token`, and excludes extension, project, and eval code.

### Changed

- OpenAI headline-only reasoning summaries appear as one flowing paragraph in the terminal, with the current headline highlighted while the model thinks.
- Shell activity rows are left-aligned, with timing, annotations, status, and the selection marker on the right. Effect indicators are dimmed while another step runs.
- Pastes over `paste.autoFileThreshold` (2,000 lines by default) now open a menu with “Attach as local file” selected instead of writing to a `local://` file without confirmation.
- Tern shows questions above the composer, like approval and secret prompts, with the answer count beside Cancel and Submit.
- Gemini 4 models on Stencil now support up to 128k output tokens, including thinking, up from 64k.
- The `perl` builtin runs loops, array access, subroutine calls, and method calls several times faster.

### Fixed

- Tern shows screenshots from tools and eval cells at full quality instead of the smaller, recompressed copy sent to the model.
- Provider-discovered models stay available in `/model` and `^` mentions during sign-in token rotation or account switches, until a fresh model list is fetched.
- The `perl` builtin now preserves regex match variables after matching `if` and `unless` conditions and restores them after postfix `for` loops. It also fixes `Getopt::Long` array and hash options passed via scalar references and supports `Exporter` tag helpers used by modules such as `Text::Balanced`.
- The `perl` builtin uses system Perl for programs that call `fork` or load `threads` or `B`. If system Perl cannot be used, `fork` raises an error instead of returning `undef`.
- Invalid credential values are no longer written to logs when their type is incorrect.
- Running omp from Bash no longer causes session cleanup to stop shared speech, LSP, or MCP servers that other sessions may still be using.
- Tern no longer crashes when resuming a session that skips an automatic chart while redrawing an inline image, or when compacting a conversation after an aside follow-up and another aside ([#24901](https://github.com/can1357/oh-my-pi/issues/24901), [#24926](https://github.com/can1357/oh-my-pi/issues/24926)).
- Named Bash services on Unix can finish their `TERM` and `EXIT` handlers before the daemon’s shutdown deadline ([#24644](https://github.com/can1357/oh-my-pi/issues/24644), [#24944](https://github.com/can1357/oh-my-pi/pull/24944) by [@ArcueidMP](https://github.com/ArcueidMP)).
- Tern preserves the beginning of subagent transcripts in long sessions compacted after a read with a Spotlight notice.
- `/fast` and the `:fast` suffix now work for Gemini 4 Neon on Stencil with a Max pass.
- Generating an agent in `/agents` no longer interrupts subagent messaging or prevents parked subagents from resuming. Completing a security scan now ends only the scan’s own agents, leaving the session’s parked subagents available ([#24908](https://github.com/can1357/oh-my-pi/pull/24908) by [@Xytronix](https://github.com/Xytronix)).
- Automatic compaction shortens long tool output before removing images when Spotlight or `shake` cannot free enough context. When resuming with an expired prompt cache, idle Shake and Spotlight run and appear on the context meter only if they free at least 20% of the context ([#24869](https://github.com/can1357/oh-my-pi/pull/24869) by [@Xytronix](https://github.com/Xytronix)).
- `/git` no longer fails or hangs on very large files or diffs and explains when a file cannot be shown. Diffs with more than 5,120 added and removed lines combined may mark more lines as changed when blocks are moved or repeated ([#24843](https://github.com/can1357/oh-my-pi/pull/24843) by [@Xytronix](https://github.com/Xytronix), [#24896](https://github.com/can1357/oh-my-pi/pull/24896) by [@Xytronix](https://github.com/Xytronix)).
- Diffs no longer mistake an embedded `diff --git` string after a carriage return or Unicode line separator for a new file in reviews, PR diffs, `omp git`, or merged changes from isolated agents ([#24842](https://github.com/can1357/oh-my-pi/pull/24842) by [@Xytronix](https://github.com/Xytronix)).

## [19.8.16] - 2026-12-29

### Added

- Connect StepFun China and Step Plan accounts through `/login` or their respective API-key environment variables. The `stepfun` provider now supports Step 5, DeepSeek V4.1 Flash, and video input ([#24500](https://github.com/can1357/oh-my-pi/pull/24500) by [@RND332](https://github.com/RND332)).
- Extensions can check the session’s approval mode at any time with `ctx.getApprovalMode()` and veto final tool inputs with `tool_call_final` after rewrites and host approval. Approval handlers can inspect the input and what triggered the prompt through `tool_approval_requested`, and pass a reason to `ctx.resolveToolApproval(id, answer, { reason })`. Denial reasons are shown to the model ([#23878](https://github.com/can1357/oh-my-pi/pull/23878) by [@geibos](https://github.com/geibos), [#23883](https://github.com/can1357/oh-my-pi/pull/23883) by [@geibos](https://github.com/geibos)).
- Terminals that support OSC 7501 program status, such as Rex, now show the agent’s current activity, what a paused run is waiting for, and each running background job or agent separately. Once support is confirmed, the window title no longer duplicates the run status ([#23712](https://github.com/can1357/oh-my-pi/pull/23712) by [@ryanskidmore](https://github.com/ryanskidmore)).
- In Spotlight experiment sessions, `web_search` surfaces the most relevant passages from long snippets without lengthening results ([#23424](https://github.com/can1357/oh-my-pi/pull/23424) by [@will-bogusz](https://github.com/will-bogusz)).
- `omp usage`, `/usage`, and the status line show purchased Codex credits separately from saved resets and indicate when credits are paying for requests or a cap prevents their use ([#23397](https://github.com/can1357/oh-my-pi/pull/23397) by [@will-bogusz](https://github.com/will-bogusz)).
- After SnapCompact, `grep` and `read` can recover earlier tool inputs and outputs from `history://current/archive` on the current branch since the last `/clear`. Enable `compaction.snapcompactReminder` to remind the model after each SnapCompact ([#23419](https://github.com/can1357/oh-my-pi/pull/23419) by [@will-bogusz](https://github.com/will-bogusz)).

### Changed

- Clipboard paste can read Finder selections directly on macOS and no longer requires clipboard utilities on X11 or on Wayland with data-control support.
- Reading or mentioning audio files is more efficient, and recordings rejected for length or size are no longer saved in the session ([#24630](https://github.com/can1357/oh-my-pi/pull/24630) by [@eggpeat](https://github.com/eggpeat)).
- The `/rewind` filter keeps the selection near your starting point as you type. `/copy` and `/annotate session` now use the same navigation as `/rewind`: `←` and `→` jump between user turns, `f` filters by words, and `Tab` browses blocks within a turn. `/copy` also hides context messages, so pressing `Enter` after resuming copies the last reply.
- On Linux and macOS, each project or `app` browser profile limits cached pages and compiled scripts to about 100 MB each without clearing logins or site data. Windows retains Chromium’s default limits ([#24581](https://github.com/can1357/oh-my-pi/pull/24581) by [@will-bogusz](https://github.com/will-bogusz)).

### Fixed

- Switching back to a recently used model compacts context before your next message when enough has accumulated. Resuming a long session shortly after a recap or composer prediction no longer compacts a prompt the provider still has cached ([#24502](https://github.com/can1357/oh-my-pi/pull/24502) by [@will-bogusz](https://github.com/will-bogusz)).
- Tern updates background job cards in place instead of posting a new card for every progress update.
- `/review pr://<N>` reviews the pull request in the checkout’s repository, and `/review` accepts `pr://` references on GitHub Enterprise hosts ([#24054](https://github.com/can1357/oh-my-pi/pull/24054) by [@pwagland](https://github.com/pwagland)).
- Spotlight keeps tool-call secrets out of the search-ranking model even when secret masking is disabled, and preserves section headers when shortening non-test `bash` output ([#23878](https://github.com/can1357/oh-my-pi/pull/23878), [#24432](https://github.com/can1357/oh-my-pi/pull/24432) by [@will-bogusz](https://github.com/will-bogusz)).
- An extension that suspends itself during `tool_call` no longer causes the next extension’s veto to be skipped. Extension asides can also start a turn in an idle session again after you interrupt the agent with `Enter` to send a queued message ([#23878](https://github.com/can1357/oh-my-pi/pull/23878), [#24597](https://github.com/can1357/oh-my-pi/issues/24597)).
- Automatic compaction no longer repeats requests at every step when it can’t reach the configured limit. It reports the failure and tries again at the end of the turn while `shake` continues trimming. It also moves on when `smolscan` would free too little context and retries temporary Spotlight or `@smol` failures once.
- Fixed intermittent timeouts when reading multiple PDF pages with Chromium as the fallback renderer.
- Chromium downloads and `mailto:` links no longer delay the next browser call while the current page is loading. Click and `tab.check()` timeouts for hidden checkboxes and radio buttons now suggest a label selector when one uniquely identifies the label ([#24662](https://github.com/can1357/oh-my-pi/pull/24662) by [@will-bogusz](https://github.com/will-bogusz), [#21724](https://github.com/can1357/oh-my-pi/pull/21724) by [@will-bogusz](https://github.com/will-bogusz)).
- On macOS and Windows, omp preserves `PYTHONPATH`, `NODE_OPTIONS`, and `BUN_OPTIONS` set before startup or exported in a `bash` call. With the shell minimizer enabled, changes to omp-provided variables such as `CI` and `PAGER` now apply to the rest of the command ([#24844](https://github.com/can1357/oh-my-pi/pull/24844) by [@alphastorm](https://github.com/alphastorm), [#24846](https://github.com/can1357/oh-my-pi/pull/24846) by [@alphastorm](https://github.com/alphastorm)).
- The Codex cache indicator, its tooltip, and `/session` show actual cache usage for the last reply instead of predicting the next request’s cache hit ([#23211](https://github.com/can1357/oh-my-pi/pull/23211) by [@will-bogusz](https://github.com/will-bogusz)).
- Text-only retry models are no longer skipped when they can fit the text of a compacted session archive but not its images ([#24363](https://github.com/can1357/oh-my-pi/pull/24363) by [@will-bogusz](https://github.com/will-bogusz)).
- Session ownership is reported as unknown rather than available when the daemon stalls while registering an offline claim ([#24659](https://github.com/can1357/oh-my-pi/pull/24659) by [@eggpeat](https://github.com/eggpeat)).
- Rejected edits that overlap an earlier operation in the same call now show a single explanation ([#24534](https://github.com/can1357/oh-my-pi/pull/24534) by [@eggpeat](https://github.com/eggpeat)).
- `read` returns the requested bioRxiv or medRxiv preprint revision with version-specific article and PDF links. If the revision doesn’t exist, it returns the latest version and explains why ([#24528](https://github.com/can1357/oh-my-pi/pull/24528) by [@gudkovWay](https://github.com/gudkovWay)).
- In eval, Python tasks that outlive their cells can still write files with `write()`. If they attempt a tool call, the error now explains why it failed ([#24845](https://github.com/can1357/oh-my-pi/pull/24845) by [@alphastorm](https://github.com/alphastorm)).
- Starting `/live` mid-chat no longer fails when truncating an earlier message would split an emoji or icon ([#24515](https://github.com/can1357/oh-my-pi/pull/24515) by [@camjac251](https://github.com/camjac251)).
- `tab.waitForText` matches case-insensitively on non-native Tern tabs unless `exact` is set ([#24482](https://github.com/can1357/oh-my-pi/pull/24482) by [@eggpeat](https://github.com/eggpeat)).
- `help://read` and its topics work in `omp read` and through `read`, `grep`, and `bash` when a `read` override delegates without providing its own documentation ([#24436](https://github.com/can1357/oh-my-pi/pull/24436) by [@DragonFSKY](https://github.com/DragonFSKY)).
- Hindsight warns when a loaded mental model failed its last refresh, explains how to refresh it, and flags it in `/memory mm list` ([#24407](https://github.com/can1357/oh-my-pi/pull/24407) by [@rgeraskin](https://github.com/rgeraskin)).
- Fixed a Linux startup hang when an `ldd` wrapper took over terminal input during the update check ([#24605](https://github.com/can1357/oh-my-pi/issues/24605)).
- Manual subagent effort changes can exceed `task.capEffortAtParent` and `task.maxEffort` and persist when a subagent is revived. Automatic and agent-initiated changes still respect those caps using the child model’s effort aliases. Model selectors, `/effort`, and model mentions now apply and display the actual tier each alias represents.

## [19.8.15] - 2026-12-27

### Added

- Use `--untrusted-project` to ignore project-provided configuration, prompts, and code and disable LSP. Start omp outside the untrusted project and point `--cwd` at it.
- When `web_search` shortens a source excerpt, it now provides a `local://` path to read the full excerpt returned by the search provider without fetching the page ([#23426](https://github.com/can1357/oh-my-pi/pull/23426) by [@will-bogusz](https://github.com/will-bogusz)).
- omp reminds you once a day during the final three days before your Claude login expires and points you to `/login` to renew it.
- Send video directly to compatible models through `read`, paste, or `@` mentions, and send audio to Gemini through `read`. The `read` tool accepts local files and URLs, including clips selected with `path:start-end`. Pasted or mentioned MKV, AVI, WMV, and M4V videos are converted to MP4. Requests omit the oldest media if needed to fit provider limits, and omp shows how to install `ffprobe` when it is missing ([#22568](https://github.com/can1357/oh-my-pi/pull/22568) by [@qt715](https://github.com/qt715), [#22571](https://github.com/can1357/oh-my-pi/pull/22571) by [@qt715](https://github.com/qt715), [#22570](https://github.com/can1357/oh-my-pi/pull/22570) by [@qt715](https://github.com/qt715)).
- Use `read recording:transcript` to get a timestamped transcript of an audio or video file, or add a time range to transcribe just a clip. Transcription uses an audio-capable active model or one configured for the vision or default role ([#16611](https://github.com/can1357/oh-my-pi/pull/16611) by [@will-bogusz](https://github.com/will-bogusz)).

### Changed

- Custom models can declare `video` input in `models.yml`, and an explicit `input` list now takes precedence over the catalog’s supported input types ([#22540](https://github.com/can1357/oh-my-pi/pull/22540) by [@qt715](https://github.com/qt715)).
- `tab.screenshot()` captures JPEG and WebP in a single pass when change detection is off ([#24648](https://github.com/can1357/oh-my-pi/pull/24648) by [@wolfiesch](https://github.com/wolfiesch)).
- `/btw` and mid-turn asides can search files, code, and the web and use read-only LSP queries; lookups that aren’t read-only, such as `ssh://` paths, are refused. In Tern, asides can also list and read blocks and open new blocks, tabs, sessions, or files on request. Disable `btw.ternActions` to prevent those opening actions.
- Mid-turn asides stay in their own cards where you sent them, and starting a new aside collapses the previous one in place.
- `/reload` and `/reload keep` refresh extensions, extension shortcuts, and standalone custom tools without restarting the session. Load failures are reported and the last working version stays active. Reloading during a reply waits for the agent to yield; extensions receive `session_shutdown` with `reason: "reload"` before replacement ([#15774](https://github.com/can1357/oh-my-pi/pull/15774) by [@mvid](https://github.com/mvid)).
- `/extended-context` now affects only the current session. Set the saved default under Extended Context in `/settings`. Changing or resetting a setting in `/settings` now takes effect even if a command or launch flag previously overrode it for the session.
- Compatible Claude models pick up tool changes from reloads, settings, and MCP servers immediately without invalidating the prompt cache, including with `/reload keep`. GPT-5.4 and later support the same behavior for newly added tools on the OpenAI API, Stencil Cloud, and OpenCode Go.
- Claude requests can now include up to 90 images on NanoGPT and 20 on Snowflake, up from five on each, subject to provider request-size limits ([#24243](https://github.com/can1357/oh-my-pi/pull/24243) by [@Xytronix](https://github.com/Xytronix)).
- Usage-aware fallback automatically returns to the original model when its usage recovers. While the fallback is active, the `/switch` picker and bare `/switch` or `/model` show which model it will return to ([#23395](https://github.com/can1357/oh-my-pi/pull/23395) by [@will-bogusz](https://github.com/will-bogusz)).
- When an update changes the default for a setting you’ve customized, omp asks once whether to keep your value or try the new default, and explains the difference. This first applies to `steeringTarget`, whose default changes from `steer` to `aside`.

### Fixed

- The editor stays responsive while large sessions are saved after compaction, without losing history ([#24664](https://github.com/can1357/oh-my-pi/issues/24664)).
- Chromium screenshots capture the selected element even if scrolling changes whether it matches the selector. A page that cannot render no longer breaks later screenshots; errors explain the cause, and fallback captures warn when they may be stale or show only the viewport ([#24648](https://github.com/can1357/oh-my-pi/pull/24648) by [@wolfiesch](https://github.com/wolfiesch), [#24492](https://github.com/can1357/oh-my-pi/pull/24492) by [@will-bogusz](https://github.com/will-bogusz)).
- Switching sessions or working directories discards pending tool approvals instead of carrying them into the new context ([#23884](https://github.com/can1357/oh-my-pi/pull/23884) by [@geibos](https://github.com/geibos)).
- Long-running `bash` loops no longer make typing progressively slower. Their cards show the latest 10 tool calls and count earlier ones.
- `/btw` and aside follow-ups retain their conversation history after a failed or stopped reply or a restart. Messages forwarded by an aside also preserve `ultrathink` and `chillax` ([#24073](https://github.com/can1357/oh-my-pi/issues/24073)).
- omp no longer starts duplicate background daemons when a startup hangs, and identifies the hung process. Open sessions reconnect after daemon restarts or upgrades and continue saving after a slow daemon response ([#24061](https://github.com/can1357/oh-my-pi/issues/24061), [#24173](https://github.com/can1357/oh-my-pi/pull/24173) by [@wolfiesch](https://github.com/wolfiesch)).
- `/compact spotlight` retries access after a refusal instead of continuing to fail after permission is granted ([#24537](https://github.com/can1357/oh-my-pi/issues/24537)).
- Reloading a symlinked extension picks up its new target. `/reload tree` and `/reload` from a subagent view refresh running subagents with the parent’s current rules, skills, and context files.
- Suggested retries for unmatched multiline edits correct each line without duplicating code. Cursor’s StrReplace no longer writes Spotlight continuation markers into files, and `apply_patch` preserves unchanged context exactly as written ([#24199](https://github.com/can1357/oh-my-pi/pull/24199) by [@eggpeat](https://github.com/eggpeat), [#24232](https://github.com/can1357/oh-my-pi/pull/24232) by [@eggpeat](https://github.com/eggpeat), [#24585](https://github.com/can1357/oh-my-pi/pull/24585) by [@alphastorm](https://github.com/alphastorm)).
- Image publishing backends configured through `images.urls.backends` no longer overwrite earlier images with the same filename ([#24326](https://github.com/can1357/oh-my-pi/issues/24326)).
- Tern’s `/btw` history supports keyboard scrolling, opens or sends follow-ups at the end, and starts at the top when you select a different question. `/btw` and aside answers render images, embedded pages, and SVGs instead of showing their markup ([#24211](https://github.com/can1357/oh-my-pi/issues/24211)).
- Eval’s `sh()` warns when shell output stops early, and eval’s `read()` makes truncated web responses and continuation instructions clear without appending them to requested line ranges ([#24397](https://github.com/can1357/oh-my-pi/pull/24397) by [@will-bogusz](https://github.com/will-bogusz), [#24385](https://github.com/can1357/oh-my-pi/pull/24385) by [@will-bogusz](https://github.com/will-bogusz)).
- `task` reports failure when the background-job limit prevents every agent from starting, and `bash` services report failure when they exit with an error before becoming ready ([#24383](https://github.com/can1357/oh-my-pi/pull/24383) by [@will-bogusz](https://github.com/will-bogusz), [#24384](https://github.com/can1357/oh-my-pi/pull/24384) by [@will-bogusz](https://github.com/will-bogusz)).
- Spotlight preserves TypeScript errors and Bun test totals when shortening long logs ([#24425](https://github.com/can1357/oh-my-pi/pull/24425) by [@will-bogusz](https://github.com/will-bogusz)).
- `wait` no longer claims that a subagent or `judge_batch` job with visible progress has produced no output. It includes images from completed jobs, including eval cells that moved to the background ([#24430](https://github.com/can1357/oh-my-pi/pull/24430) by [@will-bogusz](https://github.com/will-bogusz), [#24586](https://github.com/can1357/oh-my-pi/pull/24586) by [@alphastorm](https://github.com/alphastorm)).
- `edit` rejects changes to lines the agent never saw because a `read`, `grep`, or `ast_grep` result was shortened ([#24401](https://github.com/can1357/oh-my-pi/pull/24401) by [@will-bogusz](https://github.com/will-bogusz)).
- Image omission notices stay stable across requests. Images omitted to meet provider limits stay omitted after a resume, fork, session switch, or rewind, and `/btw`, advisors, and auto-learn no longer change which images the main conversation sends. Oversized tool-result images no longer cause the accompanying text to be dropped ([#23687](https://github.com/can1357/oh-my-pi/pull/23687) by [@koeria](https://github.com/koeria), [#24267](https://github.com/can1357/oh-my-pi/pull/24267) by [@Xytronix](https://github.com/Xytronix), [#24243](https://github.com/can1357/oh-my-pi/pull/24243) by [@Xytronix](https://github.com/Xytronix)).
- When saved credentials can’t be decrypted, such as when the macOS keychain is locked, omp explains the credential problem and how to unlock the keychain instead of reporting a missing API key ([#24328](https://github.com/can1357/oh-my-pi/issues/24328)).
- Reading a web page returns its content rather than substituting a linked PDF. Web matches from `grep` and `ast_grep` show the original URL and no longer disappear when different jq filters query the same JSON URL ([#24587](https://github.com/can1357/oh-my-pi/pull/24587) by [@alphastorm](https://github.com/alphastorm), [#24404](https://github.com/can1357/oh-my-pi/pull/24404) by [@will-bogusz](https://github.com/will-bogusz)).
- Rust definitions and references work in checkouts that pin their own toolchain even if the session started elsewhere. Empty lookups explain when rust-analyzer hasn’t loaded a crate containing the file. LSP failures are reported as errors, and shell invocations exit with status 1 and write the error to stderr ([#24588](https://github.com/can1357/oh-my-pi/pull/24588) by [@alphastorm](https://github.com/alphastorm), [#24589](https://github.com/can1357/oh-my-pi/pull/24589) by [@alphastorm](https://github.com/alphastorm), [#24393](https://github.com/can1357/oh-my-pi/pull/24393) by [@will-bogusz](https://github.com/will-bogusz)).
- GitHub resource reads, including `issue://` and `pr://`, retry once when the connection drops ([#24590](https://github.com/can1357/oh-my-pi/pull/24590) by [@alphastorm](https://github.com/alphastorm)).
- Overlapping `bash` calls no longer misreport live background jobs as killed. `wait` and `kill` recognize those jobs, and `jobs` shows their exit status once they finish ([#24596](https://github.com/can1357/oh-my-pi/pull/24596) by [@alphastorm](https://github.com/alphastorm)).
- `todo append` rejects a non-empty `list` with guidance on the accepted format instead of silently dropping tasks ([#24286](https://github.com/can1357/oh-my-pi/issues/24286)).
- Local `read` requests accept audio clips starting at zero and clip or video-frame timestamps ending in `:00` ([#24613](https://github.com/can1357/oh-my-pi/pull/24613) by [@will-bogusz](https://github.com/will-bogusz)).
- Background job results and `wait` progress no longer include intermediate pipeline output. You can still inspect it explicitly through `proc://<id>/streams` ([#24279](https://github.com/can1357/oh-my-pi/issues/24279)).
- `wait` immediately explains when a parent agent and its subagents are waiting on one another, and an idle `wait` returns within 10 minutes ([#24146](https://github.com/can1357/oh-my-pi/issues/24146), [#24224](https://github.com/can1357/oh-my-pi/pull/24224) by [@ArcueidMP](https://github.com/ArcueidMP)).
- The setup wizard again previews each composer layout with its status line, including the default Status Band ([#23640](https://github.com/can1357/oh-my-pi/issues/23640), [#24171](https://github.com/can1357/oh-my-pi/pull/24171) by [@ArcueidMP](https://github.com/ArcueidMP)).
- Fixed `bash` pipelines that could skip or reorder input when a child process inherited the pipeline but left some input unread ([#23555](https://github.com/can1357/oh-my-pi/issues/23555), [#24225](https://github.com/can1357/oh-my-pi/pull/24225) by [@ArcueidMP](https://github.com/ArcueidMP)).
- Stop now stops the subagent you’re viewing without losing your draft, and returns queued messages to the editor. Agents running outside the session offer Kill but no longer show the misleading Stop turn action ([#24369](https://github.com/can1357/oh-my-pi/pull/24369) by [@Xytronix](https://github.com/Xytronix)).
- Multi-file `magic` edits work with the Antigravity CLI provider and no longer leave the editing session open ([#24285](https://github.com/can1357/oh-my-pi/pull/24285) by [@eggpeat](https://github.com/eggpeat)).
- Scripts on `PATH` are found by `omp bash` and `omp sh` on Windows and by `bash`, `sh`, and `zsh -o pathscript` in the bash tool ([#24331](https://github.com/can1357/oh-my-pi/issues/24331), [#24514](https://github.com/can1357/oh-my-pi/issues/24514)).
- On Chromium and cmux, `tab.waitForText()` accepts regular expressions, matches strings case-insensitively, and finds non-exact text matches inside open shadow roots ([#24405](https://github.com/can1357/oh-my-pi/pull/24405) by [@will-bogusz](https://github.com/will-bogusz), [#24625](https://github.com/can1357/oh-my-pi/pull/24625) by [@will-bogusz](https://github.com/will-bogusz)).
- Budgeted `history://` and `session://` views skip individual messages that are too large rather than returning an empty history ([#24421](https://github.com/can1357/oh-my-pi/pull/24421) by [@will-bogusz](https://github.com/will-bogusz)).
- Temporary browser profiles are cleaned up when the terminal closes during browser sign-in or an SDK process exits with a headless tab open ([#24506](https://github.com/can1357/oh-my-pi/pull/24506) by [@will-bogusz](https://github.com/will-bogusz)).
- Accessibility references from `tab.ariaSnapshot()` stay attached to their original elements as the page changes, and models that start with `tab.snapshot()` get an accessibility snapshot on the first call ([#24453](https://github.com/can1357/oh-my-pi/pull/24453) by [@will-bogusz](https://github.com/will-bogusz), [#24450](https://github.com/can1357/oh-my-pi/pull/24450) by [@will-bogusz](https://github.com/will-bogusz)).
- `tab.text()`, `tab.html()`, and `tab.extract()` wait for the page body on Chromium, WebKit, and Tern, including inside Chromium frames. WebKit and Tern keep readable pages open when a resource stalls and no longer mistake a previous page for the new one during navigation or reopening ([#24451](https://github.com/can1357/oh-my-pi/pull/24451) by [@will-bogusz](https://github.com/will-bogusz), [#24449](https://github.com/can1357/oh-my-pi/pull/24449) by [@will-bogusz](https://github.com/will-bogusz), [#24493](https://github.com/can1357/oh-my-pi/pull/24493) by [@will-bogusz](https://github.com/will-bogusz)).
- Completed Chromium browser calls return their results even when the page is busy. `tab.expect()` checks the page after the preceding click or `tab.act()`, rather than the earlier state ([#24516](https://github.com/can1357/oh-my-pi/pull/24516) by [@will-bogusz](https://github.com/will-bogusz), [#24517](https://github.com/can1357/oh-my-pi/pull/24517) by [@will-bogusz](https://github.com/will-bogusz)).
- Sessions with many subagents stay responsive when launching agents, opening Agent Hub, or reading `agent://` and `history://` after subagents finish ([#21921](https://github.com/can1357/oh-my-pi/pull/21921) by [@will-bogusz](https://github.com/will-bogusz)).
- Killing a background job or subagent reports its final status and last output once, without leaving a stale running entry or sending a second completion notice. SnapCompact preserves background job results and matching job and service output in archived history ([#24422](https://github.com/can1357/oh-my-pi/pull/24422) by [@will-bogusz](https://github.com/will-bogusz), [#23394](https://github.com/can1357/oh-my-pi/pull/23394) by [@will-bogusz](https://github.com/will-bogusz)).
- Eval’s `commit.draft()` no longer silently targets the session repository after a cell changes into a different repository. It identifies both repositories and asks for an absolute `repo` path ([#24463](https://github.com/can1357/oh-my-pi/pull/24463) by [@will-bogusz](https://github.com/will-bogusz)).
- `tab.frame()` accepts partial frame URLs on Chromium, WebKit, and Tern, using the same matching rules as `waitForUrl`, and lists the candidates when a match is ambiguous ([#21661](https://github.com/can1357/oh-my-pi/pull/21661) by [@will-bogusz](https://github.com/will-bogusz)).
- Chromium `text/` selectors match visible button labels with CSS capitalization or nonbreaking spaces. Browser `fill` and `type` recognize when a field reformats the entered value instead of reporting a failure ([#24497](https://github.com/can1357/oh-my-pi/pull/24497) by [@will-bogusz](https://github.com/will-bogusz), [#24495](https://github.com/can1357/oh-my-pi/pull/24495) by [@will-bogusz](https://github.com/will-bogusz)).
- Entering `/vibe` with an open checkpoint no longer causes repeated replies about being unable to run `rewind` ([#23720](https://github.com/can1357/oh-my-pi/issues/23720), [#24077](https://github.com/can1357/oh-my-pi/pull/24077) by [@wolfiesch](https://github.com/wolfiesch)).
- Sessions can be resumed and prompted again even if saved assistant messages lack model information, as in some imported sessions ([#24448](https://github.com/can1357/oh-my-pi/issues/24448)).
- Lines containing only tool commands no longer trigger a critical bash approval prompt just because a quoted argument contains shell metacharacters ([#24201](https://github.com/can1357/oh-my-pi/issues/24201)).
- Answers to `ask` forms survive `/shake`, automatic shake, and Spotlight compaction, so the agent doesn’t ask the same questions again ([#24075](https://github.com/can1357/oh-my-pi/issues/24075)).

## [19.8.14] - 2026-12-24

### Added

- Nix users can install prebuilt stable releases on Linux and macOS with `nix profile add github:can1357/oh-my-pi/nix-release` ([#23399](https://github.com/can1357/oh-my-pi/pull/23399) by [@CherkaSSH](https://github.com/CherkaSSH)).

## [19.8.13] - 2026-12-24

### Breaking Changes

- Import `splitPathAndSel`, `splitInternalUrlSel`, `InternalUrlSelectorSpec`, `LINE_RANGE_CHUNK_SOURCE`, and `splitUrlScheme` from `@oh-my-pi/pi-utils` ([#23843](https://github.com/can1357/oh-my-pi/pull/23843) by [@eggpeat](https://github.com/eggpeat)).
- Eval tool results now use `isError` instead of `hasError`. Update checks in your cells and tools; in Python, `result.isError` is `False` on success ([#24099](https://github.com/can1357/oh-my-pi/pull/24099) by [@alphastorm](https://github.com/alphastorm)).

### Added

- Configure Spotlight separately for file search and subagents. Set `spotlight.experiment.find` to `false` to keep judge-based file ranking in `find` while Spotlight shapes tool output, or use `task.agentSpotlightOverrides` to enable or disable Spotlight by exact subagent name ([#24102](https://github.com/can1357/oh-my-pi/pull/24102) by [@alphastorm](https://github.com/alphastorm), [#23691](https://github.com/can1357/oh-my-pi/issues/23691), [#24103](https://github.com/can1357/oh-my-pi/pull/24103) by [@alphastorm](https://github.com/alphastorm)).
- When an update changes the default for a setting you explicitly configured, omp prompts once to keep your value or try the new default, and explains the change.
- Use `/dose` with Muse Glimmer 1.5 on Stencil Cloud to apply, scale, or mix presets or adjust individual neurons. Use `/dose off` to disable the adjustments.

### Changed

- Click the first line of a mid-turn aside to fold it and see whether the request reached the agent. In Tern, asides and `/btw` notes have an always-visible fold chevron.
- With `steeringTarget: aside`, press Enter twice quickly to send a message directly to the running agent instead of opening an aside.
- When server compaction is unavailable, automatic compaction now prefers a background handoff that reuses the prompt cache and falls back to the next method if the handoff fails. To restore the old priority, put `snapcompact` before `handoff` in `compaction.methodOrder`.

### Fixed

- Compaction and stale-read cleanup now distinguish literal filenames such as `notes:-60` from line selections on `notes` ([#23843](https://github.com/can1357/oh-my-pi/pull/23843) by [@eggpeat](https://github.com/eggpeat)).
- List prices covered by a plan now display with a correctly positioned strikethrough in the model picker, `/models`, and model mentions.
- `commit.draft()` uses less memory when a large file has been edited and committed repeatedly, and now includes changes made by LSP renames and code actions ([#24011](https://github.com/can1357/oh-my-pi/pull/24011) by [@rmagur1203](https://github.com/rmagur1203), [#23670](https://github.com/can1357/oh-my-pi/issues/23670)).
- Handoffs and compaction summaries now include files named only inside an `edit` patch, including both paths when a file is moved ([#23429](https://github.com/can1357/oh-my-pi/pull/23429) by [@will-bogusz](https://github.com/will-bogusz)).
- Spotlight now keeps changes under the correct filename when shortening Git diffs ([#23432](https://github.com/can1357/oh-my-pi/pull/23432) by [@will-bogusz](https://github.com/will-bogusz)).
- Secrets display by label in summaries, guest prompts, message cards, tangent reports, and advisor notes. Secret names retain underscores, and display math is no longer mistaken for a secret ([#23975](https://github.com/can1357/oh-my-pi/pull/23975) by [@Xytronix](https://github.com/Xytronix)).
- `/context` and context estimates now reflect the tool definitions sent to the active model ([#23321](https://github.com/can1357/oh-my-pi/pull/23321) by [@wolfiesch](https://github.com/wolfiesch)).
- Terminal clicks now work on buttons in extension-rendered tool cards, including built-in tool overrides and cards shown inside a `bash` run ([#23894](https://github.com/can1357/oh-my-pi/pull/23894) by [@Gitter09](https://github.com/Gitter09)).
- Expanded custom slash-command prompts now appear above their replies ([#23910](https://github.com/can1357/oh-my-pi/issues/23910)).
- Extension Control Center search now ranks results by relevance and selects the best match ([#23963](https://github.com/can1357/oh-my-pi/pull/23963) by [@JamieJ5926](https://github.com/JamieJ5926)).
- In ACP mode, `bash` calls with `pty: true` now run without a terminal and return their output ([#23898](https://github.com/can1357/oh-my-pi/issues/23898)).
- When `python` resolves to a mise shim, the `bash` tool now honors the Python version pinned by the current directory's `mise.toml` ([#23880](https://github.com/can1357/oh-my-pi/issues/23880)).
- Full output from truncated `!` commands and direct RPC `bash` calls is now saved to a session log, linked in the terminal and available through the RPC `artifactId` ([#23205](https://github.com/can1357/oh-my-pi/issues/23205), [#23622](https://github.com/can1357/oh-my-pi/pull/23622) by [@woustachemaxd](https://github.com/woustachemaxd)).
- Fixed intermittent `/live` startup failures when using a custom `live.endpoint` ([#24017](https://github.com/can1357/oh-my-pi/pull/24017) by [@jackjinke](https://github.com/jackjinke)).
- `omp update` now uses Homebrew when an inactive mise shim forwards to a Homebrew installation ([#23964](https://github.com/can1357/oh-my-pi/pull/23964) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Browser relay installation and sync now continue for other browsers when one browser's native host folder is unwritable. Installation also provides manual setup steps ([#23815](https://github.com/can1357/oh-my-pi/issues/23815)).
- Hindsight now warns when extraction fails after the server accepts a retain request ([#23957](https://github.com/can1357/oh-my-pi/pull/23957) by [@rgeraskin](https://github.com/rgeraskin)).
- Helper sessions no longer override the active session's skills and rules for unscoped `skill://` and `rule://` lookups ([#23595](https://github.com/can1357/oh-my-pi/pull/23595) by [@sjawhar](https://github.com/sjawhar)).
- ACP subagents now inherit MCP servers from `session/new.mcpServers` and `mcp.acpServers` and can read their `mcp://` resources ([#23390](https://github.com/can1357/oh-my-pi/issues/23390), [#23522](https://github.com/can1357/oh-my-pi/pull/23522) by [@azharpratama](https://github.com/azharpratama)).
- Rich-text pastes now keep `[image N]` markers aligned with attachment numbers after images are deleted or replaced ([#23952](https://github.com/can1357/oh-my-pi/pull/23952) by [@Xytronix](https://github.com/Xytronix)).
- `browser.open` can now reuse running Chrome instances launched through nested wrapper scripts ([#23907](https://github.com/can1357/oh-my-pi/pull/23907) by [@Maziar123](https://github.com/Maziar123)).
- Headless browser tabs now default to `en-US` formatting even on hosts with a different locale, and `tab.emulate({ locale: null })` restores that default ([#22507](https://github.com/can1357/oh-my-pi/issues/22507)).
- Browser tabs, JavaScript eval workers, and computer workers now close cleanly when asked to stop during startup ([#23501](https://github.com/can1357/oh-my-pi/pull/23501) by [@sjawhar](https://github.com/sjawhar)).
- `bash` no longer warns that a timeout was clamped when no timeout was explicitly requested ([#24003](https://github.com/can1357/oh-my-pi/issues/24003)).
- After restoring an interrupted turn, `proc://` now reports an unknown outcome for unfinished background Bash jobs, including those started from eval. Overlapping Bash calls now warn when later calls cannot access their background jobs ([#23566](https://github.com/can1357/oh-my-pi/issues/23566), [#24101](https://github.com/can1357/oh-my-pi/pull/24101) by [@alphastorm](https://github.com/alphastorm)).
- Concurrent writes to `local://` now work when the session's temporary directory is accessed through a symlink ([#23450](https://github.com/can1357/oh-my-pi/pull/23450) by [@asuffield](https://github.com/asuffield)).
- `lsp reload <file>` now detects moved or removed language-server executables ([#23811](https://github.com/can1357/oh-my-pi/issues/23811)).
- `/vibe` worker cards and job progress now show the worker's stage and estimated completion, including estimates for `vibe_send` follow-ups ([#23750](https://github.com/can1357/oh-my-pi/issues/23750)).
- Ratchet requests a rerun when a candidate is missing target or guardrail metrics from the matching reference row, and reverts the candidate if regrading recovers none of them ([#23733](https://github.com/can1357/oh-my-pi/pull/23733) by [@mattmireles](https://github.com/mattmireles)).
- Extension and hook `tool_result` handlers now have typed access to `write` result details such as `resolvedPath` ([#23648](https://github.com/can1357/oh-my-pi/pull/23648) by [@Mouriya-Emma](https://github.com/Mouriya-Emma)).
- Reading a version-specific PyPI URL now shows the requested release instead of the latest one ([#23575](https://github.com/can1357/oh-my-pi/issues/23575), [#23644](https://github.com/can1357/oh-my-pi/pull/23644) by [@holny](https://github.com/holny)).
- GitHub code search now labels file object IDs as blob SHAs, not commit SHAs ([#23571](https://github.com/can1357/oh-my-pi/issues/23571), [#23643](https://github.com/can1357/oh-my-pi/pull/23643) by [@holny](https://github.com/holny)).
- The all-projects resume picker now honors `--session-dir` both at launch and within a session ([#23598](https://github.com/can1357/oh-my-pi/pull/23598) by [@BeachFrontMT](https://github.com/BeachFrontMT)).
- With `steeringTarget: aside`, messages entered while an approval or question is pending now go to the agent and close the prompt. Completed aside cards no longer keep subsequent output out of terminal scrollback ([#24021](https://github.com/can1357/oh-my-pi/pull/24021) by [@Xytronix](https://github.com/Xytronix), [#23338](https://github.com/can1357/oh-my-pi/issues/23338), [#23371](https://github.com/can1357/oh-my-pi/pull/23371) by [@azharpratama](https://github.com/azharpratama)).
- Long group names in chat charts now wrap across two lines instead of truncating on the first line ([#23684](https://github.com/can1357/oh-my-pi/pull/23684) by [@koeria](https://github.com/koeria)).
- GLSL files now have syntax highlighting in Read and Write cards and are identified as GLSL by configured language servers ([#23853](https://github.com/can1357/oh-my-pi/issues/23853)).
- `/mcp list`, `/mcp test`, `/mcp reauth`, and server-name completion now consistently honor explicit MCP enablement and disablement ([#23373](https://github.com/can1357/oh-my-pi/issues/23373), [#23467](https://github.com/can1357/oh-my-pi/pull/23467) by [@azharpratama](https://github.com/azharpratama)).
- Codex forks now reuse the parent session's prompt cache for turns and compaction while keeping separate response histories ([#23836](https://github.com/can1357/oh-my-pi/pull/23836) by [@shoucandanghehe](https://github.com/shoucandanghehe)).
- `read` now explains when a range in a comma-separated selection reaches the line limit and how to continue ([#24088](https://github.com/can1357/oh-my-pi/pull/24088) by [@alphastorm](https://github.com/alphastorm)).
- When an `lsp` action cannot find a symbol on the specified line, it now suggests nearby lines containing that symbol. Requests canceled because files are changing are retried more reliably ([#24089](https://github.com/can1357/oh-my-pi/pull/24089) by [@alphastorm](https://github.com/alphastorm), [#24090](https://github.com/can1357/oh-my-pi/pull/24090) by [@alphastorm](https://github.com/alphastorm)).
- `apply_patch` now preserves patch lines that resemble diff headers and shows the differing lines when a patch cannot be matched ([#24091](https://github.com/can1357/oh-my-pi/pull/24091) by [@alphastorm](https://github.com/alphastorm), [#24092](https://github.com/can1357/oh-my-pi/pull/24092) by [@alphastorm](https://github.com/alphastorm)).
- Valid Dockerfiles no longer trigger false syntax warnings for valueless `RUN --mount` options or certain heredocs ([#24093](https://github.com/can1357/oh-my-pi/pull/24093) by [@alphastorm](https://github.com/alphastorm)).
- `grep` now tells you when an invalid regex was searched as literal text ([#24096](https://github.com/can1357/oh-my-pi/pull/24096) by [@alphastorm](https://github.com/alphastorm)).
- Printing a commit draft in eval now shows only its summary. `d.commit(subject, amend=True)` can reword HEAD with nothing selected; pass `allow_empty=True` if changes are awaiting review ([#24097](https://github.com/can1357/oh-my-pi/pull/24097) by [@alphastorm](https://github.com/alphastorm), [#24098](https://github.com/can1357/oh-my-pi/pull/24098) by [@alphastorm](https://github.com/alphastorm)).

## [19.8.12] - 2026-12-23

### Breaking Changes

- Tool calls and edits a model writes as plain text no longer run by default, since a file, web page or image can get a model to write one. The first time a model does it, omp shows what it tried to do and asks whether to dangerously enable them for that model for good (`tools.textToolCallModels`); `/text-tools` changes that later. A model that has made a regular tool call is refused without asking, and hosts known to support regular tool calls (OpenAI, Anthropic, Google, DeepSeek, Moonshot, Kimi Code and xAI on their own APIs) never run or offer them and ignore in-band `tools.format` values. With intent tracing on, a text call missing the intent its tool asks for is refused even when enabled. Models without native tool support have no tools until you allow it. Set `tools.textToolCalls: true` to allow them for every model on other hosts, or `false` to refuse them silently. Project settings cannot turn them on.
- All files of one `@@` or magic edit call must now be in the same repository, so text copied into an edit cannot redirect it to your home directory, another project or a git hook. Edits elsewhere take a call of their own.

### Added

- `omp auth-broker` and `omp auth-gateway` accept `-e` and `--no-extensions`, as `omp usage` does ([#23405](https://github.com/can1357/oh-my-pi/pull/23405) by [@Xytronix](https://github.com/Xytronix)).

### Changed

- Changed the default `steeringTarget` setting to `aside`, so messages sent while the agent works are answered right away in a side conversation and only actionable requests steer the active run.
- Long responses with many encrypted reasoning blocks use less CPU when secret redaction is active ([#23813](https://github.com/can1357/oh-my-pi/pull/23813) by [@DragonFSKY](https://github.com/DragonFSKY)).

### Fixed

- Sessions with server-managed context no longer compact or switch models just because the local transcript is large when the server reports enough headroom ([#22321](https://github.com/can1357/oh-my-pi/pull/22321) by [@jidibinlin](https://github.com/jidibinlin)).
- When a provider rejects a history rebuild, omp tries compaction up to twice in a row, then stops without switching models or silently continuing if the request still fails or compaction cannot help ([#22321](https://github.com/can1357/oh-my-pi/pull/22321) by [@jidibinlin](https://github.com/jidibinlin)).
- In Tern, a minimized aside or `/btw` note with long text now ends in an ellipsis instead of running past the edge of the transcript, and code in the request it passed on shows as code instead of with raw backticks.
- Sessions and auto-compactions waiting for a usage limit to reset now continue within seconds when you sign in with another usable account, including from a different omp process ([#24007](https://github.com/can1357/oh-my-pi/issues/24007)).
- Prompts already saved in `history.db` are kept when saving a prompt finds only its write-ahead log (`history.db-wal`) damaged while omp is running ([#24012](https://github.com/can1357/oh-my-pi/pull/24012) by [@Xytronix](https://github.com/Xytronix)).
- `omp plugin doctor` can check whether enabled npm, git, or linked plugin extensions fail to load (such as one importing `@earendil-works/pi-tui`) when opted in via `plugins.doctor.loadExtensions: true` in `config.yml` or `--load-extensions` ([#23995](https://github.com/can1357/oh-my-pi/issues/23995)).
- Fixed `omp update` upgrading Node instead of omp when omp was installed with `npm install -g` under a Node that mise manages ([#23993](https://github.com/can1357/oh-my-pi/issues/23993)).
- `--model provider/id:level` now works for models an extension registers, instead of failing with `Model "…" not found` ([#23987](https://github.com/can1357/oh-my-pi/issues/23987)).
- Gemini models behind an Anthropic-compatible proxy no longer get stuck on HTTP 400 `missing a thought_signature` after their reasoning mentions a hidden secret ([#23977](https://github.com/can1357/oh-my-pi/issues/23977)).
- Fixed sessions getting stuck on repeated HTTP 500s after a shake with proxies that check signed history: shortening a reply now also drops its signed empty thinking ([#23979](https://github.com/can1357/oh-my-pi/issues/23979)).
- Secrets in `/btw` questions and answers now show as their label, as in the main transcript, instead of as math ([#23972](https://github.com/can1357/oh-my-pi/pull/23972) by [@Xytronix](https://github.com/Xytronix)).
- A run whose reasoning-only `length` stops are separated by completed tool calls now keeps recovering instead of giving up ([#23962](https://github.com/can1357/oh-my-pi/pull/23962) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Held system prompt and tool changes now also apply when an extension's `context` hook removes an already-sent message or puts it back, not only when it edits one ([#23936](https://github.com/can1357/oh-my-pi/issues/23936)).
- Messages after several parallel `wait` calls interrupted together now reach terminal scrollback, live and after resuming the session ([#23920](https://github.com/can1357/oh-my-pi/issues/23920)).
- Switching sessions no longer keeps a running subagent's yield payloads and nested results in memory while something still holds the subagent rows the switch dropped ([#23917](https://github.com/can1357/oh-my-pi/pull/23917) by [@sjawhar](https://github.com/sjawhar)).
- In Tern, clicking into a `/git` text field, such as the commit summary, no longer stops typing after one letter ([#23900](https://github.com/can1357/oh-my-pi/pull/23900) by [@f81](https://github.com/f81)).
- In Tern, `/pause` now updates its settlement status to "Paused — ready to suspend" and clears the unsettled turn and job counts once in-flight work finishes ([#23897](https://github.com/can1357/oh-my-pi/pull/23897) by [@jackjinke](https://github.com/jackjinke)).
- In Tern, compaction no longer shows messages of a long chat twice for a moment when rows above them go away ([#23866](https://github.com/can1357/oh-my-pi/pull/23866) by [@Xytronix](https://github.com/Xytronix)).
- The daemon now honors `OMP_DAEMON_IDLE_GRACE_MS` for how long it lingers after its last client disconnects, including `-1` for no idle exit (while `0` keeps the 3 s default), and a grace past the timer limit no longer shuts it down at once ([#23847](https://github.com/can1357/oh-my-pi/pull/23847) by [@eggpeat](https://github.com/eggpeat)).
- Timed-out eval `wait()` calls now cache already-finished handles before raising `TimeoutError`, and `wait()` with `raise_errors=False` / `raiseErrors: false` places unresolvable handles in their result slot while still waiting on running siblings ([#23829](https://github.com/can1357/oh-my-pi/pull/23829) by [@eggpeat](https://github.com/eggpeat)).
- OpenAI-compatible model discovery now keeps the advertised `minimal` reasoning level instead of silently switching to `low` ([#23821](https://github.com/can1357/oh-my-pi/pull/23821) by [@vladon](https://github.com/vladon)).
- `lsp` `code_actions` now waits for fresh diagnostics when cached diagnostics are missing or from an older document version, such as immediately after applying a quick fix ([#23790](https://github.com/can1357/oh-my-pi/pull/23790) by [@eggpeat](https://github.com/eggpeat)).
- On Windows, cancelling or timing out a queued Python eval cell while another cell is running now cancels only the queued cell instead of interrupting the active cell or killing the shared Python kernel ([#23787](https://github.com/can1357/oh-my-pi/pull/23787) by [@eggpeat](https://github.com/eggpeat)).
- One-shot requests such as annotate summaries, session titles, commit messages, image questions, and memory extraction no longer leave an Antigravity CLI process and its conversation files running after finishing ([#23786](https://github.com/can1357/oh-my-pi/pull/23786) by [@eggpeat](https://github.com/eggpeat)).
- Surfaced `@smol` model call failures during smolscan compaction so plain `/compact` falls back to the next configured method and `/compact smolscan` reports the error instead of committing deterministic fallback marks ([#23773](https://github.com/can1357/oh-my-pi/pull/23773) by [@SlimeSB](https://github.com/SlimeSB)).
- `history://<id>` for a running subagent homed on another thread now shows every turn, including those compacted away, instead of only the post-compaction context ([#23772](https://github.com/can1357/oh-my-pi/pull/23772) by [@eggpeat](https://github.com/eggpeat)).
- MCP prompt commands now treat positional paths or URLs containing `=` as positional values and validate required prompt arguments locally before calling the server ([#23742](https://github.com/can1357/oh-my-pi/pull/23742) by [@comicchang](https://github.com/comicchang)).
- `/live` now accepts additional Codex voices such as Haetsal and Hanul even when the ChatGPT voice picker omits them ([#23722](https://github.com/can1357/oh-my-pi/pull/23722) by [@devgony](https://github.com/devgony)).
- Fixed background groups such as `(a & b & wait) &` losing output from the commands they wait for ([#23560](https://github.com/can1357/oh-my-pi/issues/23560), [#23679](https://github.com/can1357/oh-my-pi/pull/23679) by [@shoucandanghehe](https://github.com/shoucandanghehe)).
- Running omp in macOS terminals without Mode 2031 notifications (such as Terminal.app) now follows system dark/light switches automatically ([#23645](https://github.com/can1357/oh-my-pi/pull/23645) by [@yukeyao20-star](https://github.com/yukeyao20-star)).
- On Windows, `read`, `write`, `edit`, `grep`, and other file tools resolve `/tmp/...` to the system temp directory, matching `bash`, and `bash` no longer treats `/\host\share` UNC paths as `/tmp` ([#23611](https://github.com/can1357/oh-my-pi/pull/23611) by [@c-w-z](https://github.com/c-w-z)).
- `edit` patch mode now reports the missing `diff` clearly on rename-only `update` entries before rename validation, and `edit` error displays shorten home paths to `~` ([#23586](https://github.com/can1357/oh-my-pi/pull/23586) by [@phuongvonesto](https://github.com/phuongvonesto)).
- Subagents waiting on background work now hand off running bash jobs (or surface the pending-job notice) immediately when a wake turn yields or hits its soft request budget ([#23499](https://github.com/can1357/oh-my-pi/pull/23499) by [@RiriAgent](https://github.com/RiriAgent)).
- `worktree add` now checks Windows volume block-clone support up front and stays silent on expected unsupported-filesystem fallbacks in `auto` mode and under `--quiet` ([#22373](https://github.com/can1357/oh-my-pi/issues/22373), [#23492](https://github.com/can1357/oh-my-pi/pull/23492) by [@baisiqi6](https://github.com/baisiqi6)).
- Fixed extension web search hooks being skipped for custom-API models when the built-in grounding backend does not support their API ([#23414](https://github.com/can1357/oh-my-pi/pull/23414) by [@Xytronix](https://github.com/Xytronix)).
- `omp auth-broker` and `omp auth-gateway serve` support opt-in extension provider discovery via `auth.broker.extensions` / `auth.gateway.extensions` in `config.yml` (or explicit `-e` files), skip broken ones with a warning, and malformed `oauth.modifyModels` output no longer crashes discovery ([#23405](https://github.com/can1357/oh-my-pi/pull/23405) by [@Xytronix](https://github.com/Xytronix)).
- Pausing a goal no longer triggers hidden todo reminders that restart the agent while it waits on you ([#22752](https://github.com/can1357/oh-my-pi/issues/22752)).
- Fixed marketplace plugins pinned by `sha` installing different code when the plugin's repository has a branch named after that SHA (same flaw as CVE-2026-86063); installs now fail unless the exact pinned commit is checked out, and `sha` must be a full commit SHA. Reported by 2cb2 ([@anagnorisis2peripeteia](https://github.com/anagnorisis2peripeteia)).

## [19.8.11] - 2026-12-23

### Added

- Threshold handoffs between turns can reuse the conversation's warm cache on providers that opt in with `"handoff-session": "live"` ([#23948](https://github.com/can1357/oh-my-pi/issues/23948)).
- Extensions can use new rule directives without failing on omp versions that lack them, through `optionalRules` in `registerProvider` or a `pi.supportsCatalogRule(name)` check ([#23949](https://github.com/can1357/oh-my-pi/issues/23949)).
- `sideTurnCache` can be set per model in `models.yml` and by extensions ([#23950](https://github.com/can1357/oh-my-pi/issues/23950)).

### Changed

- Mid-turn asides now park at their query position in the transcript as soon as they are minimized, when `ask`/approval or main's answer takes over, or once stale during long runs; collapsed asides and `/btw` notes render as a thin single line, `/btw` offers actionable steers by default with a clickable send action and `Alt+I` in Tern, and both rewrite steers into concrete standalone prompts.
- Automatic threshold compaction now skips `handoff` in favor of the next usable method when the handoff would miss the model's prompt cache ([#23947](https://github.com/can1357/oh-my-pi/issues/23947)).
- Automatic forked side turns (`title-fork`, subagent completion probes, speculative/bridge/idle `handoff`, composer and precise predictions, and idle recaps) now respect each model's `side-turn-cache` capability, avoiding cold full-transcript replays on stateful transports such as `antigravity-acp` ([#23932](https://github.com/can1357/oh-my-pi/issues/23932), [#21841](https://github.com/can1357/oh-my-pi/issues/21841)).

### Fixed

- An extension that takes over a provider registered by another extension now keeps its own request, image, web search, and discovery hooks and rules, and a rejected takeover leaves the current one untouched.
- Pressing Escape right after approving a plan or continuing with `.` stops only that turn, instead of sometimes rewinding the session to before your last typed prompt and dropping the work since.

## [19.8.10] - 2026-12-22

### Added

- With Steering Target set to `aside`, `Tab` on an empty prompt minimizes the open aside above it; a shown prediction still takes `Tab` first
- The Fireworks Tier setting now also applies to Fireworks Nexus models that have a Priority lane ([#23851](https://github.com/can1357/oh-my-pi/pull/23851) by [@eggpeat](https://github.com/eggpeat)).
- Added a hidden `--resume-prefix '<json argv array>'` flag so launchers that wrap omp are kept when a terminal restores the session ([#21064](https://github.com/can1357/oh-my-pi/pull/21064) by [@Dangerboi](https://github.com/Dangerboi))
- `omp usage reset` and `/usage reset` list each saved reset's id and title, and for Claude the limits it clears; the `/usage reset` picker shows the selected account's resets too ([#19894](https://github.com/can1357/oh-my-pi/pull/19894) by [@Xytronix](https://github.com/Xytronix)).

### Changed

- Changed the `advisor` role to try its own model preferences before the `slow` chain when no advisor or slow role is configured, so Claude-only logins review with a different model than the default
- In Tern, interactive (`pty`) commands open in a compact terminal floating at the top of the pane instead of a sheet covering the chat.
- In Tern, `/btw` answers now look like mid-turn asides, open and minimized, and their text and code blocks select and copy like the agent's own replies. Right-click the question for the side chat's own actions.
- In Tern, the minimize button on a mid-turn aside now shows only while the pointer is on the aside, like the buttons on a `/btw` answer.

### Fixed

- Bash calls in Zed and other ACP editors now always run in omp's own shell, so built-in utilities, internal URLs and persistent shell state work there. Zed still shows a live terminal for each command, with its colors
- When an editor starts omp on another machine (`ssh host omp acp`), omp now reads and writes its own files instead of same-named files on the editor's machine, and says so
- Starting omp from a source checkout no longer repoints Chrome's browser relay at that checkout
- Zed and other ACP editors now show one line when a background job finishes, instead of the full notice written for the model
- In Tern, mid-turn asides no longer show a "/btw answer ready" message when they finish.
- `/usage` now shows how far a window past its limit is used (for example, `107% used` in red) instead of `0% free` or `100%`.
- Opening a folder that came with its own `.git` (an unpacked archive, a shared drive) no longer runs commands set in that repository's git config ([#23864](https://github.com/can1357/oh-my-pi/issues/23864)).
- Ollama and Ollama Cloud decision models such as Clef now work as the `judge` role without a `models.yml` entry, instead of failing with HTTP 400 and falling back to the next judge ([#23859](https://github.com/can1357/oh-my-pi/issues/23859)).
- `omp usage reset` and `/usage reset` take `<provider>/<credential id>:<credit id>` to spend exactly that saved reset, refuse a bare target when the account holds resets that clear different limits, show per-reset rows in the `/usage reset` picker, name the expiring grant in the expiry banner, and hold wider automatic Claude restores when a narrower grant is banked ([#19894](https://github.com/can1357/oh-my-pi/pull/19894) by [@Xytronix](https://github.com/Xytronix)).
- Fixed an Anthropic `403 oauth_not_allowed_for_organization` on a failover account also blocking the healthy pinned account for seven days ([#23357](https://github.com/can1357/oh-my-pi/issues/23357), [#23521](https://github.com/can1357/oh-my-pi/pull/23521) by [@azharpratama](https://github.com/azharpratama)).
- Fixed sessions leaving out images after model discovery reported image support when `models.yml` sets the model's `contextWindow` ([#23840](https://github.com/can1357/oh-my-pi/pull/23840) by [@pedropaulovc](https://github.com/pedropaulovc))
- Reading a PowerPoint deck now shows speaker notes under the slide they belong to ([#23856](https://github.com/can1357/oh-my-pi/pull/23856) by [@wolfiesch](https://github.com/wolfiesch))
- Keyless Exa web search results include page excerpts and publication dates again instead of only titles and links ([#23461](https://github.com/can1357/oh-my-pi/pull/23461) by [@tuschla](https://github.com/tuschla)).
- Web search queries that contain prose such as `Agent host: tgrep ...` are no longer turned into a `site:` filter that returns nothing; `site: example.com` with a space still filters by domain ([#23462](https://github.com/can1357/oh-my-pi/pull/23462) by [@tuschla](https://github.com/tuschla)).
- Web search queries such as `Retry after: 5 seconds` keep the word after `after:`, `before:`, `since:` or `until:` when it is not a date, instead of silently dropping it ([#23464](https://github.com/can1357/oh-my-pi/pull/23464) by [@tuschla](https://github.com/tuschla)).
- Threshold compaction now stops once spotlight and shake together free enough context, instead of judging each by its own savings and running the next method anyway ([#23549](https://github.com/can1357/oh-my-pi/pull/23549) by [@sharifhh](https://github.com/sharifhh)).
- Edit, Rewind and Fork now list a prompt started with `/skill:<name>`, which was silently missing from the branch picker. ([#23731](https://github.com/can1357/oh-my-pi/pull/23731) by [@mattmireles](https://github.com/mattmireles))
- Fixed local memory consolidation keeping the oldest raw memories and cutting mid-age entries in half when the corpus exceeds its prompt budget; it now keeps the newest whole entries and drops the oldest ([#23681](https://github.com/can1357/oh-my-pi/issues/23681)).
- `omp usage` and `omp usage --json` now fail with an error when the auth broker's usage fetch fails, instead of exiting 0 with every account listed as having no usage data ([#23725](https://github.com/can1357/oh-my-pi/pull/23725) by [@baekjosh](https://github.com/baekjosh)).
- `ast_grep` reports when a URL could not be fetched instead of saying no matches were found ([#23428](https://github.com/can1357/oh-my-pi/pull/23428) by [@will-bogusz](https://github.com/will-bogusz))

## [19.8.9] - 2026-12-22

### Added

- Enable `thinkingTitles` to see what Claude is working on in the thinking block and on the working line.
- Use Grok Voice 3.0 for Stencil Cloud `/live` calls by setting `live.model` to `xai/grok-voice-3.0`. Calls use the local microphone and speakers, not the remote viewer’s. Switch between GPT-Live and Grok Voice during a call by pressing `m` or clicking the model name in Tern. The call reconnects with the conversation so far and remembers your choice for the session.
- Use `generate_image` with just a Stencil login. It falls back to Grok Imagine Image 2.0 when no other image provider is available.
- Minimize mid-turn asides to one line with `Alt+S` (`app.btw.fold`) or Tern’s minimize button. Asides also minimize when you send another aside or the agent finishes its turn, but requests passed to the agent stay visible. In Tern, `Alt+S` minimizes the `/btw` note instead if it’s newer than the latest aside.
- Connect Neuralwatt models with `/login neuralwatt` or `NEURALWATT_API_KEY`. `/usage` and `omp usage` show free energy and its 14-day history, subscription energy, API credits, and this month’s metered cost ([#23831](https://github.com/can1357/oh-my-pi/pull/23831) by [@dany-on-demand](https://github.com/dany-on-demand)).

### Changed

- Claude Opus 5.6 and Sonnet 5.6 now discard turns that fail schema validation and retry them up to three times.

### Fixed

- `after_provider_response` now includes the signing credential ID so extensions can attribute rate-limit headers to the correct stored account ([#23841](https://github.com/can1357/oh-my-pi/issues/23841)).
- With Hide Thinking Blocks enabled, Tern now shows a live `Thinking…` indicator without revealing reasoning text or leaving an entry in chat history ([#23830](https://github.com/can1357/oh-my-pi/issues/23830)).
- Tern now shows a `/btw` question below the mid-turn aside that preceded it.
- GPT-6.3 Astra sessions no longer fail with `audio_too_large` after accumulating more than 64 MiB of decoded audio. Requests omit the oldest recordings as needed and include notes pointing to their sources so they can be retrieved ([#23115](https://github.com/can1357/oh-my-pi/pull/23115) by [@YupiG123](https://github.com/YupiG123), [#23848](https://github.com/can1357/oh-my-pi/pull/23848) by [@camjac251](https://github.com/camjac251)).
- `/usage` and `omp usage` now label overdrawn dollar balances as debt instead of showing a negative amount left.
- Spotlight no longer rewrites `read`, `bash`, or `eval` results consumed by programs through Eval or shell commands, so those programs receive the full output ([#23491](https://github.com/can1357/oh-my-pi/pull/23491) by [@eggpeat](https://github.com/eggpeat)).
- LSP `code_actions` now targets diagnostics on the requested line, so a quick fix no longer edits an earlier line with the same fix title ([#23576](https://github.com/can1357/oh-my-pi/pull/23576) by [@eggpeat](https://github.com/eggpeat)).
- Circular model fallback chains now end the turn with an error instead of switching models indefinitely ([#23537](https://github.com/can1357/oh-my-pi/pull/23537) by [@eggpeat](https://github.com/eggpeat)).
- The idle status-line clock now starts and stops with time-limited `/loop` mode ([#23775](https://github.com/can1357/oh-my-pi/pull/23775) by [@eggpeat](https://github.com/eggpeat)).
- Eval `agent()` handles remain usable across later cells after completed jobs leave the job list, preserving access to results and structured data through `wait()`, `handle.wait()`, `handle.status`, and `handle.cancel()` ([#23788](https://github.com/can1357/oh-my-pi/pull/23788) by [@eggpeat](https://github.com/eggpeat)).
- Completed background shell commands now save their full output to the advertised `local://` file, which remains readable after the job leaves the list ([#23781](https://github.com/can1357/oh-my-pi/pull/23781) by [@eggpeat](https://github.com/eggpeat)).
- Moving a session to another project or starting a new ephemeral session no longer carries the previous project’s memory into the system prompt ([#23779](https://github.com/can1357/oh-my-pi/pull/23779) by [@eggpeat](https://github.com/eggpeat)).
- `write` now reports when automatic formatting changes the saved file so follow-up edits can use the actual on-disk content ([#23776](https://github.com/can1357/oh-my-pi/pull/23776) by [@eggpeat](https://github.com/eggpeat)).
- `tab.observe({ viewportOnly: true })` now stops promptly when its deadline expires or the caller cancels it ([#23777](https://github.com/can1357/oh-my-pi/pull/23777) by [@eggpeat](https://github.com/eggpeat)).
- SQLite `?q=` and `?where=` reads now preserve literal `+` signs so arithmetic and date modifiers run as written ([#23774](https://github.com/can1357/oh-my-pi/pull/23774) by [@eggpeat](https://github.com/eggpeat)).
- Enabling an MCP server now respects disabled project MCP configuration: it neither loads project server definitions nor sends the project’s Exa key ([#23768](https://github.com/can1357/oh-my-pi/pull/23768) by [@eggpeat](https://github.com/eggpeat)).
- Configured Exa MCP servers now stay connected when native Exa is disabled or when `web_search` cannot use Exa because `providers.webKeyless` is off and no Exa key is configured ([#23768](https://github.com/can1357/oh-my-pi/pull/23768) by [@eggpeat](https://github.com/eggpeat)).
- Resuming an idle chat no longer incurs duplicate prompt-cache charges when an MCP server connects during the first request.

## [19.8.8] - 2026-12-21

### Fixed

- Models that cannot turn thinking off no longer offer Off as a thinking level; choosing it applies their lowest effort

## [19.8.7] - 2026-12-21

### Breaking Changes

- Collab guests no longer run their own turns. Scheduled prompts in the host transcript, `/btw`, and continue or retry actions now run on the host, keeping guest credentials away from the host’s model endpoint.
- `set_host_tools` now rejects tool names beginning with `mcp__`, which is reserved for MCP tools. Rename host tools that use this prefix ([#23058](https://github.com/can1357/oh-my-pi/issues/23058)).

### Added

- Custom providers serving SubQ models can enable redacted `rt1` reasoning traces with `encryptedReasoningTrace` in `models.yml` ([#23704](https://github.com/can1357/oh-my-pi/pull/23704) by [@RONNCC](https://github.com/RONNCC)).
- Tern supports model suffixes like `:high:fast` and lets you steer, stop, kill, or switch models for multiple running or queued agents at once.
- Disable `task.capEffortAtParent` to let subagents use their configured reasoning effort even when it exceeds their parent’s. The cap remains on by default ([#23614](https://github.com/can1357/oh-my-pi/pull/23614) by [@turgaybulut](https://github.com/turgaybulut)).
- Set `modelRoleStorage: session` to save `/models` role edits and preset switches with the current session. Resuming restores them without changing your config or new-session defaults ([#23675](https://github.com/can1357/oh-my-pi/pull/23675) by [@brymko](https://github.com/brymko)).
- Tern’s native view can handle extension links registered with `pi.registerLinkScheme`. Views that advertise `links` emit `link_activate` on click, just like the terminal ([#23683](https://github.com/can1357/oh-my-pi/pull/23683) by [@materemias](https://github.com/materemias)).
- Add Markdown files under `~/.omp/agent/model-instructions/` or `.omp/model-instructions/` to insert model-specific instructions into a named system prompt section. Frontmatter globs select which models receive them ([#23546](https://github.com/can1357/oh-my-pi/pull/23546) by [@wolfiesch](https://github.com/wolfiesch)).
- Connect to Sarvam Token Factory models with `/login sarvam` or `SARVAM_API_KEY` ([#22986](https://github.com/can1357/oh-my-pi/pull/22986) by [@vikashmaddi-sarvam](https://github.com/vikashmaddi-sarvam)).
- Desktop and Chrome relay cursors show the acting agent’s colors. Set `tools.agentCursorStyle` to choose a light or dark arrow ([#23503](https://github.com/can1357/oh-my-pi/pull/23503) by [@will-bogusz](https://github.com/will-bogusz)).
- RPC clients can display a live microphone meter using `dictation_levels` events, emitted up to 10 times per second while recording ([#23476](https://github.com/can1357/oh-my-pi/pull/23476) by [@pasquale95](https://github.com/pasquale95)).
- RPC clients receive `todo_updated` events for todo changes made outside the `todo` tool, including by subagents. ACP clients receive the same changes as plan updates ([#23533](https://github.com/can1357/oh-my-pi/pull/23533) by [@pasquale95](https://github.com/pasquale95)).
- RPC clients can run `/loop` in prompt or compact mode with count or duration limits and `--while` or `--until` conditions. Track progress with `get_state.loop` or `loop_updated`, pause with `abort`, or end the loop by switching sessions. Reset mode is not supported ([#23610](https://github.com/can1357/oh-my-pi/pull/23610) by [@pasquale95](https://github.com/pasquale95)).
- RPC clients can use `/goal <objective>` to create a goal and start its first turn, manage it with `set`, `show`, `pause`, `resume`, `drop`, and `budget`, or start an interview with `/guided-goal` ([#23618](https://github.com/can1357/oh-my-pi/pull/23618) by [@pasquale95](https://github.com/pasquale95)).
- Collab guests now see the same model fallback warning as the host when a retry switches models ([#22984](https://github.com/can1357/oh-my-pi/pull/22984) by [@mttzzz](https://github.com/mttzzz)).
- ACP clients now receive tool approval requests as permission cards attached to the relevant tool call ([#21473](https://github.com/can1357/oh-my-pi/pull/21473) by [@Phoenix-](https://github.com/Phoenix-)).

### Changed

- `/switch` and `/models` show each provider’s models as they arrive. Opening either command refreshes lists older than five minutes and retries failed providers in the background.
- Explicit agent addresses take precedence over the chat you’re viewing, and you can address the focused agent directly from the composer.
- Long sessions spend less time saving messages and checking compaction state. Status-line updates are also faster when the `tree` segment is disabled ([#22680](https://github.com/can1357/oh-my-pi/pull/22680) by [@itskaism](https://github.com/itskaism), [#23024](https://github.com/can1357/oh-my-pi/pull/23024) by [@itskaism](https://github.com/itskaism), [#22672](https://github.com/can1357/oh-my-pi/pull/22672) by [@itskaism](https://github.com/itskaism)).
- Concurrent omp sessions share stdio MCP server processes by default, including servers that require a startup handshake.
- Spotlight automatically reactivates within a minute of subscribing if it was disabled because of a missing or unpaid plan (HTTP 402).
- `read` uses your GitLab token or `glab` login for gitlab.com URLs, supporting private projects, READMEs, merge requests, and issues, including in nested groups. It can renew expired `glab` credentials, and slow or failed `glab` lookups no longer hold up reads ([#23281](https://github.com/can1357/oh-my-pi/pull/23281) by [@connect-kai](https://github.com/connect-kai)).
- Text-only terminals show a short `/copy` hint instead of raw inline SVG when SVG rendering is enabled ([#23146](https://github.com/can1357/oh-my-pi/pull/23146) by [@Yahiro025](https://github.com/Yahiro025)).

### Fixed

- Eval `commit` writes portable symlink targets on Windows, preserves symlinks checked out as plain files with `core.symlinks=false`, and keeps executable bits unchanged on text-only edits with `core.fileMode=false` ([#22893](https://github.com/can1357/oh-my-pi/issues/22893), [#22923](https://github.com/can1357/oh-my-pi/issues/22923)).
- When redrawing a snapcompact archive for another model, omp includes as many frames as that model’s request budget allows instead of stopping at 3 MB ([#23689](https://github.com/can1357/oh-my-pi/pull/23689) by [@materemias](https://github.com/materemias)).
- Fixed Bun 1.5 startup failures involving the legacy Pi compatibility module or extensions that import `@oh-my-pi/pi-natives` in npm installations ([#23748](https://github.com/can1357/oh-my-pi/pull/23748) by [@H4vC](https://github.com/H4vC)).
- Closed sessions now release their conversation messages from memory ([#23748](https://github.com/can1357/oh-my-pi/pull/23748) by [@H4vC](https://github.com/H4vC)).
- SDK model resolution no longer mutates caller-provided model lists ([#23748](https://github.com/can1357/oh-my-pi/pull/23748) by [@H4vC](https://github.com/H4vC)).
- Chrome relay’s `tab.waitForDownload()` now returns files from resumed downloads and downloads that finish while omp is detached or the tab worker is shutting down. Later waits no longer pick up downloads older than five minutes ([#23760](https://github.com/can1357/oh-my-pi/pull/23760) by [@H4vC](https://github.com/H4vC), [#23160](https://github.com/can1357/oh-my-pi/pull/23160) by [@nick-maderight](https://github.com/nick-maderight)).
- Session change tracking now includes files written by Node and Bun programs launched by omp.
- Fixed intermittent Chromium timeouts when rendering PDF pages as images ([#23805](https://github.com/can1357/oh-my-pi/pull/23805) by [@H4vC](https://github.com/H4vC)).
- Tern keeps the conversation visible while a hibernating chat wakes up.
- Redirected and piped output now appears live in bash cards and wait-card consoles, and remains available in the jobs sheet for completed background jobs.
- Chromium-based browser sessions display valid UTF-8 local HTML correctly even when the file does not declare an encoding.
- `omp --help` and shell completions now list `--session`, `--fork`, `--plugin-dir`, `--trusted-extension`, `--provider-session-id`, and `--prompt-cache-key` ([#23780](https://github.com/can1357/oh-my-pi/pull/23780) by [@eggpeat](https://github.com/eggpeat)).
- Replacing `time.sleep` in a Python eval cell no longer causes sustained 100% CPU usage ([#23707](https://github.com/can1357/oh-my-pi/pull/23707) by [@mavliev](https://github.com/mavliev)).
- `omp worktree clear` no longer deletes live PR checkouts created with Git’s `worktree.useRelativePaths` option ([#23505](https://github.com/can1357/oh-my-pi/pull/23505) by [@camjac251](https://github.com/camjac251)).
- Failed `@@:find` edits no longer suggest ready-to-apply replacements for unrelated text ([#23431](https://github.com/can1357/oh-my-pi/pull/23431) by [@will-bogusz](https://github.com/will-bogusz)).
- `lsp diagnostics *` uses the project’s TypeScript compiler or `tsc` on `PATH`. If neither is installed, it skips the check rather than downloading a package ([#23729](https://github.com/can1357/oh-my-pi/issues/23729)).
- XLSX, PPTX, and EPUB files now open correctly when their XML uses non-default namespace prefixes ([#23567](https://github.com/can1357/oh-my-pi/issues/23567)).
- Restarting, quitting, or receiving SIGTERM no longer hangs at high CPU usage while a subagent has a tool call running ([#23596](https://github.com/can1357/oh-my-pi/issues/23596)).
- `read` displays shell scripts and configuration files served over HTTP as text rather than treating them as binary ([#23109](https://github.com/can1357/oh-my-pi/issues/23109)).
- `/session info` no longer displays `Title: undefined` for unnamed sessions in RPC, ACP, or focused subagent views ([#22975](https://github.com/can1357/oh-my-pi/issues/22975)).
- Extensions running in compiled binaries can import `@oh-my-pi/pi-coding-agent/goals/guided-interview` and other `goals` modules ([#22268](https://github.com/can1357/oh-my-pi/issues/22268)).
- Tern immediately hides agent cards when the Agents tray or Pinned Agents is turned off, while keeping agent mentions and actions available. Pinned previews and model badges follow session settings, and completed tangent jobs clear their running notes even with the tray off ([#23627](https://github.com/can1357/oh-my-pi/pull/23627) by [@Xytronix](https://github.com/Xytronix)).
- RPC hosts started with `--no-ui` no longer list the unavailable `/plan` command.
- `/goal budget` rejects suffixes such as `12k` instead of silently setting a budget of 12 tokens.
- `omp update` updates mise-managed installs through mise using the configured tool name, including aliases like `oh-my-pi`, instead of overwriting the binary ([#23624](https://github.com/can1357/oh-my-pi/pull/23624) by [@a-glapinski](https://github.com/a-glapinski)).
- Initial analysis in Ghidra, IDA, and Binary Ninja stops when the originating subagent or session ends, or when omp exits.
- Opening or closing a session no longer fails if the shared session daemon restarts or upgrades mid-request. Active sessions can continue writing ([#23736](https://github.com/can1357/oh-my-pi/issues/23736)).
- LSP references, rename previews, and other read-only queries recover from transient `content modified` errors when another file changes mid-query ([#23572](https://github.com/can1357/oh-my-pi/issues/23572)).
- `grep` skips and reports missing entries in semicolon-separated path lists instead of searching unintended paths ([#23568](https://github.com/can1357/oh-my-pi/issues/23568)).
- Subagent turns aborted by the provider without an error are reported as aborted with no reported cause, not as cancelled by the caller ([#23574](https://github.com/can1357/oh-my-pi/issues/23574)).
- `@` completion no longer lists a running session twice.
- Tab completion in `/prewalk restart` no longer replaces model roles such as `@plan` or `@default` with file paths ([#22960](https://github.com/can1357/oh-my-pi/issues/22960)).
- `--restore`, anonymized dumps, and `history://` no longer report `changes.jsonl` as a subagent ([#22953](https://github.com/can1357/oh-my-pi/issues/22953)).
- Local memory no longer extracts resumed sessions that are still active in another project and uses the latest session write to track extraction freshness ([#22997](https://github.com/can1357/oh-my-pi/issues/22997)).
- Clearing search in the Extension Control Center restores the full list for the active tab after toggling an extension or switching tabs ([#23625](https://github.com/can1357/oh-my-pi/issues/23625), [#23632](https://github.com/can1357/oh-my-pi/pull/23632) by [@woustachemaxd](https://github.com/woustachemaxd)).
- Tern’s Files pane correctly follows working directories on Windows network shares ([#23619](https://github.com/can1357/oh-my-pi/issues/23619)).
- `glob` works in `/btw` side turns without rejecting the intent argument ([#23542](https://github.com/can1357/oh-my-pi/issues/23542)).
- ACP clients now receive advisor notes and other custom messages live as `user_message_chunk` updates, and prompt responses wait for pending updates to arrive, with a bounded wait on cancellation ([#23515](https://github.com/can1357/oh-my-pi/issues/23515), [#21525](https://github.com/can1357/oh-my-pi/pull/21525) by [@Phoenix-](https://github.com/Phoenix-)).
- `/reload` picks up system prompt files (including CLI-specified files), skills, task agents, custom commands, plugins, and TUI MCP servers. It also reloads skills and custom commands in print mode.
- A malformed auto-discovered `SYSTEM_TEMPLATE.md` now warns and falls back to the bundled prompt. Startup reports an error if it cannot inspect a path passed to `--system-prompt` or `--append-system-prompt`, instead of treating the path as prompt text.
- User-level `~/.agents/` files and `~/.claude/skills` keep their user scope when `$HOME` is accessed through a symlink, so context-file settings and deduplication work correctly ([#23128](https://github.com/can1357/oh-my-pi/issues/23128)).
- If Anthropic server compaction loses its connection, omp moves on to the next configured compaction method instead of repeatedly retrying remote compaction ([#23377](https://github.com/can1357/oh-my-pi/issues/23377)).
- Free OpenCode Go models remain eligible in `retry.fallbackChains` during a long Go usage limit; only paid models are skipped ([#23359](https://github.com/can1357/oh-my-pi/issues/23359)).
- Edit headers copied from files, pages, or messages are treated as literal text rather than executed as edit operations.
- Browser and computer helpers treat page-supplied values as data rather than executable code.
- Opening URLs on Windows now safely handles typographic quotes when invoking PowerShell.
- MCP OAuth login now accepts only HTTP and HTTPS authorization URLs.
- `ask` dialogs wrap long preformatted lines instead of truncating them ([#23339](https://github.com/can1357/oh-my-pi/issues/23339)).
- The todo tool accepts JSON-encoded operations in its `op` argument ([#23332](https://github.com/can1357/oh-my-pi/pull/23332) by [@Jayvinz](https://github.com/Jayvinz)).
- `provider/*` globs match all models from that provider, including model IDs containing slashes ([#23334](https://github.com/can1357/oh-my-pi/pull/23334) by [@justdoGIT](https://github.com/justdoGIT)).
- Model discovery, including `/models`, endpoint probes, and local runtime metadata, now honors `PI_PROXY_<PROVIDER>` just like inference. The shared models.dev catalog still connects directly ([#23150](https://github.com/can1357/oh-my-pi/pull/23150) by [@Xytronix](https://github.com/Xytronix)).
- Vim Normal mode completion navigation works after reopening the menu with Tab ([#23141](https://github.com/can1357/oh-my-pi/pull/23141) by [@Yahiro025](https://github.com/Yahiro025)).
- Numbers in image, paste, and audio chip labels no longer trigger PR or issue suggestions ([#23155](https://github.com/can1357/oh-my-pi/issues/23155)).
- MCP calls preserve empty optional strings when the server schema explicitly accepts them; invalid placeholders are ignored rather than causing the call to fail ([#23198](https://github.com/can1357/oh-my-pi/pull/23198) by [@koeria](https://github.com/koeria)).
- Repeated empty `wait` calls now trigger the loop guard so agents do not wait indefinitely ([#23194](https://github.com/can1357/oh-my-pi/pull/23194) by [@daemonsysph](https://github.com/daemonsysph)).
- Fixed rejected Responses API cache refreshes and excess output during adaptive Claude replays ([#23347](https://github.com/can1357/oh-my-pi/pull/23347) by [@ryanskidmore](https://github.com/ryanskidmore)).
- Inline output from `bash` and `eval` now honors `tools.artifactSpillThreshold`, `tools.artifactTailBytes`, and `tools.artifactTailLines` ([#23172](https://github.com/can1357/oh-my-pi/issues/23172)).
- Switching to or resuming a session works when the same working directory is spelled differently through a symlink, including on repeated ACP `session/load` and `session/resume` calls ([#23311](https://github.com/can1357/oh-my-pi/issues/23311), [#23316](https://github.com/can1357/oh-my-pi/pull/23316) by [@koeria](https://github.com/koeria)).
- Simultaneous first starts of the auth broker or gateway now share one bearer token, preventing clients from being rejected with HTTP 401 ([#23062](https://github.com/can1357/oh-my-pi/pull/23062) by [@pasquale95](https://github.com/pasquale95)).
- The draft cursor stays visible and follows edits while tool approval is pending ([#22064](https://github.com/can1357/oh-my-pi/issues/22064), [#22115](https://github.com/can1357/oh-my-pi/pull/22115) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Tool commands invoked from `bash` after `cd` no longer misinterpret path-like arguments, such as MCP’s `areaPath` or numeric options like `max_per_file`. MCP servers keep their own working directory; use absolute paths to reference files in the shell’s directory ([#22656](https://github.com/can1357/oh-my-pi/issues/22656), [#22738](https://github.com/can1357/oh-my-pi/pull/22738) by [@jefgen](https://github.com/jefgen)).
- `edit` consistently rejects remote URLs as add-file targets, and patch previews list actual file changes without mistaking context lines for headers ([#22852](https://github.com/can1357/oh-my-pi/pull/22852) by [@pasquale95](https://github.com/pasquale95)).
- Dialogs such as `/mcp add` and the Agent Hub transcript viewer remain responsive when an embedded list or field redraws ([#22844](https://github.com/can1357/oh-my-pi/pull/22844) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Repeating a prompt now repairs a damaged history index that could prevent the prompt from being saved ([#22818](https://github.com/can1357/oh-my-pi/pull/22818) by [@metaphoric-dev](https://github.com/metaphoric-dev)).
- `learn` ignores blank optional `skill` values on lesson-only calls instead of failing or requesting write approval ([#22888](https://github.com/can1357/oh-my-pi/issues/22888)).
- Replies to `/skill:<name>` now stream below the skill card ([#22861](https://github.com/can1357/oh-my-pi/issues/22861)).

## [19.8.6] - 2026-12-20

### Fixed

- Images dropped to fit a provider's image count or size limit stay dropped for the rest of the session while that model's prompt cache stays warm, so pruning a result or removing an attachment no longer brings an old image back and rewrites the whole cached prompt.
- Snapcompact no longer switches an already-sent tool result between frames and text when an earlier image is pruned or a new one arrives, so the provider prompt cache stays warm until the session rewrites its prefix anyway

## [19.8.5] - 2026-12-20

### Added

- With `task.promptCacheFanout` on (off by default), subagents started together on OpenAI GPT-5.6+ write their shared system prompt to the prompt cache once and read it from there, instead of each paying to write it.
- `/live` calls now end after 10 minutes without speech or agent work, so a forgotten or muted call stops billing by the minute. Set `live.idleStopMinutes` to change the wait, or `0` to keep calls open ([#23409](https://github.com/can1357/oh-my-pi/pull/23409) by [@camjac251](https://github.com/camjac251)).
- `/live` calls end after 10 minutes without speech or agent work, so a forgotten or muted call stops billing by the minute; set `live.idleStopMinutes` to change the wait or `0` to keep calls open ([#23409](https://github.com/can1357/oh-my-pi/pull/23409) by [@camjac251](https://github.com/camjac251))
- `OMP_OTEL_JUDGMENT_ATTRIBUTES=1` makes exported traces readable by Judgment Labs: model calls carry cached and non-cached input separately plus omp's cost when it knows one, and every span carries the root session and user, so a run with subagents stays one Judgment session ([#23053](https://github.com/can1357/oh-my-pi/pull/23053) by [@arg3t](https://github.com/arg3t))
- `OMP_OTEL_USER_ID` stamps exported spans with who they belong to (`user.id`), so several people can share one tracing project ([#23053](https://github.com/can1357/oh-my-pi/pull/23053) by [@arg3t](https://github.com/arg3t))
- `modelOverrides` keys accept `*` wildcards (e.g. `codex/gpt-6*`), so one entry can cover a family of models; matching entries layer in file order under the model's exact key, merging nested settings field by field

### Changed

- The line that explains a stalled reply's request (waiting for a response, retrying, no data) now waits a minute instead of twenty seconds before it shows. Set `display.requestStatusDelaySeconds` to change the wait.
- The subagent tray and the Tape now list running and queued agents newest first. Rows still never move as agents work.
- Subagents never think harder than the agent that spawned them. The parent's current thinking level (its resolved level under `auto`) caps the child's `auto` turns, agent-definition and `:level` selections, `effort` hints and later effort changes, including after a revive. A parent thinking `off` spawns subagents with thinking off. A subagent model whose lowest effort is above the parent's runs at that lowest effort. A model you tag with a level (`^model:level`) keeps that level.

### Fixed

- Passing a URL from `browser.targets()` back as `target` now adopts that tab, not an earlier-listed tab whose longer URL contains it (e.g. `/docs/1` picked `/docs/10`) ([#23563](https://github.com/can1357/oh-my-pi/issues/23563)).
- Bash and other streamed tool output no longer reorders text when a multi-byte character lands on the edge of the retained head window ([#23559](https://github.com/can1357/oh-my-pi/issues/23559))
- `read` on a SQLite database now shows INTEGER values beyond 2^53 (e.g. 64-bit IDs) exactly instead of rounding adjacent IDs to the same number ([#23556](https://github.com/can1357/oh-my-pi/issues/23556))
- `lsp rename` no longer writes the new name onto stale lines of a file the language server had not opened when that file was edited outside OMP just before the rename ([#23553](https://github.com/can1357/oh-my-pi/issues/23553))
- `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT` (and its `OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT` fallback) now truncates exported span attribute values; it was ignored before, so captured prompts and tool results could exceed a backend's span size limit ([#23053](https://github.com/can1357/oh-my-pi/pull/23053) by [@arg3t](https://github.com/arg3t))
- After you switch to a model with a different tokenizer (e.g. GPT to Claude), the context meter now shows the history as the new model counts it, instead of the previous model's count until the next reply. A switch that pushes the session past its compaction point no longer looks half-full right before compacting.
- Spotlight compaction now drops old thinking blocks before it compacts or elides any file reads. Before, it could keep reasoning that Spotlight ranked as relevant while dropping the files that reasoning led to.
- Importing `@oh-my-pi/pi-coding-agent` no longer overwrites `Buffer.prototype.toBase64` or fails the type-check with TS2345 in `session-move-notice.ts`, so programs that embed it build with Bun 1.5's `bun compile` ([#23507](https://github.com/can1357/oh-my-pi/issues/23507), [#23512](https://github.com/can1357/oh-my-pi/issues/23512)).
- `omp browser-relay chill` now always restarts the browser. A browser that does not quit within 15s is force-quit and its tabs are restored, instead of the command failing with "did not quit within 20s".
- In Tern, links in the `ask` card's option labels and descriptions are now clickable, both bare `http(s)://` and `tern://` URLs and Markdown links.
- In Tern, an SVG image in an `ask` form the model is still writing now draws on shape by shape as it grows, instead of blanking and redrawing from scratch on every update.
- In Tern, commenting on a plan under review no longer resets its scroll position when the Contents sidebar hides to make room for comments.
- `/restart`, and Tern restoring a session, no longer rerun the last turn with "Previous OMP process exited before completing the turn." when your last action was a `!` or `$` command such as `!omp update`.
- `-p --wait-async` no longer ends the run and cancels a backgrounded eval cell that is waiting with `wait()` on a subagent it started. A `wait` called from inside an eval cell or bash command no longer waits on that cell or command itself.
- Turns on Codex models such as GPT-6.3 Astra no longer fail with `undefined is not an object (evaluating 'r.thinking')` when the provider retries a request after an empty reasoning block while secret redaction is active ([#22707](https://github.com/can1357/oh-my-pi/issues/22707)).
- Auto-retry now retries the same model once when a gateway reports `upstream_stream_truncated` after the model streamed reasoning, instead of switching to the fallback chain on the first attempt ([#23487](https://github.com/can1357/oh-my-pi/issues/23487)).
- `/guided-goal`, `/goal`, a resumed goal and RPC goal mode now make the `goal` tool callable right away, even mid-conversation on a model whose prompt cache is warm. Before, the interview could not finish with `goal create` until the next context refresh ([#23504](https://github.com/can1357/oh-my-pi/issues/23504)).
- Cancelling a tool call while a shared language server is still starting no longer breaks that server for the rest of the session. Before, every later LSP call failed with the original "The operation was aborted." and `rename_file` moved files without rewriting their imports ([#23558](https://github.com/can1357/oh-my-pi/issues/23558)).

## [19.8.4] - 2026-12-19

### Changed

- Pastes over the new `paste.autoFileThreshold` setting (2000 lines by default; 0 disables) now save straight to a `local://` file instead of opening the large-paste menu.

### Fixed

- `edit` no longer adds stray blank lines when blank rows end a replacement, such as a blank row left before the next `@@:open` or `@@:find` header.
- In Tern, images the agent read no longer turn blurry when zoomed in the lightbox: the read gallery, its hover preview and the lightbox now show the file itself, an SVG as a drawing, instead of the model's downscaled copy.
- `bash` and `eval` no longer fail with `undefined is not an object (evaluating 'to.file')` when a call deletes more files of identical content than it recreates, e.g. a `mv` loop that also drops duplicates.
- Spotlight no longer cuts tool results in sessions without the `read` tool (such as an RPC host's own tools under `--no-tools`), where the agent could not read the hidden lines back
- Fixed a handoff model that never stops streaming holding automatic compaction indefinitely: handoff output is now capped like a summary, and the new `compaction.handoffTimeoutSeconds` setting (off by default) fails a handoff that runs too long so automatic compaction moves on to the next method and `/handoff` reports the timeout ([#18031](https://github.com/can1357/oh-my-pi/issues/18031))
- Fixed the tool-call loop guard never stopping a model that keeps calling nonexistent tools (`wri`, `ed`, `ba`) with varying names or arguments; it now redirects after `model.toolCallLoopGuard.threshold` such turns in a row, while a single typo followed by a valid call is unaffected ([#10876](https://github.com/can1357/oh-my-pi/issues/10876))
- Fixed eval `sh()` running commands the bash interceptor (`bashInterceptor.patterns`) redirects to dedicated tools; it now fails with the same guidance as the bash tool ([#20033](https://github.com/can1357/oh-my-pi/issues/20033))
- User prompts emit OSC 133 marks only on first entering terminal history, keeping repaints from piling up markers in the VS Code terminal ([#20793](https://github.com/can1357/oh-my-pi/issues/20793)).
- Terminals that list OSC 133 commands (such as tuios' scrollback browser) now find each user prompt as a command instead of an empty entry ([#20123](https://github.com/can1357/oh-my-pi/issues/20123)).
- `hideThinkingBlock: true` now hides thinking blocks from the moment the TUI starts, instead of showing them until the first streamed reasoning arrives ([#17369](https://github.com/can1357/oh-my-pi/issues/17369))
- Alt+L (reset terminal display), Ctrl+T, Ctrl+R, Ctrl+G and Ctrl+Shift+O work again while an ask form or ask dialog holds focus ([#20771](https://github.com/can1357/oh-my-pi/issues/20771))
- A local page embedded with a `#fragment` or `?query` (`<iframe src="demo/index.html#B">`) now opens at that fragment instead of failing with "No such file or directory"
- Browser helper calls (`tab.goto`, `tab.click`, `tab.evaluate`, etc.) and tab reuse on Tern, WebKit, and cmux tabs no longer queue behind another tab's long-running `tab.run()`, and queued `tab.run()` timeouts now name the tab and agent holding the queue
- Fixed `tab.waitFor(1500)`, `tab.waitFor(() => …)` and other non-string selectors on Tern and WebKit tabs failing with `Unsupported selector engine undefined` or `null is not an object (evaluating 'sel.engine')`; they now fail like on Chromium, naming the sleep or `page.waitForFunction` to use instead
- Fixed a Chromium action on a selector the page cannot parse (`'input[name=q], label/Query'`) waiting out the whole action timeout; it now fails at once, and says that a `label/`-style prefix cannot join a CSS list
- `tab.wait()`, `tab.waitForTimeout()`, `tab.waitForLoadState()`, `tab.waitForURL()`, `tab.navigate()`, `tab.$()`, `tab.$$()`, `tab.on()` and `tab.setExtraHTTPHeaders()` in eval JavaScript now say what to call instead of failing with `is not a function`
- `page.setExtraHTTPHeaders()` in `tab.run` on Tern and WebKit tabs now says to use `tab.emulate({ credentials })` for basic auth or omp's own browser for other headers, instead of failing with `is not a function`
- An eval JavaScript cell that uses `document`, `window`, `location` or another page-only global now says to run that code in the page with `tab.evaluate(...)`
- A timed-out direct helper call on Tern, WebKit and cmux tabs now names the helper that stalled and how to raise the time limit
- `tab.storage()` without a storage kind and `tab.setCookies([])` now say what they expected instead of "Storage kind must be local or session" and "malformed cookie input"
- A relay tab Chrome refuses because another debugger already holds every new tab now says what holds it and how to get past it
- The resume picker's **All projects** scope shows each session's folder in rows and the preview, and search matches folder paths there ([#20746](https://github.com/can1357/oh-my-pi/issues/20746))
- Reading `history://current/full` on Claude no longer returns the model's own earlier reasoning as text, which Anthropic refuses as `reasoning_extraction` ([#19740](https://github.com/can1357/oh-my-pi/issues/19740))
- The completion popup keeps the selected entry visible when descriptions wrap and hides its scrollbar when all entries fit ([#20731](https://github.com/can1357/oh-my-pi/issues/20731))
- Turning an extension off in `/extensions` hides its editor widgets; turning it back on restores them ([#20725](https://github.com/can1357/oh-my-pi/issues/20725)).
- On Windows, closing the terminal that first started the shared omp daemon no longer kills the daemon and the services of other sessions, as long as the terminal's job object allows breakaway ([#20722](https://github.com/can1357/oh-my-pi/issues/20722))
- Fixed async compaction paying for a second summary during ordinary growth through a wide pre-threshold band ([#20739](https://github.com/can1357/oh-my-pi/issues/20739)).
- `edit` on `ssh://` files no longer contacts the host before the call is approved, and refuses to overwrite a file that changed on the host after the edit fetched it. Writable RPC host URIs get the same check as a read just before the write, so a change landing between that read and the write is not caught ([#16631](https://github.com/can1357/oh-my-pi/pull/16631) by [@lHyperionl](https://github.com/lHyperionl))
- `edit` refuses `ssh://` symbolic links instead of replacing them with a regular file, and refuses creating, deleting or moving `ssh://` files before its preview ([#16631](https://github.com/can1357/oh-my-pi/pull/16631) by [@lHyperionl](https://github.com/lHyperionl))
- `read` and `edit` give `ssh://host/~/x` and its absolute spelling one tag, and `read` shows `ssh://` notebooks as cells like local ones ([#16631](https://github.com/can1357/oh-my-pi/pull/16631) by [@lHyperionl](https://github.com/lHyperionl))
- A todo update no longer hides the rest of a long turn: tool output after it stays in terminal scrollback instead of vanishing behind a one-row todo line and a clipped empty card frame ([#20705](https://github.com/can1357/oh-my-pi/pull/20705) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `/tree` opens on long sessions instead of failing with "Maximum call stack size exceeded" ([#20702](https://github.com/can1357/oh-my-pi/pull/20702) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `/copy` and `/rewind` open quickly on long sessions with few prompts: they draw the turns within the last 600 entries instead of reaching back to the prompt before them, often the whole session; `a` or a rewind filter query loads the rest ([#20703](https://github.com/can1357/oh-my-pi/pull/20703) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- The rewind, copy and tree pickers show "Loading the session history…" in the composer's hint while a long session's history draws, instead of seeming to ignore `/rewind`, `/copy`, `/tree` or Esc Esc until they appear ([#20704](https://github.com/can1357/oh-my-pi/pull/20704) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Pasting text that ends in an `@name` no longer opens the file completion list, so the next Enter sends the message instead of replacing the name with a file ([#20681](https://github.com/can1357/oh-my-pi/issues/20681))
- Rebuilding a long transcript in place (compaction, `/shake`, a display setting change) no longer stalls Tern: the block list is recomputed once for the rebuild instead of once per replayed block ([#20675](https://github.com/can1357/oh-my-pi/pull/20675) by [@H4vC](https://github.com/H4vC))
- `lsp` tool calls with `new_name: null` or `line: null` no longer crash the TUI while rendering ([#20663](https://github.com/can1357/oh-my-pi/issues/20663)).
- IRC message cards draw the quoted message's rail and the recipient branches as one continuous line instead of a rail two cells right of the branches, and cancelled-job branches on `proc://` cards sit two cells in to match ([#20715](https://github.com/can1357/oh-my-pi/pull/20715) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Rebuilding the transcript now removes replaced blocks in one update instead of updating the view for each block ([#20658](https://github.com/can1357/oh-my-pi/pull/20658) by [@H4vC](https://github.com/H4vC))
- Output after a running background task remains accessible in terminal scrollback when omp rebuilds the transcript. ([#20656](https://github.com/can1357/oh-my-pi/pull/20656) by [@loishi](https://github.com/loishi))
- `/plugins` (and `/plugins list`) shows installed plugins in an "Installed Plugins" report with one plugin per line, like `/mcp list`, instead of a status line that ran them together ([#20653](https://github.com/can1357/oh-my-pi/issues/20653)).
- The ask form's `<textarea>` wraps long lines in the terminal and keeps the caret row in view instead of cutting each line to one row with `…` ([#20651](https://github.com/can1357/oh-my-pi/issues/20651)).
- Single-file reads and read preview titles now highlight the path like grouped reads (dim directory, colored file name, muted line range) instead of painting it flat in the accent color ([#20615](https://github.com/can1357/oh-my-pi/pull/20615) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Large pictures in assistant replies (`<img>` embeds, page stills, SVG fences) now fit within 80% of the terminal's height instead of drawing at full size past the screen ([#20620](https://github.com/can1357/oh-my-pi/pull/20620) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `todo.eager: preferred` or `always` no longer logs an `Eager todo enforcement skipped` warning for every subagent (or other session) running without the `todo` tool ([#20649](https://github.com/can1357/oh-my-pi/issues/20649)).
- Advisor transcripts opened from the Agent Hub respond to `Esc`, the scroll keys and the hub key again instead of ignoring every key ([#20628](https://github.com/can1357/oh-my-pi/issues/20628)).
- Blob-broker tunnels no longer flash console windows on Windows, including when a tunnel fails to start and is retried ([#20599](https://github.com/can1357/oh-my-pi/issues/20599)).
- `/restart` keeps the session open if its working directory was deleted and suggests using `/move` before retrying ([#20594](https://github.com/can1357/oh-my-pi/issues/20594)).
- `http` MCP servers that answer `server/discover` with a plain HTTP 415 (rmcp 0.2, e.g. `elastic/mcp-server-elasticsearch`) now connect through the `initialize` handshake instead of failing ([#20588](https://github.com/can1357/oh-my-pi/issues/20588)).
- `/usage` shows OpenCode Go quota windows again instead of `API key — usage unavailable` after the model catalog refreshes ([#20581](https://github.com/can1357/oh-my-pi/issues/20581)).
- Terminal images at the edges of assistant replies no longer disappear or draw above their allotted rows ([#20569](https://github.com/can1357/oh-my-pi/issues/20569)).
- While the agent waits on background jobs or subagents after answering, the working row keeps naming what it waits for instead of reverting to `Working…` or disappearing after an error, a refused prompt, `/fork`, `/wt`, `/compact`, or a `/tree` branch summary ([#20603](https://github.com/can1357/oh-my-pi/pull/20603) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- After `/fork` or `/wt` while the agent waits on background jobs or subagents, the status line keeps showing it as working instead of idle ([#20610](https://github.com/can1357/oh-my-pi/pull/20610) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Stopping a service also ends descendants that started their own session and ignored SIGTERM, such as a Playwright `webServer`; they used to keep running with no parent after the service stopped ([#20597](https://github.com/can1357/oh-my-pi/pull/20597) by [@daandden](https://github.com/daandden))
- The `/debug` menu takes keys again outside Tern; it no longer opens with every key ignored, leaving omp to be killed ([#20576](https://github.com/can1357/oh-my-pi/pull/20576) by [@FYWinds](https://github.com/FYWinds))
- Bash tab completion preserves spaces in file and directory names ([#20604](https://github.com/can1357/oh-my-pi/pull/20604) by [@yyydddkkk](https://github.com/yyydddkkk)).
- `bash.patterns` rules with several `*` wildcards no longer freeze the session and its subagents for minutes when checked against long commands ([#20591](https://github.com/can1357/oh-my-pi/issues/20591)).
- `/prewalk`, `/prewalk restart`, and `/switch` now accept `^provider/id[:level]` model references inserted by `^` completion ([#20564](https://github.com/can1357/oh-my-pi/issues/20564)).
- Resuming or rewinding a session with an aborted task result no longer throws while the transcript renders; the card shows the cancellation text ([#20533](https://github.com/can1357/oh-my-pi/pull/20533) by [@g0spel](https://github.com/g0spel))
- Save in Plan Review now accepts a custom path and shows where the plan was saved without requiring you to dismiss the review ([#20539](https://github.com/can1357/oh-my-pi/issues/20539)).
- The focused diff in Tern's native `/git` preview now scrolls with the arrow keys, Page Up/Page Down, and Home/End ([#20537](https://github.com/can1357/oh-my-pi/issues/20537)).
- The Bash interceptor no longer redirects read-only Perl commands mentioning `-i` to `edit`, and now recognizes clustered in-place switches such as `perl -lpi` ([#20558](https://github.com/can1357/oh-my-pi/issues/20558)).
- `omp --help` no longer lists the unsupported `ANTHROPIC_SEARCH_BASE_URL` override ([#20562](https://github.com/can1357/oh-my-pi/pull/20562) by [@eggpeat](https://github.com/eggpeat))
- In a compiled omp with no `bun` on PATH, `bun` in a JS eval cell now reports that bun is not installed instead of starting a headless omp ([#19241](https://github.com/can1357/oh-my-pi/pull/19241) by [@mccraigmccraig](https://github.com/mccraigmccraig))
- In Tern, the agent tray no longer keeps showing the previous session's agents after `/resume` switches to another session.
- In Tern, finishing an annotation of a pasted image now updates its attachment, and the prompt sends the annotated image instead of the original.
- The Gemini planning-header loop guard interrupts at most once until the model calls a tool, so long reasoning on hard or tool-free tasks finishes instead of being interrupted and restarted repeatedly.
- The `/agents` hub accepts keys again after opening a model pattern input, the model picker, or the New agent form; the terminal no longer stops responding ([#20552](https://github.com/can1357/oh-my-pi/issues/20552))
- The external editor (Ctrl+G) opened from an extension `ctx.ui.editor` dialog, the ask prompt, or the advisor instructions editor no longer has omp drawing over it and taking its keys ([#20546](https://github.com/can1357/oh-my-pi/pull/20546) by [@rierek](https://github.com/rierek))
- Fixed WebP tool results showing a text placeholder instead of the image, and enabled WebP and GIF image embeds in the terminal ([#20521](https://github.com/can1357/oh-my-pi/pull/20521) by [@shgew](https://github.com/shgew))
- Extension transcript presenters' compact tool-call and read rows draw their `TspSpan` theme styles again, and consecutive compact tool, read, `!`/`$` run and message blocks pack without blank rows between them ([#20512](https://github.com/can1357/oh-my-pi/issues/20512)).
- Restored `tui.imeSafeCursor`, which moves the prompt's bottom border to its own row so macOS IME preedit cannot displace it ([#20503](https://github.com/can1357/oh-my-pi/pull/20503) by [@SenCha930511](https://github.com/SenCha930511))
- Re-enabling advisors reloads `WATCHDOG.yml` and its imported rules from disk ([#20541](https://github.com/can1357/oh-my-pi/issues/20541)).
- Renaming a session from `/resume` accepts keyboard input again and returns focus to the picker after saving or cancelling ([#20548](https://github.com/can1357/oh-my-pi/issues/20548)).
- Custom composer shapes can add blank rows above the input and keep the caret on the text row ([#20532](https://github.com/can1357/oh-my-pi/issues/20532)).
- Fixed ACP and RPC `/mcp` commands to respect project-server precedence, enable/disable overrides, and the session working directory. ([#20499](https://github.com/can1357/oh-my-pi/pull/20499) by [@eggpeat](https://github.com/eggpeat))
- Fixed `bash.patterns` approval false positives on benign flags (`go test -race`, `rg -e`, `jq -c`, quoted commit messages with `-e`/`-c`, ANSI-C `$'...'` strings) by parsing commands with omp's native Bash/Zsh parser and a command-aware argument guard ([#20686](https://github.com/can1357/oh-my-pi/pull/20686) by [@asuffield](https://github.com/asuffield))
- Declining a provider's consent screen during `/login` or `omp login` now reports the sign-in as canceled, in the terminal and on the browser page, instead of as a failed login
- Fixed headless browser automation on Windows sometimes showing a blank white Chrome window by launching its hidden native window off-screen ([#5397](https://github.com/can1357/oh-my-pi/issues/5397), [#5524](https://github.com/can1357/oh-my-pi/pull/5524) by [@dragonbaba](https://github.com/dragonbaba))
- Fixed agents writing implementation details and session notes into README and other docs after every fix: the system prompt now asks for docs/changelog updates only when documented or user-visible behavior changes, in user terms and following the repository's own conventions ([#16155](https://github.com/can1357/oh-my-pi/issues/16155))
- `/reload-plugins` now reports only what it reloaded (skills, slash commands, task agents and MCP servers in the TUI; skills and slash commands over ACP/RPC) and says extension hooks and tools need an omp restart, instead of claiming it reloaded them ([#7260](https://github.com/can1357/oh-my-pi/issues/7260))
- Dictation now warns once when the speech model cannot load on the GPU (e.g. out of VRAM) and falls back to CPU, naming the fallback device and the reason ([#11040](https://github.com/can1357/oh-my-pi/issues/11040))
- Fixed `wait` guidance sending agents to ask the user to check back later on an outside condition (a CI run, a deploy): the tool description and the back-to-back wait reminder now name one async `bash` watcher that exits once the condition holds, then ending the turn or calling `wait`, and limit the `sleep` job rule to sleeping just to keep calling `wait` ([#18900](https://github.com/can1357/oh-my-pi/issues/18900))
- RPC mode now writes a `notice` frame with `source: "session-model-restore"` before exiting when a startup `--continue`/`--resume` cannot restore the saved model, so hosts can tell the fail-closed exit from a crash and rebind via `open_session`/`switch_session` with an explicit model ([#17611](https://github.com/can1357/oh-my-pi/issues/17611))

### Removed

- Removed omp Wrapped: the `/wrapped` command, `omp wrapped`, and the once-a-year startup offer to replay your year.

## [19.8.3] - 2026-12-19

### Breaking Changes

- `RpcClient.handoff` now takes an options object (`{ customInstructions?, local? }`). The Python SDK’s `handoff` now accepts keyword arguments only ([#23369](https://github.com/can1357/oh-my-pi/pull/23369) by [@pasquale95](https://github.com/pasquale95)).

### Added

- Editor extensions and other hosts can render native-style tool cards with the standalone `<omp-tool-view>` component shipped in `dist/tool-views.js` ([#23346](https://github.com/can1357/oh-my-pi/pull/23346) by [@pasquale95](https://github.com/pasquale95)).
- RPC clients can pass `local: true` to `handoff` to save a brief without calling a model or changing the session. The response returns its path as `savedPath` ([#23369](https://github.com/can1357/oh-my-pi/pull/23369) by [@pasquale95](https://github.com/pasquale95)).
- Use `/login subq` to sign in with a SubQ API key ([#21959](https://github.com/can1357/oh-my-pi/pull/21959) by [@pbondoer](https://github.com/pbondoer), [#22535](https://github.com/can1357/oh-my-pi/pull/22535) by [@abilliontokens](https://github.com/abilliontokens)).
- Agent Hub’s `/` filter now searches agent task summaries ([#23147](https://github.com/can1357/oh-my-pi/pull/23147) by [@Yahiro025](https://github.com/Yahiro025)).
- RPC `get_state` now exposes advisor settings and status (`advisorEnabled`, `advisors`), dictation availability (`dictationAvailable`), extended context (`extendedContextEnabled`), and whether computer use is loaded (`computerActive`). Advisor entries include a model when the advisor has an active runtime ([#23206](https://github.com/can1357/oh-my-pi/pull/23206) by [@pasquale95](https://github.com/pasquale95), [#23372](https://github.com/can1357/oh-my-pi/pull/23372) by [@pasquale95](https://github.com/pasquale95), [#22892](https://github.com/can1357/oh-my-pi/pull/22892) by [@pasquale95](https://github.com/pasquale95)).
- RPC hosts can control plan mode with `/plan on`, `/plan off`, or `/plan <task>`, read `planModeEnabled` from `get_state`, and approve plans through a prompt that names the plan file. ACP clients can also switch plan mode with `/plan` ([#23176](https://github.com/can1357/oh-my-pi/pull/23176) by [@pasquale95](https://github.com/pasquale95)).

### Changed

- Model and thinking-level changes take effect on the next message. Reselecting the current model or switching back before sending preserves OpenAI Responses continuity, the Codex connection, and inherited prompt caches in forked sessions. Returning to a model with a warm cache now reports it as warm and skips unnecessary compaction.
- Compaction, `find` ranking, and `omp spot` use Stencil Spotlight only when `spotlight.experiment.enabled` is on. Signing in to Stencil no longer enables Spotlight compaction by itself, and Spotlight-specific compaction options are hidden while the experiment is off.
- `providers.stencilDeltaTunnel` was renamed to `providers.deltaTunnel`, and existing values carry over. The setting now also lets `omp auth-gateway` providers using `transport: pi-native` upload only what changed since the previous request.
- Node hosts can now bundle `@oh-my-pi/pi-coding-agent/tiny/text` and `@oh-my-pi/pi-coding-agent/tools/html-form/data` without `bun:sqlite` or `bun:ffi`. `tiny/text` still requires a Node replacement for `Bun.stripANSI`, such as `node:util`’s `stripVTControlCharacters` ([#23299](https://github.com/can1357/oh-my-pi/pull/23299) by [@pasquale95](https://github.com/pasquale95)).
- RPC `btw` now follows `btw.inject` when the caller omits `inject` ([#23067](https://github.com/can1357/oh-my-pi/pull/23067) by [@pasquale95](https://github.com/pasquale95)).
- `/fast` and `set_fast_mode` only enable Fast when it changes requests for the active model. Models that always use Fast report it as active even when the toggle is off. RPC `get_state` exposes whether the toggle has an effect as `fastModeSupported`; Anthropic-compatible hosts support it when their compatibility settings mark them as first-party ([#23207](https://github.com/can1357/oh-my-pi/pull/23207) by [@pasquale95](https://github.com/pasquale95)).

### Fixed

- Spotlight excerpts from Markdown tables now show the requested rows with their table titles and column names instead of repeating headers.
- JSON mode now retries transient provider errors even after the response has started streaming text ([#22088](https://github.com/can1357/oh-my-pi/pull/22088) by [@abilliontokens](https://github.com/abilliontokens)).
- Long GPT-6.3 Astra sessions on Amazon Bedrock leave more room for output and can automatically compact after a context-limit validation error instead of repeating the same failed request ([#23407](https://github.com/can1357/oh-my-pi/issues/23407)).
- Edit commands copied into replacement text are now written literally rather than interpreted as additional edit operations, regardless of the model.
- Collaboration guests no longer run scheduled prompts, side questions, or continued or retried turns from the host’s session. Those turns stay with the host, so guest credentials aren’t sent to the host’s model endpoint.
- Browser and computer helpers now treat function-shaped page data as data, not executable code.
- File previews no longer execute terminal control sequences embedded in file content.
- Fixed unsafe handling of typographic quotes when opening URLs on Windows.
- MCP OAuth sign-in now accepts only HTTP and HTTPS authorization URLs.
- The browser relay now accepts connections only from extensions registered with omp.
- `ask` forms now wrap preformatted lines that are wider than the dialog instead of truncating them ([#23339](https://github.com/can1357/oh-my-pi/issues/23339)).
- The todo tool now accepts a JSON-encoded operation in its `op` argument ([#23332](https://github.com/can1357/oh-my-pi/pull/23332) by [@Jayvinz](https://github.com/Jayvinz)).
- `provider/*` now matches all models from the provider, including model IDs that contain slashes ([#23334](https://github.com/can1357/oh-my-pi/pull/23334) by [@justdoGIT](https://github.com/justdoGIT)).
- Model discovery now honors `PI_PROXY_<PROVIDER>` just like inference. The shared models.dev catalog still connects directly ([#23150](https://github.com/can1357/oh-my-pi/pull/23150) by [@Xytronix](https://github.com/Xytronix)).
- Reads from gitlab.com now use your GitLab environment token or `glab` login, enabling access to private projects, merge requests, issues, and READMEs, including in nested groups. This avoids unauthenticated rate limits, and slow or failed `glab` lookups no longer block reads ([#23281](https://github.com/can1357/oh-my-pi/pull/23281) by [@connect-kai](https://github.com/connect-kai)).
- Fixed completion menu navigation in Vim Normal mode after reopening autocomplete with Tab ([#23141](https://github.com/can1357/oh-my-pi/pull/23141) by [@Yahiro025](https://github.com/Yahiro025)).
- Numbers in image, paste, and audio chip labels no longer trigger pull request or issue suggestions ([#23155](https://github.com/can1357/oh-my-pi/issues/23155)).
- Text-only terminals now show a short `/copy` hint instead of raw SVG source when SVG rendering is enabled ([#23146](https://github.com/can1357/oh-my-pi/pull/23146) by [@Yahiro025](https://github.com/Yahiro025)).
- MCP tool calls now preserve optional empty strings when the server schema explicitly accepts them and discard invalid placeholders without aborting the call ([#23198](https://github.com/can1357/oh-my-pi/pull/23198) by [@koeria](https://github.com/koeria)).
- The tool-call loop guard now catches repeated empty `wait` calls so agents can recover instead of waiting indefinitely ([#23194](https://github.com/can1357/oh-my-pi/pull/23194) by [@daemonsysph](https://github.com/daemonsysph)).
- Fixed rejected OpenAI Responses cache refreshes and excess output when replaying adaptive Claude responses ([#23347](https://github.com/can1357/oh-my-pi/pull/23347) by [@ryanskidmore](https://github.com/ryanskidmore)).
- `bash` and `eval` now honor `tools.artifactSpillThreshold`, `tools.artifactTailBytes`, and `tools.artifactTailLines` for inline output ([#23172](https://github.com/can1357/oh-my-pi/issues/23172)).
- Sessions can now be switched or resumed through another path to the same directory without changing the active working directory or breaking subsequent ACP loads and resumes ([#23311](https://github.com/can1357/oh-my-pi/issues/23311), [#23316](https://github.com/can1357/oh-my-pi/pull/23316) by [@koeria](https://github.com/koeria)).
- Fixed startup authentication failures when auth broker or gateway instances are launched concurrently for the first time ([#23062](https://github.com/can1357/oh-my-pi/pull/23062) by [@pasquale95](https://github.com/pasquale95)).
- Python Eval’s `wait(handles, raise_errors=False)` now returns schema validation errors alongside the other handle results instead of aborting the entire call ([#23389](https://github.com/can1357/oh-my-pi/pull/23389) by [@eggpeat](https://github.com/eggpeat)).
- `local://` log links in `/tan` clones now resolve to the clone’s own output ([#23362](https://github.com/can1357/oh-my-pi/pull/23362) by [@eggpeat](https://github.com/eggpeat)).
- After a daemon reconnect, sessions no longer retain ownership of replaced services, block waiting on completed services, or unnecessarily keep persistent services leased ([#22845](https://github.com/can1357/oh-my-pi/pull/22845) by [@eggpeat](https://github.com/eggpeat)).
- Advisor reviews now honor configured thinking budgets and the Kimi API format, while retaining each model’s default budget when none is set ([#22842](https://github.com/can1357/oh-my-pi/pull/22842) by [@eggpeat](https://github.com/eggpeat)).
- `read` no longer treats new audio renders or changed video previews as duplicates just because their file metadata matches ([#22710](https://github.com/can1357/oh-my-pi/pull/22710) by [@korri123](https://github.com/korri123)).
- ACP and RPC `/todo done` and `/todo drop` with no argument mark every task completed or abandoned instead of leaving the list unchanged while reporting success, and a rejected `/todo` edit reports the error instead of claiming success ([#20680](https://github.com/can1357/oh-my-pi/pull/20680) by [@eggpeat](https://github.com/eggpeat))
- Fixed the token rate overlapping time to first token on usage rows in narrow Tern panes ([#22763](https://github.com/can1357/oh-my-pi/pull/22763) by [@eggpeat](https://github.com/eggpeat)).
- `/mcp enable` and `/mcp disable` no longer copy a discovered MCP server's definition into your config, and a server held off by `disabledServers` is no longer reported as already enabled ([#20079](https://github.com/can1357/oh-my-pi/pull/20079) by [@eggpeat](https://github.com/eggpeat))
- ACP steering requests sent while a background run streams before the client prompt has started its own run now wait for the client prompt's run instead of being injected into the background run, where their answer never reached the client ([#19316](https://github.com/can1357/oh-my-pi/pull/19316) by [@eggpeat](https://github.com/eggpeat))
- Reopening or switching to a session whose only thinking level came from a temporary retry fallback now uses the configured default thinking level instead of the fallback's ([#19394](https://github.com/can1357/oh-my-pi/pull/19394) by [@eggpeat](https://github.com/eggpeat))
- Spotlight's compacted view of a fixed-width ASCII table keeps an empty cell in its column instead of shifting later values left ([#22433](https://github.com/can1357/oh-my-pi/pull/22433) by [@eggpeat](https://github.com/eggpeat))
- Fixed the SDK examples and README quick reference so they work with the published package APIs ([#19192](https://github.com/can1357/oh-my-pi/pull/19192) by [@eggpeat](https://github.com/eggpeat))

### Removed

- Removed the Factory Droid provider (`factory-droid`), its `/login factory-droid` sign-in, and its credit-rate badges from the model picker ([#23382](https://github.com/can1357/oh-my-pi/pull/23382) by [@Xytronix](https://github.com/Xytronix)).

## [19.8.2] - 2026-12-18

### Added

- Added `tools.textToolCalls` (on by default). Turn it off to prevent model-generated text from running as tool calls, including text calls from DeepSeek, Kimi K2, and Qwen on Ollama, in-band calls via `tools.format`, and inline edit recovery. These calls are reported as failed without running. When enabled, recovery may still mistake quoted content for an intended call.
- Set `steeringTarget` to `aside` to get immediate answers in the agent’s voice without interrupting its work. Requests that require action are forwarded as steering messages, and any unanswered messages are passed to the agent unchanged when it finishes.
- `/btw` can use read-only `read`, `grep`, and `glob` tools when the conversation doesn’t contain the answer, without changing the main agent’s files or state.
- `/live` voice calls now support Stencil Cloud, billed to your omp pass, without an OpenAI Codex login. Set `live.provider` to `codex` or `stencil` to choose a service, or keep the default `auto` to use Codex when signed in and Stencil Cloud otherwise. On Stencil Cloud, the assistant’s turn ends after a short silence even if you don’t speak.

### Changed

- Steering messages from `/btw`, including those sent via `app.btw.inject`, now appear in the transcript as `btw → main` rather than as your own messages.
- MCP servers above `mcp.namespaceThreshold` (12 tools by default) now expose a single `mcp-<server>` Bash command with subcommands and a server namespace in eval, instead of one command per tool. Tools are grouped by name prefix, with documentation available on demand.

### Fixed

- Spotlight no longer sends dummy ranking requests to check access or warm up. If Stencil Cloud rejects a ranking request because your omp pass is missing, you’re out of credit, or your plan is past due, Spotlight shows the reason once and pauses requests for a few hours.
- Fixed unintended edits when a model quotes an edit payload from a file, webpage, or message. Inline edit recovery (`edit.recoverInlineEdits`) now runs only for models that emit tool calls as text and is disabled when `tools.textToolCalls` is off.

## [19.8.1] - 2026-12-18

### Changed

- Model pickers show the list price of models a plan includes (the omp pass) struck through, marked "(included)"

### Fixed

- Stopping the text prediction unit (`omp ps stop`, or its 15-minute idle stop) now frees its completion engines; previously each restart loaded another engine (about 500 MB for SmolLM) into the background process without releasing the old one.
- Pressing Tab with text selected in the composer no longer replaces your selection with the end of a suggestion ([#23301](https://github.com/can1357/oh-my-pi/pull/23301) by [@wolfiesch](https://github.com/wolfiesch))
- A tool approval or question that arrives while a full-screen report such as `/context` is open no longer takes the keys from it; Esc closes the page, then the prompt gets the keys ([#23280](https://github.com/can1357/oh-my-pi/pull/23280) by [@koeria](https://github.com/koeria)).
- The browser relay no longer brings Chrome (or Brave) in front of your app when omp brings a tab forward (`Page.bringToFront`, `Target.activateTarget`): the tab is selected in its window without focusing it ([#23227](https://github.com/can1357/oh-my-pi/pull/23227) by [@koeria](https://github.com/koeria)).
- Editors using the bundled MCP schema now accept server names with colons or single internal spaces ([#23284](https://github.com/can1357/oh-my-pi/pull/23284) by [@callmejie6](https://github.com/callmejie6)).
- Background `task` subagents now show their short generated label in the task call's rows, as foreground subagents already do, instead of their full assignment ([#23272](https://github.com/can1357/oh-my-pi/pull/23272) by [@connect-kai](https://github.com/connect-kai)).
- Fullscreen extension views in the terminal keep keyboard focus until closed, then hand it to any waiting question or approval ([#23258](https://github.com/can1357/oh-my-pi/issues/23258), [#23273](https://github.com/can1357/oh-my-pi/pull/23273) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Extension widgets with invalid content, or a factory that throws, now show a warning instead of crashing the session ([#23289](https://github.com/can1357/oh-my-pi/issues/23289), [#23296](https://github.com/can1357/oh-my-pi/pull/23296) by [@azharpratama](https://github.com/azharpratama)).
- Keys typed ahead of a large or native paste no longer stall Send, and a native paste now places what the clipboard held when you pasted rather than something copied afterwards ([#23218](https://github.com/can1357/oh-my-pi/pull/23218) by [@Xytronix](https://github.com/Xytronix)).
- `commit.draft()` now selects files that `lsp.formatOnWrite` formatted when several `edit`/`write` calls in one message were batched, instead of holding them for review as rewritten by an unrecorded change ([#23250](https://github.com/can1357/oh-my-pi/issues/23250)).
- OpenRouter web searches now respect provider ordering and restrictions (`compat.openRouterRouting`, `@provider` pins, and `compat.extraBody.provider` overrides) and are attributed to omp on OpenRouter ([#23220](https://github.com/can1357/oh-my-pi/pull/23220) by [@stevenwhitlow](https://github.com/stevenwhitlow))
- Eval `commit()` offers the deletion of files behind a symlinked directory, such as the old side of a `git mv` replaced by a link, and refuses a selection that would put a file and a directory at the same path instead of writing a tree `git fsck` and remotes reject ([#23214](https://github.com/can1357/oh-my-pi/issues/23214))

## [19.8.0] - 2026-12-17

### Added

- Attach WAV or MP3 audio to prompts for GPT-6.3 Astra on the omp pass. Run `omp models` to see which models accept audio.
- omp pass sessions now send only what changed after the first request, reducing upload size on later turns. Sessions fall back to HTTP if the server declines the WebSocket connection. Set `providers.stencilDeltaTunnel` to `false` to disable this behavior.
- Export omp Wrapped cards as an animated GIF. Press `s` to star cards, then `g` to save the starred cards (or the current card if none are starred) as `omp-wrapped-<year>.gif` in Downloads. The GIF omits prompts, session titles, and MCP and other non-omp tool names, and replaces project names with labels such as Project A ([#23257](https://github.com/can1357/oh-my-pi/pull/23257) by [@wolfiesch](https://github.com/wolfiesch)).
- When you're signed in to Stencil without a Parallel key, `web_search` uses Stencil Cloud's Parallel key and bills searches to your Stencil account. Results are still labeled Parallel. Without Stencil Cloud access, searches continue to use Parallel's public MCP.

### Changed

- Set `STENCIL_CLOUD_URL` to use a different Stencil Cloud deployment for Spotlight, Stencil web search, and omp pass models. Set `STENCIL_SEARCH_URL` to override only the search endpoint. Stencil Cloud web search now honors the configured endpoint.
- Spotlight `:raw` reads now preserve text verbatim. For multiline reads over roughly 12,000 characters, Spotlight shows the opening lines verbatim and tells you which line range to read next instead of trimming by relevance.
- The downloaded Chrome for Testing now follows the current Chrome Stable release instead of the version pinned at omp's release. Newer releases (checked twice a day) download in the background, resume across sessions, and are used from the next session; outdated copies are deleted once no browser runs them.

### Fixed

- Fixed session freezes during large file rewrites in `commit.draft()` and other selective-commit calls. Edit auto-repair now also leaves a syntax warning instead of freezing when an edit rewrites most of a large file and introduces a syntax error.
- Fixed malformed `edit` calls from GPT models on OpenAI and Codex. If a header follows `@@:find`, `@@:before`, or `@@:after` without the required content, the call now reports which rows are missing rather than treating the header as edit content.
- Fixed Spotlight incorrectly hiding files as already seen when the agent read or printed them after writing them.
- Fixed `completion()` failing on the `smol` or `slow` tier without a `modelRoles` entry when the role's preferred default model is unavailable. It now uses the next available model in the role's default list.

## [19.7.1] - 2026-12-17

### Breaking Changes

- Replace `/reload-plugins` with `/reload keep` to reload the same sources without invalidating the prompt cache.
- Import `splitBtwInject` and `BtwInjectParts` from `@oh-my-pi/pi-coding-agent/session/btw-inject` instead of `@oh-my-pi/pi-coding-agent/session/btw-history-model`. RPC hosts can bundle the new module without native or Bun-only dependencies ([#22962](https://github.com/can1357/oh-my-pi/pull/22962) by [@pasquale95](https://github.com/pasquale95)).

### Added

- Click a Tern composer attachment to edit text in place or open it in an editor, annotate images, or play audio and video.
- Review your year in omp with omp Wrapped, a card-by-card recap with a soundtrack. omp offers it once at startup during the December 1–January 15 window; `/wrapped [year]` and `omp wrapped [year]` open it anytime.
- RPC tool approval requests include `toolCallId` and, for calls from Eval or a `bash` tool command, `parentToolCallId`, so hosts can display each approval on the call it controls ([#22870](https://github.com/can1357/oh-my-pi/pull/22870) by [@pasquale95](https://github.com/pasquale95)).
- Use `xiaomi-tts` models such as Xiaomi MiMo TTS with `tts` and cloud speech vocalization ([#22940](https://github.com/can1357/oh-my-pi/pull/22940) by [@Golden0Voyager](https://github.com/Golden0Voyager)).
- Batch background `task` results into one follow-up with `wake: "all"`, set for the whole call or per item. Results wait briefly for one another without letting a slow agent hold up the rest ([#21446](https://github.com/can1357/oh-my-pi/pull/21446) by [@Xytronix](https://github.com/Xytronix)).
- Set `providers.antigravity-cli.conversationSweep: false` in the config file to keep Antigravity CLI conversations beyond the default 14 idle days.
- On Linux, the agent's workstation context now reports container memory and CPU limits when they are lower than the host's available resources.

### Changed

- `/refresh` is now `/reload`, with `/refresh` retained as an alias. Reload updates system prompt files (including those supplied on the command line), skills, task agents, custom commands, plugins, and TUI MCP servers. It also updates skills and custom commands in print mode. Run `/reload` from a subagent's view, or use `/reload tree` to include all live descendant subagents. The completion message tells you when context changes are held back to preserve the prompt cache.

### Fixed

- History search (Ctrl+R) no longer lags while you type in a large history: results update once you pause, and the sheet keeps its height as the matches narrow.
- Fixed the browser relay cursor lagging during drags and showing “Dragging” after a drag was canceled ([#22967](https://github.com/can1357/oh-my-pi/pull/22967) by [@will-bogusz](https://github.com/will-bogusz)).
- Spawning an `m<N>` agent for a model tagged with `^` no longer silently falls back to the session model when the requested model is unavailable. The error names the model and tells you which `/login` to run if sign-in has expired.
- Fixed Tern push-to-talk so holding Space doesn't type repeated spaces during transcription and rapid taps don't start dictation.
- Clarified in the Eval tool description that images returned by nested tool calls attach automatically, without being printed ([#23189](https://github.com/can1357/oh-my-pi/pull/23189) by [@alphastorm](https://github.com/alphastorm)).
- `read` now renders PDF pages as images without external tools for supported documents, including on Linux arm64 and in minimal containers. It still tries external renderers when needed and reports the document's page count for out-of-range requests. When Chromium is needed but missing, `read` and the browser explain what to install and detect it once installed without restarting omp.
- Snapcompact now works on systems without installed fonts, including minimal Linux containers.
- On Linux, omp gives its Bash commands, Eval kernels, and debug adapters higher priority for termination under memory pressure, reducing the risk of losing the session.
- Daemon upgrades can proceed with sessions open and no longer stall when an omp process is suspended or stops responding. `/new`, `/fork`, and `/wt` can open sessions during a restart, and existing sessions keep saving without losing ownership or allowing another process to write to the same session if the daemon disconnects or stops responding. The daemon log explains when an upgrade must wait ([#23152](https://github.com/can1357/oh-my-pi/issues/23152), [#22857](https://github.com/can1357/oh-my-pi/issues/22857), [#22868](https://github.com/can1357/oh-my-pi/issues/22868)).
- Repeated repair failures no longer make the session persistence warning grow ([#22866](https://github.com/can1357/oh-my-pi/issues/22866)).
- A malformed discovered `SYSTEM_TEMPLATE.md` now triggers a warning and falls back to the bundled prompt. If omp cannot inspect a path passed to `--system-prompt` or `--append-system-prompt`, startup fails instead of treating the path as prompt text.
- `read` now honors `?q=` JSON selectors for `git://show` and other internal file URLs such as `skill://`. Bash `ls` can now list `git://show` directories ([#23187](https://github.com/can1357/oh-my-pi/pull/23187) by [@alphastorm](https://github.com/alphastorm)).
- An Eval cell ending in a commit draft operation now prints the output once, or not at all when `silent` is set ([#23188](https://github.com/can1357/oh-my-pi/pull/23188) by [@alphastorm](https://github.com/alphastorm)).
- Reduced memory use in long sessions after compaction ([#23077](https://github.com/can1357/oh-my-pi/pull/23077) by [@wolfiesch](https://github.com/wolfiesch)).
- Large rich-text pastes with images now prompt once for all the text. Attaching the text as a local file keeps every message and marks image positions, while the actual images attach separately and unloaded placeholders are skipped ([#22490](https://github.com/can1357/oh-my-pi/pull/22490) by [@Xytronix](https://github.com/Xytronix)).
- Long pastes beginning with `!` or `$ ` are now sent as messages instead of being executed as shell or Python commands ([#23149](https://github.com/can1357/oh-my-pi/pull/23149) by [@Xytronix](https://github.com/Xytronix)).
- In Tern, prompts that arrive while a sheet is open no longer steal keyboard input. Esc closes the sheet before the prompt takes focus.
- OpenAI-compatible endpoints now receive the configured `maxTokens` from `models.yml` or `modelOverrides` without a silent 64,000-token cap ([#23190](https://github.com/can1357/oh-my-pi/issues/23190)).
- With `--no-session`, messages to `agent://<id>` can wake parked subagents. In Eval, `write()` now throws when a tool write fails, including when a message cannot be delivered to a subagent.
- Composer chips survive prompt rewrites by custom slash commands, slash-command files, and prompt templates, including in steered and queued messages. Model chips retain the exact model selected.
- Model mentions now resolve next to closing punctuation, and URI mentions such as `agent://` and `git://` exclude unmatched trailing brackets or quotes.
- Composer predictions, `/btw`, recaps, handoff, and auto-learn now reuse the conversation's prompt cache in Persistent mode without inheriting its deadline, even when extensions rewrite context. Side requests honor the conversation's thinking budgets, Kimi API format, and sampling settings. Handoff keeps the active system prompt and reasoning effort, and auto-learn preserves mid-session reasoning effort changes on GPT-6 Codex. With External Thinking enabled, side requests and native compaction keep native reasoning disabled; native compaction also respects conversation reasoning effort and configured thinking budgets ([#22767](https://github.com/can1357/oh-my-pi/issues/22767)).
- In Persistent mode, `/fork`, cut forks, and `/tan` clones preserve the conversation's request settings so their first request can reuse its prompt cache.
- Todo replanning no longer replaces a session title with an example copied from the title-generation prompt.

## [19.7.0] - 2026-12-15

### Breaking Changes

- Removed `provider.appendOnlyContext`. Stable prompt and tool definitions are now the default, and obsolete values are discarded on load.
- The `edit` tool rejects unknown `@@:` headers, including the former `@@:begin` and `@@:end` markers. Escape literal headers with `\`. An `@@:open` patch may end with `*** End Patch`.

### Added

- `/live` picks up the recent conversation when started mid-session and lets you keep talking while the agent works. It acknowledges new requests immediately, speaks results as they arrive, and saves the voice transcript and reported billable duration with the session, including an estimated Codex budget equivalent where available.
- `/live` adds microphone and speaker pickers (`i`/`o`) for local devices or remote Tern viewers. Remote calls default to the initiating viewer’s audio. Configure devices with `live.inputDevice` and `live.outputDevice`, and toggle audio processing with `live.echoCancellation`, `live.noiseSuppression`, and `live.autoGain`.
- Tern lets you edit pasted text directly from its composer chip or inline label. Replies render code-formatted commit hashes as commit chips.
- `providers.geminiStreamToolArguments` enables incremental tool-call arguments for Gemini 3+ on Vertex AI and Google AI Ultra. It is off by default because long arguments are more likely to produce malformed calls.
- `images.evictionStep` controls how many images are dropped when a conversation exceeds the provider’s limit. It defaults to 25% of the limit; `0` drops only the excess but breaks the prompt cache with every new image once the limit is reached.
- Computer use displays a separate animated cursor on macOS, Windows, and composited X11. It is excluded from screenshots and can be disabled with `computer.agentCursor`.
- Computer use can display animated, click-through annotations over a window without screen capture or control permission. `win.presentCanvas()` reports the canvas, display status, and duration in JavaScript and Python; overlays default to 60 seconds and support batched drawing.
- Computer use adds window-scoped capture and live frame sampling (`win.captureScoped()`, `win.frames()`), foreground gestures, and field-level pasting (`win.paste()`) with confirmation of the target or action. It can also read a confirmed remote-viewer window without sending input.
- `win.axDelta()` reports accessibility changes since the last read. On macOS, accessibility reads include link and file destinations, and page navigation appears as a changed web area.
- `computer.systemAudio.record()` records system output in real time, preserving silence, and saves only to a new `.wav` file you name after you approve each recording. `computer.features()` reports platform support, and `tools.approval` can deny individual operations without prompting.
- Tern’s `/btw` notes support Follow up and Steer with this; right-click to copy the conversation.
- `@` file-path completion now works in ask forms, notes, and other dialog editors.
- Inline images redraw faster in kitty and Ghostty when the terminal can read local image files. This is disabled over SSH or in terminal multiplexers and can be turned off with `PI_NO_KITTY_FILES=1`.
- Tern’s interactive Console can be minimized while it runs, reopened from Background jobs, or force-stopped from its context menu. Customize the composer bar’s items and order with `composer.bar`; active plans, goals, and loops stay visible on narrow layouts.
- `glob` supports `!` exclusion patterns like `grep` and skips excluded directories.
- Extensions can assign icons to select options and use `ctx.ui.searchSelect` for searchable, paginated choices, with a dialog fallback over RPC and ACP.

### Changed

- `/live` uses your ChatGPT account voice unless `live.voice` specifies a name or ID. Unavailable voices are reported immediately with available options. The `live_start` and `live_connect` RPC results include `voice` only when a voice was selected.
- `/live` speaks more naturally and asks the agent’s questions one at a time. The transcript distinguishes your speech, voice replies, and delegated requests.
- Mid-session prompt and tool changes normally wait for the next context refresh while the prompt cache is warm. Run `/refresh` to apply pending settings, skills, tools, MCP, or instruction-file changes immediately at the cost of one cache break, or enable `context.applyToolChangesImmediately` for tool and MCP changes. `/refresh` is a no-op when current, and `/reload-plugins` no longer forces a refresh. Security and privacy changes, and changes on models with non-expiring prompt caches such as ChatGPT sign-in, still apply immediately.
- Rewind leaves the previous path available in `/tree` instead of showing an Undo toast. Searching `/tree` for Spotlight also finds entries labeled “Spotlit.”
- Closing a `/debug` viewer returns directly to the session. The debug menu identifies tools with icons and opens above the composer in Tern.
- Large sets of file previews from one bash run or eval cell share an expandable summary with per-file line counts. In Tern, streaming edit diffs stay inline until complete.
- Tern shows queued and steering messages above active work, with one Edit action. Background jobs use scrollable tabs with command and output together and a cancel button on running jobs.
- Consecutive `wait` calls share one card and timer. Tern marks waits that timed out without new output without opening an idle note.
- Agent and job chips now require explicit `agent://<id>` or `proc://<id>` references; ordinary words matching their names stay plain text.
- Checking Codex reset credits reuses the latest cached usage snapshot.
- Mention pickers and chips more clearly identify integrations, Computer use, and Browser use. Terminal category tabs are visually separated from search results.
- Bash tool calls display nested tool commands compactly under Output, without empty-output placeholders. Tern also highlights shell flags, paths, strings, and numbers.
- Tern’s prompts, selectors, and tool approvals open above the composer so your draft stays accessible. Use Enter to select and Esc to dismiss menus. Approvals show the command and expand only when there is more to see. Confirmations you trigger no longer send waiting notifications.
- Pasted secrets use one masked confirmation. Enter keeps the secret hidden for the session, entering a name saves it as `@s:<name>`, Down marks it as not a secret, and Esc pastes it as ordinary text.
- Queued compaction appears at its target on the context line. Cancel it with Backspace at the start of the draft or by clicking the marker in Tern.
- The terminal status line identifies the current draft mode, including bash, Python, `/btw`, and tangents.
- The Agent Hub and Tern agent tray show a model switch immediately, with the previous model noted until the agent replies.
- `edit` fuzzy matching tolerates only whitespace and punctuation differences and reports approximate matches. It prefers whole lines at the requested indentation, flags partial-line replacements, and reports partially applied edits as errors while preserving the applied diff.
- `lsp` uses a language server rooted in the file’s linked worktree or ovnfs checkout when it belongs to the session repository.
- When filename scoring runs out of time, `find` prioritizes verification. Concurrent searches share a session-wide limit of 16 judge requests.
- Agents see runnable MCP command names in their instructions. Bash clearly rejects `o2ctl` and tool commands in `name` services and `pty` commands.
- `history://` and `session://` support a default `detail` level with per-kind overrides, such as `brief,user:full`.
- URL reads no longer follow delayed redirects to another host and only use `llms.txt` from the page’s own directory. Results explain when a redirect, linked document, or URL containing the original line selector was used.
- Ask forms support multiline notes on any answer, selected or not. In Tern, notes open beneath their answer, and Other answers can be typed directly in their row.
- Model pickers, account screens, and usage reports show friendly provider names. The terminal `/switch` picker searches model names and IDs and shows the selected model’s exact `provider/id`.
- Long sessions fork faster through `/fork`, `--fork`, and Tern, and resume faster in the terminal, especially on Windows.
- The `/review` and `/annotate code-review` pickers search all open pull and merge requests as you type, support loading more results, and open a request directly from its number or URL ([#22760](https://github.com/can1357/oh-my-pi/issues/22760)).

### Fixed

- `/live` no longer sends completion notifications for every delegated turn. Short spoken answers carry their question context, and playback is smoother on unstable connections without noise from empty audio packets.
- On macOS, a blocked microphone no longer freezes `/live` or dictation. Calls and dictation can still be canceled ([#23002](https://github.com/can1357/oh-my-pi/pull/23002) by [@brymko](https://github.com/brymko)).
- ACP replay hides internal reminders, prompt responses wait for pending updates with a bounded wait on cancellation, and ordinary tool approvals appear as permission cards linked to their calls. `write` reports the file size after client-side formatting ([#23047](https://github.com/can1357/oh-my-pi/issues/23047), [#21525](https://github.com/can1357/oh-my-pi/pull/21525) by [@Phoenix-](https://github.com/Phoenix-), [#21473](https://github.com/can1357/oh-my-pi/pull/21473) by [@Phoenix-](https://github.com/Phoenix-)).
- Switching back from a subagent no longer repeats the Google AI Ultra plan notice. Slash commands and context or cache reports in a focused subagent view now show that agent’s own panels.
- Tern previews SVG drawings in the gallery and on hover, even when read as source text.
- Reduced avoidable prompt-cache breaks from late tool results, workpool workers moving between active and idle batches, and switches back to models with cached images.
- Tern’s over-composer pickers dismiss correctly when you return to the draft, and the draft cursor stays visible and follows edits during tool approval ([#22064](https://github.com/can1357/oh-my-pi/issues/22064), [#22115](https://github.com/can1357/oh-my-pi/pull/22115) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- `@` completion no longer lists running sessions twice. Restore, anonymized dumps, and `history://` no longer misidentify `changes.jsonl` as a subagent ([#22953](https://github.com/can1357/oh-my-pi/issues/22953)).
- Composer and transcript layout no longer jumps unnecessarily when attachments, panels, or todos appear or disappear. Turn metrics sit under the answer, and mention pickers use the full width.
- Computer-use window selectors accept regular expressions in JavaScript and Python. Window lookups distinguish closed windows, apps without windows, and apps that are not running.
- On macOS, computer use clicks the intended control rather than an overlapping element, scrolls eligible offscreen controls into view, and reads accessibility data more reliably in busy apps and large windows. Reads after input give the UI time to settle, and incomplete searches are flagged.
- Computer-use errors explain failed background input and takeover attempts, indicate whether input may have been sent, and suggest next steps after user intervention. Timed-out waits identify the condition and elapsed time.
- `computer.run` recognizes `computer` as well as `desktop`, and key chords accept named punctuation and suggest close matches for unknown keys. Browser popup notices no longer suggest unavailable computer helpers.
- MCP and other tool commands work after `cd` in bash even when an argument’s name looks like a path but it is not a local file path. For MCP servers, pass absolute local paths when needed; shell `cd` does not change the server’s working directory ([#22656](https://github.com/can1357/oh-my-pi/issues/22656), [#22738](https://github.com/can1357/oh-my-pi/pull/22738) by [@jefgen](https://github.com/jefgen)).
- `omp plugin doctor --fix` restores missing user-level marketplace links from cache without deleting plugin settings ([#22873](https://github.com/can1357/oh-my-pi/pull/22873) by [@materemias](https://github.com/materemias)).
- `edit` rejects remote URLs in Add File patches consistently. Patch previews identify the actual target files, including in indented or heredoc-wrapped patches ([#22852](https://github.com/can1357/oh-my-pi/pull/22852) by [@pasquale95](https://github.com/pasquale95)).
- Dialogs such as `/mcp add` and the Agent Hub transcript viewer retain keyboard focus when their contents redraw ([#22844](https://github.com/can1357/oh-my-pi/pull/22844) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Repeating a prompt repairs a damaged history index that could prevent the prompt from being saved ([#22818](https://github.com/can1357/oh-my-pi/pull/22818) by [@metaphoric-dev](https://github.com/metaphoric-dev)).
- An image originally sent inline switches to its uploaded reference when necessary to stay within the provider’s inline size limit, instead of evicting an older image.
- Tern no longer duplicates shake or Spotlight compaction results. Job hover text and wait consoles show the full command or pipeline.
- Package names resembling credentials are no longer incorrectly detected as secrets.
- `/add-dir` accepts escaped paths copied from Finder or a shell.
- Expanded Learn calls show the saved lesson, and long ask-form notes wrap within their boxes.
- Usage-limit retries show a live reset countdown.
- `todo append` treats an empty phase like an omitted phase and uses the active phase.
- `wait` shows deadlines for background bash commands with a timeout and prints the job’s output before the command continues.
- `glob` and `grep` path filters match empty alternatives in brace patterns.
- `lsp` finds manifests created after startup or above the working directory, and `lsp reload *` discovers language servers added to PATH after startup.
- `read` handles URL line ranges and `:raw` without sending them as part of the URL and reports HTTP status for failed or empty responses. It extracts text from PDFs and Office documents served without clear file extensions and returns the actual patch for GitHub PR `.diff` and `.patch` URLs.
- `history://` and `session://` include turns from before compaction, and agent progress no longer links to unreachable transcripts in other instances.
- Eval’s `sh()` can run `o2ctl`. Background bash jobs retain access to tool commands and internal URL paths after the launching call returns, and report when a command cannot run because it needs approval.
- `find` reports slow judge requests as timeouts and temporarily skips routes that do not serve the requested model.
- `edit` handles diff-style prefixes and literal ellipses, preserves line boundaries on fuzzy matches, and prevents overlapping hunks from matching text inserted by earlier hunks in the same call. Missing `@@:rep` blocks produce a clear error.
- Model presets stay isolated across running instances and SDK sessions and restore correctly after retries or failed turns. SDK overlays with their own preset no longer inherit unspecified roles from the parent preset ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Session-only `cfg://modelRoles` approvals apply only to changed roles. Saving preset-controlled roles or `defaultThinkingLevel` through `cfg://…/save` identifies the result as an unsaved preset edit and directs you to `/modelpreset save`.
- Binary bash output no longer produces spurious image attachments ([#22744](https://github.com/can1357/oh-my-pi/issues/22744)).
- `/precise` checks for changes to sessions, services, user data, and version history before acting on a predicted follow-up.
- A `/tan` transcript no longer ends with a duplicate card for the tangent itself.

### Removed

- Removed redundant status messages for session creation and resume, navigation, retries, queued sends, cancellations, and other actions already visible in the UI. `/loop`, `/vibe`, and `/precise` now simply confirm that the mode is enabled. Provider and model information for stalled requests remains available in expanded details.

## [19.6.1] - 2026-12-14

### Breaking Changes

- `/modelpreset switch` now sets `modelPreset`, the default preset for new sessions, instead of rewriting `modelRoles`. Sessions remember their preset by name, so saved preset edits apply when they resume. Presets override only the roles they specify: omitted roles fall back to `modelRoles`, `null` unsets a role, and `--config` takes precedence. Changes to preset-controlled roles or `defaultThinkingLevel` stay local to the session until you run `/modelpreset save`; config saves report these as unsaved preset edits, and resuming, forking, or rewinding warns about them ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).

### Added

- Use `/modelpreset clear` or choose “no preset” in the picker to return to the configured role models and start new sessions without a preset ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Replies now support callouts, collapsible details, tabs, columns, card grids, timelines, stat tiles, and trees. Inference markers stand out, file-and-line references are clickable, and diff blocks highlight changes line by line.
- `/precise` now follows up on suspected anomalies with measurements or diagnosis, checking whether a proposed action would affect running sessions, services, user data, or version history before proceeding.
- Click a pasted-text label in a sent Tern message to open the full text in the editor.
- Enable `wait.watchdog: true` to interrupt long waits when a background job or subagent goes quiet, no update reaches you, or completed results are waiting to be processed.
- Extensions can use `ctx.ui.searchSelect` to fetch options as users type and page through results. The `searchSelect` helper falls back to dialogs on RPC and ACP.

### Changed

- Subagents now edit a shared working tree. The main agent acts on each result as it arrives and builds and validates once per wave instead of having each subagent build separately.
- File moves and renames from Bash commands or eval cells now appear as a single move rather than a deletion and a write.
- Consecutive waits interrupted by background job output now appear in one card with all reported lines and the total wait time.
- Long sessions fork faster through `/fork`, `--fork`, and Tern. Resuming long sessions in the terminal is also faster, especially on Windows.
- The pull and merge request picker in `/review` and `/annotate code-review` now searches all open requests as you type, lets you load more results, and opens request numbers or pasted links directly ([#22760](https://github.com/can1357/oh-my-pi/issues/22760)).

### Fixed

- Old Homebrew kegs on macOS are now cleaned up during updates when `lsof` only reports stat warnings for other mounts, such as an unreachable Time Machine share, instead of being kept because of those unrelated warnings
- A keg is still kept when `lsof` warns about the mount that actually holds it
- SVG images embedded in replies stay sharp when zoomed in Tern.
- `/clear` now prevents earlier history from resurfacing during exit recovery, manual retries, or checkpoint restoration ([#22812](https://github.com/can1357/oh-my-pi/pull/22812) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Tern stays responsive as transcripts grow, including while tool output streams.
- Forking or navigating into a batch of tool calls now uses the active branch’s recorded results without pulling in answers from sibling branches. Outside the active branch, it uses the newest answer ([#22813](https://github.com/can1357/oh-my-pi/pull/22813) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Rewinding or branching a prompt now restores its original attachment sources in the draft without carrying over old notices. `/tree` summaries include the rewound prompt, even at the root, and `history://` cutoffs keep attachment notices with their originating prompt ([#22814](https://github.com/can1357/oh-my-pi/pull/22814) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Messages queued after a model switch now use the compaction shown in the composer before sending. Over-limit requests no longer attempt server-side compaction or retry with inlined images before compaction can recover.
- Approving a session-only `cfg://modelRoles` change no longer approves untouched roles assigned by project config or a project-defined preset.
- SDK sessions created without explicit settings no longer share preset changes. An SDK settings overlay bound to its own preset no longer inherits omitted roles from its parent session’s preset.
- Binary output from Bash commands no longer produces spurious image attachments ([#22744](https://github.com/can1357/oh-my-pi/issues/22744)).
- Pasting code with angle-bracketed types no longer triggers a false secret warning.
- Viewing a `/tan` tangent no longer shows the tangent’s own card at the end of its transcript.
- Composer predictions, `/btw`, recaps, handoff, auto-learn, and native compaction now preserve the conversation settings and context needed to reuse its prompt cache, including in Persistent mode and with External Thinking enabled. Persistent-mode forks and tangents also reuse the cache on their first request ([#22767](https://github.com/can1357/oh-my-pi/issues/22767)).
- Replanning todos no longer replaces the session title with an example title from the title-generation prompt.
- With `memory.backend: mnemopi`, the first `omp -p` or RPC prompt after startup now includes automatically recalled memories, and `recall` works on that first turn ([#22729](https://github.com/can1357/oh-my-pi/issues/22729)).

### Removed

- Removed the `out://` mid-turn reply channel and its `out.enabled` setting. The agent now replies in its final message.

## [19.6.0] - 2026-12-12

### Added

- Toggle `/precise` mode (exclusive with `/plan`, `/vibe`, and `/goal`) to automatically continue turns when Jev detects cut corners, up to 3 corrections before marking the session done.
- Choose `/effort persistent` or `--thinking persistent` on supported Codex models such as GPT-6.3 Astra for long-running work with a renewable task deadline.
- Read a file or directory at a Git revision with `git://show/<rev>:<path>`, without checking it out.
- Set `compat.uncachedInstructions: false` in `models.yml` for an OpenAI Responses proxy that rejects `developer` messages; GPT-6.2 and later then send system prompts in `instructions` ([#22716](https://github.com/can1357/oh-my-pi/pull/22716) by [@TatsukiMeng](https://github.com/TatsukiMeng))
- See each turn's time, tokens and cost under the answer that ends it in the terminal UI too (`4.0s · 3K tok · $0.02 this turn`), the same line Tern shows.
- Pick what usage lines show with `display.usage.items`: turn time, tokens and cost under a turn's last answer (the default), and each request's time, Δ, duration, input, output, cache, time to first token, speed and cost under it. Turn them all off with `display.usage.enabled`.

### Changed

- `display.usage.items` replaces `display.showTokenUsage` and `display.showTurnTime`; your existing values carry over. Usage Items is hidden in settings while Usage Lines is off.
- In Tern, `/tan` shows its card as soon as you send it, with animated dots until the tangent is named, instead of "Naming background tan…" and "Dispatched background tan …" lines in chat.
- `omp usage` and `/usage` now show one Google AI Ultra monthly allowance and list each model's share below it. The status line shows the account total.
- `/fast` and `/ultrafast` autocomplete now indicate when the current model has no matching speed tier
- Switching models with `/switch` or Alt+P now applies immediately, even when the context exceeds the new model's window. Compaction runs before your next message, starting with spotlight → shake (even below the idle compaction threshold when the new model would compact anyway), and you can dismiss it from the composer. Cancelling compaction no longer cancels the switch.
- In a terminal ask form, PgUp/PgDn now page through a question taller than the card before moving to the previous or next question ([#22645](https://github.com/can1357/oh-my-pi/pull/22645) by [@RiriAgent](https://github.com/RiriAgent)).
- The mouse wheel over a terminal ask form now scrolls a question taller than the card, then the transcript once the question's edge is reached ([#22646](https://github.com/can1357/oh-my-pi/pull/22646) by [@RiriAgent](https://github.com/RiriAgent)).

### Fixed

- The Agent Hub transcript viewer shows a duration for turns started by a `/skill:` or collab prompt.
- Codex request usage rows now count orchestration tokens, so their input, output and cache add up to the turn's totals and match its cost.
- Returning to an idle session or subagent view no longer times its next run without a prompt from the earlier prompt.
- Typing into a cold session no longer offers or starts Spotlight compaction for a Stencil account whose Spotlight access is unconfirmed: the pending-compaction chip shows the next method while omp checks access, then switches to Spotlight once access is confirmed
- <kbd>Home</kbd>/<kbd>End</kbd> in the Agent Hub now select the first/last agent in the roster and the first/last row in Activity ([#22675](https://github.com/can1357/oh-my-pi/issues/22675))
- Launches with `--append-system-prompt`, which Tern passes to every omp it starts, show the first frame right away instead of ~300 ms later
- ACP `tool_call` locations for edits carry the first changed line, so hosts such as Zed follow the edit instead of reopening the file at its first line ([#22551](https://github.com/can1357/oh-my-pi/pull/22551) by [@brainrake](https://github.com/brainrake))
- Magic keywords in a `/skill:` draft now glow in the sent skill card, as they do in a user bubble ([#22575](https://github.com/can1357/oh-my-pi/issues/22575)).
- A bash result saved to the session file no longer keeps the arguments of the programs the command started, so a token passed as `curl -H "Authorization: Bearer $(secret-tool lookup …)"` stays out of it, as other expanded values already did ([#22555](https://github.com/can1357/oh-my-pi/pull/22555) by [@tenko-labs](https://github.com/tenko-labs))
- HTML session exports now show text and images in skill prompts and other custom messages instead of raw JSON ([#22628](https://github.com/can1357/oh-my-pi/pull/22628) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- On Windows, `omp plugin marketplace add` and `update` of a git marketplace no longer fail with `EPERM` while antivirus software scans the fresh clone ([#22661](https://github.com/can1357/oh-my-pi/pull/22661) by [@coconutbird](https://github.com/coconutbird)).
- `omp -p` runs whose subagents ran on worker threads no longer exit with code 1 and "the event loop drained while it was still pending" while the last subagent session shuts down ([#22629](https://github.com/can1357/oh-my-pi/pull/22629) by [@Dangerboi](https://github.com/Dangerboi))
- A printed `tab.observe()` element now lists its states right after its role (`[5] checkbox checked=false "…"`), so the output's column cap cuts a paragraph-long label before a checkbox's `checked=false` ([#22652](https://github.com/can1357/oh-my-pi/pull/22652) by [@will-bogusz](https://github.com/will-bogusz))
- A Chromium the browser tool starts from an `app` executable path on omp's own profile now has printing off and no password-leak dialog, like managed Chromium ([#22653](https://github.com/can1357/oh-my-pi/pull/22653) by [@will-bogusz](https://github.com/will-bogusz))
- Thinking panels now hide placeholder-only reasoning, including `reasoning unavailable`, without hiding real thinking from the same reply.
- Idle compactions now show one expandable divider with the trigger and token counts, including when reopening older sessions.
- In Tern, consecutive reasoning summaries now share one timeline and timer instead of starting another “Thinking…” section.
- Shake no longer leaves `[shaken ~N tokens …]` placeholders inside past tool calls, which led models to repeat those calls with the placeholder as their input. A large tool input is now dropped together with its output, and sessions shaken by earlier versions show those inputs intact again.
- Fixed raw SSE diagnostics keeping large decoded stream chunks in memory through short captured lines and event names ([#22612](https://github.com/can1357/oh-my-pi/pull/22612) by [@brendangreenley](https://github.com/brendangreenley)).
- Waking a parked subagent in the same process no longer brings hidden skills back into its prompt ([#22610](https://github.com/can1357/oh-my-pi/pull/22610) by [@shgew](https://github.com/shgew)).
- `find` reserves time to verify matches when the keyword scan or ranking stalls, and checks the strongest candidates first ([#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18853](https://github.com/can1357/oh-my-pi/issues/18853), [#22613](https://github.com/can1357/oh-my-pi/pull/22613) by [@Dave3991](https://github.com/Dave3991)).
- Shake, spotlight, smolscan, and per-turn pruning now trim history behind an OpenAI remote compaction when the active model reads that history instead of replaying the remote compaction.
- MCP OAuth logins now request the scope named by the server's `WWW-Authenticate` challenge (such as `offline_access`) over the resource's `scopes_supported`, so the login can be refreshed ([#22631](https://github.com/can1357/oh-my-pi/pull/22631) by [@loup-peluso](https://github.com/loup-peluso)).
- `/ultrafast` and a configured `ultrafast` tier now fall back to Fast on models such as GPT-6.3 Astra. `/ultrafast` reports the fallback instead of saying Ultrafast is enabled.
- rejected `/fast` and `/ultrafast` commands now fail instead of reporting success to ACP hosts
- An MCP OAuth login that expired without a refresh token, or whose refresh its authorization server refused, is no longer sent: the server is connected without credentials and a warning names the reason and `/mcp reauth`; a server that then refuses reports the login as needing renewal ([#22633](https://github.com/can1357/oh-my-pi/pull/22633) by [@loup-peluso](https://github.com/loup-peluso)).
- Closing one session under a supervisor that kills its process tree (such as Paseo) no longer takes down the shared omp daemon that other sessions use, and closing a session after its daemon connection was lost no longer fails with "Session lease daemon connection was lost" ([#22618](https://github.com/can1357/oh-my-pi/issues/22618))
- Removed `KEY=value` environment-assignment guessing from pasted secret detection; pasting now flags only known credential patterns, connection-URL passwords, and standalone high-entropy tokens.
- Tern shows compaction results once, on the token divider. Model switches, speed changes, tool toggles and settings saves no longer repeat what’s on screen. Command output and warnings stay readable in chat.
- Terminal program status (OSC 7501) and the title now report `working` as soon as you submit a prompt, instead of after its preparation finishes, and return to `idle` if the prompt is cancelled or fails before the turn starts ([#22637](https://github.com/can1357/oh-my-pi/issues/22637)).
- Provider warnings from a subagent’s task completion probe now identify the subagent’s session instead of its parent’s ([#22609](https://github.com/can1357/oh-my-pi/pull/22609) by [@shgew](https://github.com/shgew)).
- An `eval` cell that moved to the background no longer keeps its spinner turning, and the terminal repainting, after the call returns; finished tool cards always draw still ([#22585](https://github.com/can1357/oh-my-pi/pull/22585) by [@glowingsteam](https://github.com/glowingsteam)).
- Fixed queued ACP prompts hanging when their session is closed ([#22599](https://github.com/can1357/oh-my-pi/pull/22599) by [@jorgoose](https://github.com/jorgoose)).
- Fixed the status line usage segment staying blank on an idle session after switching model or account while a usage fetch was still running, until the next event or usage poll (none with `usage.refreshInterval` off) ([#22596](https://github.com/can1357/oh-my-pi/pull/22596) by [@jorgoose](https://github.com/jorgoose))
- Fixed a hidden goal-continuation turn sometimes starting while the exit prompt asks whether to remove this session's worktrees, writing into a worktree about to be removed ([#22597](https://github.com/can1357/oh-my-pi/pull/22597) by [@jorgoose](https://github.com/jorgoose))
- Fixed background `/compact handoff` summaries being discarded when threshold auto-compaction starts during generation ([#22600](https://github.com/can1357/oh-my-pi/pull/22600) by [@jorgoose](https://github.com/jorgoose)).
- Fixed an abort during the short delay before a TTSR retry leaving the TTSR abort flag set, so a later unrelated abort was treated as a silent TTSR rewind ([#22601](https://github.com/can1357/oh-my-pi/pull/22601) by [@jorgoose](https://github.com/jorgoose))
- A running session now uses an MCP OAuth login stored by another omp process (for example `/mcp reauth` in another terminal) on its next connect, instead of connecting without an `Authorization` header until it restarts ([#22632](https://github.com/can1357/oh-my-pi/pull/22632) by [@loup-peluso](https://github.com/loup-peluso)).
- ACP sessions now pick up rule and context-file edits made while `omp acp` runs; each `session/new`, `session/load` and `session/fork` reads them from disk ([#22627](https://github.com/can1357/oh-my-pi/pull/22627) by [@nick-maderight](https://github.com/nick-maderight))
- A session no longer keeps running after the `yield` that completes a workpool batch: it ends the run, as the task executor already did ([#22554](https://github.com/can1357/oh-my-pi/pull/22554) by [@Dangerboi](https://github.com/Dangerboi))
- In `/btw` questions and follow-ups, you can see pasted images instead of raw attachment tags and local file paths ([#22724](https://github.com/can1357/oh-my-pi/pull/22724) by [@wolfiesch](https://github.com/wolfiesch))

### Removed

- Removed the `read` tool's `rev` parameter; read files at a revision with `git://show/<rev>:<path>` instead.
- `/fast` and `/ultrafast` now update the model indicator in Tern without a redundant popup. Unsupported speeds show a warning instead, with `/fast on` suggested when available.
- Charts and SVG figures now draw their six series colors (`--c1`…`--c6`) distinct in every theme; in themes such as `mahogany` and `onyx` the first two series of a stacked bar no longer share one color ([#22605](https://github.com/can1357/oh-my-pi/issues/22605))

## [19.5.1] - 2026-12-11

### Added

- Added the CoralBricks subscription provider (`coralbricks-subscription`) for DeepSeek V4.1 Flash Value, DeepSeek V4.1 Flash Abliterated, and Amazon Ergo 1.0 Value. Its one-at-a-time plan limit defaults per subscription credential across omp processes in a config root, best-effort when the shared slot broker is unavailable ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Use `omp -p --output-schema <json|path>` to return a schema-valid result from a headless run, even with `--no-tools`. Text mode prints only the result JSON. Validation is strict by default; use `--output-schema-mode permissive` to opt out of strict mode. The run exits with code 4 if it produces no valid result ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- Press Escape before a turn produces any output to withdraw it and restore the prompt to the editor without leaving an empty interrupted turn.
- Large `read` results on Google AI Ultra Gemini 4 Carbon now use Snapcompact frames on the direct Google Interactions endpoint when `snapcompact.toolResults` is enabled ([#22401](https://github.com/can1357/oh-my-pi/pull/22401) by [@will-bogusz](https://github.com/will-bogusz)).
- Set `mnemopi.denseMinCosine` to control the minimum cosine similarity for vector-only memory recall. It overrides both `MNEMOPI_DENSE_MIN_COSINE` and the model default ([#21805](https://github.com/can1357/oh-my-pi/issues/21805)).
- JavaScript eval cells can cancel individual tool calls with `tool.<name>(args, { signal })` without stopping the cell or its other calls. Cancellation also stops a running shell command, and an already-aborted signal prevents the call from starting ([#22369](https://github.com/can1357/oh-my-pi/pull/22369) by [@gregheerkens](https://github.com/gregheerkens)).
- Inspect repositories with `git://status`, `git://log`, and `git://` diff ranges (`..` and `...`), with `?stat=1` and `?path=` filters. Use `read` with `rev` to inspect files or directories at a Git revision without checking it out ([#22495](https://github.com/can1357/oh-my-pi/pull/22495) by [@asuffield](https://github.com/asuffield), [#22497](https://github.com/can1357/oh-my-pi/pull/22497) by [@asuffield](https://github.com/asuffield)).

### Changed

- The Max In-Flight Requests settings editor shows a provider's plan limit, refuses a value above it, and says that clearing your limit keeps the plan limit. Step summaries skip plan-capped providers the same way they skip providers you capped ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Hashline edit errors show surrounding lines that can be used immediately to retry the edit. An edit header with no operations now lists the supported operation forms.
- `git://diff` and `git://commit` now preserve patches for large files and save patches larger than 64 KiB to `local://<N>.log` ([#22496](https://github.com/can1357/oh-my-pi/pull/22496) by [@asuffield](https://github.com/asuffield)).

### Fixed

- Separated the automatic thinking marker from the resolved thinking-level icon in the status line ([#22512](https://github.com/can1357/oh-my-pi/pull/22512) by [@akainth015](https://github.com/akainth015)).
- Corrected the environment variable guide: `PI_NO_SYNC_OUTPUT` disables synchronized terminal output only when set to `1`, and unused terminal flags are no longer listed ([#22538](https://github.com/can1357/oh-my-pi/pull/22538) by [@eggpeat](https://github.com/eggpeat)).
- When a response stream stalls, recovery now preserves text already shown and discards unfinished tool calls ([#22511](https://github.com/can1357/oh-my-pi/pull/22511) by [@yeongjunyoo](https://github.com/yeongjunyoo)).
- On macOS, Homebrew upgrades initiated by omp retain older versions to protect active sessions. Later upgrades try to remove unused versions according to Homebrew cleanup preferences. If cleanup is deferred, close sessions using older versions before running `brew cleanup can1357/tap/omp` ([#22529](https://github.com/can1357/oh-my-pi/pull/22529) by [@AbyssSkb](https://github.com/AbyssSkb)).
- The status line’s `cache_hit` rate now reflects only the main agent’s assistant turns since the most recent compaction or reset, excluding auxiliary and subagent calls ([#22366](https://github.com/can1357/oh-my-pi/issues/22366)).
- Headless runs with `-p --wait-async` now wait for shell jobs with a finite timeout so the model receives their results. Without the flag, those jobs remain observe-only ([#22422](https://github.com/can1357/oh-my-pi/issues/22422)).
- Observe-only background jobs no longer invalidate a subagent’s completed `yield`. Running-job notices now list only jobs that keep the run open ([#22457](https://github.com/can1357/oh-my-pi/pull/22457) by [@Dangerboi](https://github.com/Dangerboi)).
- Structured subagent reminders now identify the final chance to submit a complete `yield`, explain when workpool workers must return a keyed item, and clarify strict-mode requirements in task and `yield` retries ([#22456](https://github.com/can1357/oh-my-pi/pull/22456) by [@Dangerboi](https://github.com/Dangerboi)).
- When a subagent run reopens, newly yielded sections can replace its previous result. Finalizing without data no longer pulls in sections from before that finalization ([#22458](https://github.com/can1357/oh-my-pi/pull/22458) by [@Dangerboi](https://github.com/Dangerboi)).
- The setting to hide thinking blocks now also hides them while responses stream ([#22414](https://github.com/can1357/oh-my-pi/issues/22414)).
- Session titles made from leaked model control tokens are discarded and regenerated on the next turn ([#22502](https://github.com/can1357/oh-my-pi/pull/22502) by [@Xytronix](https://github.com/Xytronix)).
- URL reads no longer launch a headless browser when `browser.enabled` is off ([#22403](https://github.com/can1357/oh-my-pi/issues/22403), [#22427](https://github.com/can1357/oh-my-pi/pull/22427) by [@Yahiro025](https://github.com/Yahiro025)).
- HTML session exports now show Python code and output in the transcript, with searchable code previews in the sidebar ([#22531](https://github.com/can1357/oh-my-pi/pull/22531) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- Non-interrupting stream rules now fire on retried tool calls when the original turn failed, such as after a rate limit ([#22484](https://github.com/can1357/oh-my-pi/pull/22484) by [@Xytronix](https://github.com/Xytronix)).
- `history://current` and `history://current/full` now honor `?detail=`, `?budget=`, and `?turns=` just like `history://<id>`. Invalid `?detail=` values now report the supported kinds and levels ([#22441](https://github.com/can1357/oh-my-pi/pull/22441) by [@wolfiesch](https://github.com/wolfiesch)).
- Experimental context rollover now preserves the original request alongside later user corrections and cancellations that are still in the retained conversation ([#22429](https://github.com/can1357/oh-my-pi/pull/22429) by [@vgy789](https://github.com/vgy789)).
- When a setting changes a tool’s parameters mid-session, the tool catalog in the system prompt now updates to match. This includes Gemini’s default configuration ([#22509](https://github.com/can1357/oh-my-pi/pull/22509) by [@Xytronix](https://github.com/Xytronix)).
- ACP sessions closed in plan mode now reopen in ACP with the model and effort used before planning. Opening the same session in the terminal UI resumes it in plan mode ([#22426](https://github.com/can1357/oh-my-pi/pull/22426) by [@antiquelooper](https://github.com/antiquelooper)).
- The task tool’s agent list now shows each agent’s configured model override or frontmatter model, including fallback candidates in order ([#22485](https://github.com/can1357/oh-my-pi/pull/22485) by [@Xytronix](https://github.com/Xytronix)).
- Switching models now respects the new model’s Snapcompact frame rules even when both models use the same primary frame size ([#22399](https://github.com/can1357/oh-my-pi/pull/22399) by [@will-bogusz](https://github.com/will-bogusz)).
- Structured subagent results preserve JSON-looking strings as written when the schema already accepts them ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- The model frontier chart no longer plots TEE and Vertex AI MaaS routes as duplicate models. Workers and the main thread now report consistent intelligence and speed ratings when providers classify the same model ID differently ([#22431](https://github.com/can1357/oh-my-pi/pull/22431) by [@wolfiesch](https://github.com/wolfiesch)).
- Failed ACP `session/prompt` requests now include the provider’s error message, such as a usage-limit or invalid-model error ([#22407](https://github.com/can1357/oh-my-pi/issues/22407)).
- Approving a plan and compacting context now uses the model selected under “continue with” even when planning did not use a dedicated `plan` model ([#22392](https://github.com/can1357/oh-my-pi/issues/22392)).
- RPC `select` prompts for tool approvals now include `approval: true` so headless hosts can display them as permission requests ([#22046](https://github.com/can1357/oh-my-pi/issues/22046), [#22406](https://github.com/can1357/oh-my-pi/pull/22406) by [@sachinsingh018](https://github.com/sachinsingh018)).
- Hindsight now preserves the final turns when a session ends during a memory write and retries the save on the next start. `full-session` mode updates the existing session document, while `last-turn` mode saves the final turns separately ([#22024](https://github.com/can1357/oh-my-pi/issues/22024)).
- Sessions and advisors that switch to a fallback model during a long tool loop now return to the primary model on the next turn after its cooldown ends, without requiring a new prompt ([#22363](https://github.com/can1357/oh-my-pi/pull/22363) by [@sjawhar](https://github.com/sjawhar)).
- In Tern, pressing Escape twice opens rewind with the latest item selected, even if you quickly press Escape a third time.
- Saved `wait` results no longer include live bash widgets, which can contain text from intermediate pipes ([#22556](https://github.com/can1357/oh-my-pi/issues/22556)).
- Fixed first-turn memory auto-recall (Hindsight, Mnemopi) searching the injected skill instructions instead of what you typed after `/skill:<name>` ([#22543](https://github.com/can1357/oh-my-pi/issues/22543))

## [19.5.0] - 2026-12-11

### Breaking Changes

- Use `@int:` (Integrations) in place of `@mcp:` and rename the theme symbol `mention.mcp` to `mention.integration`.

### Added

- Select Computer use or Browser via `@computer`, `@browser`, or `@int:` and send your prompt to enable it for the session.
- Right-click a running or queued job in Tern’s working row to view its details or cancel it individually.
- Recover from repeated reasoning-only refusals by trying configured fallbacks, then retrying once at a lower reasoning effort when available, without sharing tool output with another model. The next tool round uses the original effort.
- Use `/handoff --local` to save a reviewable brief for a fresh session in the same workspace, even if the provider refuses or is offline. The brief includes the task, tool outcomes, and paths referenced by tool calls, but excludes assistant reasoning and raw tool output.
- Opt in to Save Refused Requests under Settings → Providers → Privacy (`providers.anthropic.dumpRefusals`) to save refused Claude requests and partial replies to `~/.omp/logs/http-400-requests/`. Each report shows response events in order, with timing and token counts; raw payloads are kept in a separate private log.
- Run slash commands and subcommands without sending your draft. Enter runs the selected command, and Tab completes a command name or runs the highlighted subcommand.
- Move a Tern session with the folder picker in the composer, which runs `/move` for the selected directory.
- Enable `providers.webSearchProviderChoice` to let the model select a configured search engine for each `web_search` call. If the selected engine fails, the call reports the failure instead of falling back ([#21775](https://github.com/can1357/oh-my-pi/pull/21775) by [@Xytronix](https://github.com/Xytronix)).
- Inspect the shared context given to newly spawned subagents by expanding it above their assignments.
- Follow running `/tan` tangents in live Tern cards without interrupting the main conversation. Cards show current activity, then the full report with duration, token usage, and cost. Click a card header to message the tangent directly; its reply appears in a separate card without waking the main agent.

### Changed

- Tern renders streamed images at their final size as soon as they appear and places consecutive images side by side.
- Prompt-cache warming now uses only known low-cost refreshes: first-party Anthropic pre-warming and one-token Amazon Bedrock Converse requests. OpenRouter, gateways and proxies, Factory Droid, and Bedrock’s Anthropic Messages routes let their caches expire instead. If an Anthropic endpoint rejects pre-warming, OMP stops refreshing rather than replaying the request.
- The `cache` indicator assumes a five-minute prompt-cache lifetime when the model declares none. For Claude subscriptions, `providers.anthropic.cacheKeepalive` is now on by default: while it keeps the cache warm, OMP skips its own refresh requests and does not compact on resume.
- Idle compaction (`compaction.idleEnabled`) is now on by default. After the prompt cache goes cold, sessions over 200K tokens compact before the next prompt using Spotlight, or shake if Spotlight is unavailable. Compaction labels identify the method and mark cold resumes with a snowflake or `[cold]` in ASCII. Disable idle compaction under Settings → Context → Idle Compaction.
- Removed the “Carry Foreign Reasoning to Claude” setting. Tool results no longer include notes from another model’s reasoning, and archived reasoning is excluded from Claude’s history and archive tools and from SDK profiler display snapshots. Saved transcripts and native reasoning replay are unchanged.
- Returning from a subagent updates only new or changed messages in the main transcript instead of redrawing the conversation.
- File mentions and path completion no longer suggest OS metadata files such as `.DS_Store`, AppleDouble sidecars, `Thumbs.db`, and `desktop.ini`.
- The default edit mode is now `sloppy`. Start edits with `@@:open path`; pair `@@:find` with `@@:rep` for one match or `@@:repn` for all matches, or use `@@:before` and `@@:after` to insert text. Edit bodies use raw source text; escape literal header lines with a leading backslash.
- Tern’s wait consoles show the current shell step, or the last completed step, instead of a clipped copy of the script.
- `/tan` output identifies tangents by name rather than job ID.
- Imports from Claude Code, Codex, and Antigravity display recorded calls as native OMP tool cards, with details such as exit codes, line numbers, and diffs. Imported plans become session todos, and Claude Code `!` commands appear as bash executions with their recorded output.
- Import pickers now work like `--resume`: they show sessions from the current folder by default, and Tab switches to sessions from all projects.
- `--from-codex` supports newer Codex sessions, including code-mode scripts displayed as `eval` cards and replies recorded only as turn items.
- Imported Codex and Claude Code sessions no longer display injected context and notifications as your prompts, but the model still receives them. Claude Code slash commands run with arguments are displayed as `/name args`.
- `/move` changes the directory of an empty session without adding a transcript notice.
- Tern and the terminal show readable summaries of eval helper calls, including targets, results, and errors. Tern also supports expandable result details and shows phases and agents the cell is waiting on.
- `omp mv` supports moves across filesystems and, with a compatible daemon, pauses and resumes live sessions at the new location without stopping their processes. Moves still work without daemon coordination.
- Install scripts and automatic WebKit installation verify Stencil’s signed release manifest and use its checksums to validate downloads. Install scripts now require `openssl` on macOS and Linux ([#22419](https://github.com/can1357/oh-my-pi/pull/22419) by [@H4vC](https://github.com/H4vC)).
- Search ranking, table charts, parallel-task planning, and memory recall use fewer input tokens in judge requests.
- The judgment cache uses about one-third as much disk space and retains the newest 10,000 answers per question across judge models. Existing caches migrate automatically in the background.
- The jobs sheet follows output redirected to a file or pipe. You can pin an output source from the menu and switch back with Follow live.
- Tern’s rewind page shows branch counts on the turns where conversations fork and lets you compare branches side by side. At a fork, Left and Right stay within its branches. Up and Down let you select individual messages, reasoning blocks, reply text, or tool calls; rewinding keeps the selected item and any corresponding tool results, while later content stays on the old branch.

### Fixed

- Rewind shows alternate branches even when a reminder or model change was recorded between turns.
- The browser side panel honors the installing OMP instance’s `PI_CONFIG_DIR`, `PI_NATIVES_DIR`, and `XDG_*_HOME` paths even when the browser starts without your shell profile. This preserves existing logins and prevents duplicate native add-ons that macOS may block ([#22524](https://github.com/can1357/oh-my-pi/issues/22524)).
- The model picker reports “pricing unknown” rather than “free” for Cursor models without a known rate ([#22528](https://github.com/can1357/oh-my-pi/issues/22528)).
- Unranked `find` matches preserve source indentation, including tabs when copying snippets in Tern.
- `--from-codex` imports compressed `.jsonl.zst` session logs.
- Manual and automatic shakes preserve the visible chat history while reducing the context sent to the model. Switching models checks whether compaction is needed before the next prompt, automatic compaction shows progress immediately, and repeated auto-shakes no longer briefly freeze the terminal.
- Local text prediction no longer crashes while compiling shaders on macOS 27.
- Failed requests show a single error in Tern, including when retries are exhausted.
- Backspace at the start of a Tern draft removes its `?`, `!`, or `$` mode chip.
- Table charts interpret scores such as `24/24` consistently even when row labels contain slashes, and no longer plot unrelated quantities on the same axis.
- On macOS, Antigravity CLI imports preserve session titles and hide auxiliary conversations even when `agy` is not running ([#22434](https://github.com/can1357/oh-my-pi/pull/22434) by [@wolfiesch](https://github.com/wolfiesch)).
- `omp mv` finishes in seconds rather than minutes on large session stores.
- Chat text preserves shell and template interpolations such as `${a}-${b}` instead of rendering them as math.
- Reduced UI stalls during model selection, request preparation with browser tools enabled, judge and background-job activity, and extension provider synchronization.
- Selecting a background job step that redirects output to a file shows the file’s live output instead of “No output yet.”
- Reduced UI stalls when checking long conversations for secrets or processing tool output with Spotlight.
- Fixed UI freezes when opening large sessions or resuming long sessions with background agents.
- OMP no longer freezes when another process locks the judgment cache.
- Syntax highlighting no longer freezes the UI on large Git diffs.
- `/force` reports when the current model cannot force a tool (including Claude Opus 5.5 and Sonnet 5.5), and eager todos use a reminder instead of claiming a forced call ([#22468](https://github.com/can1357/oh-my-pi/issues/22468)).
- On Windows, headed managed Chromium (`headed: true`) opens a visible desktop window instead of a hidden one ([#22459](https://github.com/can1357/oh-my-pi/issues/22459))

## [19.4.11] - 2026-12-10

### Breaking Changes

- A `disabledExtensions` list in a project config or a `--config` file now adds to the global list instead of replacing it, so an extension disabled globally stays disabled there unless that layer lists it in `enabledExtensions`; `disabledExtensions: []` still clears it ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- SDK: `cfgDisabledExtensions` is now the read-only effective list; write `cfgDisabledExtensionList` instead ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Added

- Import Antigravity CLI (`agy`) conversations with `omp --from-agy` or `/resume @agy`: prompts, replies, thinking, tool calls with their results, images, agy's compactions, and the agy model and effort carry over ([#22386](https://github.com/can1357/oh-my-pi/pull/22386), with [#21005](https://github.com/can1357/oh-my-pi/pull/21005) by [@wtfsayo](https://github.com/wtfsayo))
- Caption each tool-calling step in one plain-English line above its usage metrics with `display.stepSummaries`, written by the `tiny` model role from the step's text, tool calls, and results ([#17456](https://github.com/can1357/oh-my-pi/pull/17456) by [@wolfiesch](https://github.com/wolfiesch))
- `enabledExtensions` setting: keeps an extension on even where another config layer disables it, e.g. a project re-enabling a global disable ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Changed

- `omp update`, auto-update and the update notice install only builds whose signed build manifest verifies against Stencil's release key, taking the file's size and checksum from that manifest; a build without one is refused ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))
- `omp update --force` no longer downgrades to an older build than the one running ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))

### Fixed

- `/tree` (entry list and Branches graph), `/rewind` and `/resume` no longer grow one lane or nesting level per rewind: side branches close before the line they left continues at its own depth, and graphs or `/rewind` branch columns wider than the sheet show the ones around the selection with the rest behind `…`
- `/fork` inside Tern during a session's first turn opens the fork in a new pane instead of aborting the turn and forking in place; `/fork pane|window` in a multiplexer no longer launches the fork on a session file that was not written yet
- Local ONNX title models (e.g. LFM2.5 230M) load again instead of failing with `Cannot access 'worker' before initialization` (shown minified as `'l'` in release builds)
- `/extensions` no longer copies a project's `disabledExtensions` into the global config when an item is toggled; an item another config layer disables or re-enables shows why its switch is blocked instead of silently doing nothing ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- Fixed images and charts in Windows Terminal looking squashed and blurry when the profile sets a custom cell width or height (`font.cellWidth` / `font.cellHeight`); `/debug` terminal info shows the cell size images are laid out in ([#22385](https://github.com/can1357/oh-my-pi/pull/22385) by [@nszceta](https://github.com/nszceta)).

## [19.4.10] - 2026-12-09

### Breaking Changes

- The Bash tool no longer accepts `async`. Use `cmd &` to return immediately; `notify` watches output without backgrounding the command. Bash and eval now share a 60-second foreground window, and `async.enabled`, `bash.autoBackground.*`, and `eval.autoBackground.*` have been removed.
- The `bash.reapBackground` setting has been removed. Interactive sessions stop unregistered shell children at session end, even with `nohup`. Non-interactive sessions do not clean up external children or expose `o2ctl services`; work inside the embedded shell still ends with the host.
- Extension widgets and `onTerminalInput` listeners are scoped to a conversation. Register them again in `session_switch` when `/new`, `/resume`, `ctx.newSession`, or `ctx.switchSession` changes conversations. Forks, branches, and cancelled switches keep existing registrations ([#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).

### Added

- Added `task.agentCacheRetentionOverrides` to set `providers.cacheRetention` per spawned agent by exact name (for example `reviewer: short` while the main session stays on `auto`); the entry also covers that agent's cache warming and cold revive, and is not inherited by its own children ([#22154](https://github.com/can1357/oh-my-pi/pull/22154) by [@ZiwayZhao](https://github.com/ZiwayZhao))
- Added `composer.predictionTimeoutMs` (default 15000): how long a composer prediction may take before it is abandoned, for slow providers where the built-in 15 seconds was too short ([#22244](https://github.com/can1357/oh-my-pi/issues/22244), [#22337](https://github.com/can1357/oh-my-pi/pull/22337) by [@thekitaev](https://github.com/thekitaev))
- Import a saved Claude Code conversation into a specific checkout without starting a model turn with `omp session import-claude <transcript.jsonl> --cwd <dir>` ([#22184](https://github.com/can1357/oh-my-pi/pull/22184) by [@redfellow](https://github.com/redfellow)).
- Added the `browser.relayBrowser` setting: `omp browser-relay install` and `chill` act on the browser it names instead of always on Google Chrome, and Helium joins the supported browsers ([#22311](https://github.com/can1357/oh-my-pi/pull/22311) by [@peterrauscher](https://github.com/peterrauscher))
- Added `hindsight.conversationTags` to label synced Hindsight conversations without changing manual memory writes or recall ([#22282](https://github.com/can1357/oh-my-pi/pull/22282) by [@jerviscui](https://github.com/jerviscui)).
- Added `task.maxIdleAgents` to limit how many finished subagents stay in memory. The default is 16; older idle agents are parked and restored when messaged. Set it to `0` to remove the limit.
- RPC sessions emit `advisor_catchup_start` with advisor names and `advisor_catchup_end` when a turn boundary waits for advisor review.
- Enable `dev.perfSampling` (off by default) to capture CPU hotspots and event-loop stalls during agent runs. Use `/perf [days]` to inspect the results, with charts in Tern.
- Background shell commands started with `&`, including `nohup` or `disown`, get job IDs. Use `wait` for completion and new output, or browse and search `proc://` for job status and output streams ([#22315](https://github.com/can1357/oh-my-pi/pull/22315) by [@alphastorm](https://github.com/alphastorm)).
- `tab.waitForText` accepts regular expressions against rendered page or selector text, and `tab.goto` accepts URLs relative to the current page.
- `pi.registerProvider` accepts a `credentials` source for externally refreshed OAuth logins alongside locally stored accounts.
- Set `statusLine.segmentOptions.path.truncate` to `end` to keep the beginning of a shortened path. The default, `start`, still keeps the end ([#22152](https://github.com/can1357/oh-my-pi/pull/22152) by [@ZiwayZhao](https://github.com/ZiwayZhao)).
- `web_search` supports Google Search grounding with a Google AI Ultra login (`google-ai-ultra`).
- `omp collab list --json` reports `inputKind` (`approval`, `ask`, or `dialog`) while the host is waiting for input ([#22028](https://github.com/can1357/oh-my-pi/pull/22028) by [@alphastorm](https://github.com/alphastorm)).
- `generate_image` can use an Antigravity CLI login as a fallback after API-key image providers.
- ACP clients receive live notifications when automatic model retries start and end ([#21955](https://github.com/can1357/oh-my-pi/issues/21955), [#22172](https://github.com/can1357/oh-my-pi/pull/22172) by [@wufei-png](https://github.com/wufei-png)).
- Added `omp spot` to rank and highlight lines in a file or piped input using Stencil Spotlight. Use `--query` to rank for a goal, `--json` for raw scores, and `--name` to label input.
- Added `omp render-system` to inspect the system prompt for a fresh session or pipe it into `omp spot`. It supports print mode, model and template selection, context exclusions, and viewing individual or all tool prompts.
- Added `omp mv --virtual` to transfer sessions, prompt history, and recaps after moving a project directory yourself. Existing sessions at the destination are preserved.

### Changed

- In ask swipe decks, use `↑` or `k` to attach a note to a card, `s` to skip, and `↓` to revisit the previous card without losing its answer. Tern also lets you preview cards by hovering over the navigation dots and jump to them by clicking.
- `/shake` elision and shake or Spotlight compaction now move older thinking blocks to the `local://` spill while preserving recent thinking and blocks the provider replays natively.
- Running Bash and eval jobs show their latest output and elapsed time below the working row. In supported Tern versions, click a row or use `/jobs` to open the jobs sheet; the tray now shows only agents.
- Bash sets `PYTHONUNBUFFERED` only for the Python program it launches, not for other commands or that program’s children. Use `unset PYTHONUNBUFFERED` to disable it.
- `/compact` suggests `spotlight` only for Stencil accounts with confirmed access. Completion can check access once if it is unknown; OMP processes share the result, remembering access until login expires and refusals for six hours.
- Spotlight ranks long inputs without clipping individual lines, rejects requests over 32 MiB before upload, and lets `find` rank filenames beyond its initial shortlist.
- Spotlight groups repeated lines without hiding changed values and shows the full passage on a narrower follow-up, even when switching between `read` and Bash.
- Large arrays and deeply nested values in tool arguments and JSON results now use compact, indexed previews.
- Browser selector waits without an explicit timeout fail sooner when nothing matches. Browser errors identify obstructing elements when applicable and suggest `waitUntil: "domcontentloaded"` when a page never finishes loading.
- `/modelpreset` opens on the active preset and filters as you type ([#22210](https://github.com/can1357/oh-my-pi/issues/22210)).
- `/annotate` on a local file inserts only `path:line — note` entries instead of the full file ([#22158](https://github.com/can1357/oh-my-pi/issues/22158)).
- `/session` counts provider calls even when the provider reports no token usage ([#22200](https://github.com/can1357/oh-my-pi/issues/22200)).
- Mounted tool commands accept `--help` alongside invocation arguments, space-separated boolean values such as `--comments false`, and JSON objects for map parameters ([#22234](https://github.com/can1357/oh-my-pi/issues/22234), [#22307](https://github.com/can1357/oh-my-pi/issues/22307)).
- Mounted extension commands can receive the current shell directory through parameters marked `"x-omp-path": "cwd"` and exempt remote paths from local checks with `"x-omp-path": false` ([#22234](https://github.com/can1357/oh-my-pi/issues/22234)).
- `omp size-bench` runs all models concurrently by default; use `--par` to limit concurrency.
- Prewalk lets the planning model inspect the code before asking for a plan, including on `/prewalk restart` and automatic prewalk runs.

### Fixed

- Fixed extension `mode_changed` handlers getting `busy` from `ctx.sessionModes.set()` when a resumed session restores a saved mode
- Fixed `ctx.sessionModes` being exposed to extension handlers serving an advisor; it is now `undefined` there, as documented for subagents
- Fixed cache warming refreshing too late, or after the entry expired, when a response reported a different cache retention tier than assumed at send ([#22273](https://github.com/can1357/oh-my-pi/issues/22273), [#22356](https://github.com/can1357/oh-my-pi/pull/22356) by [@koeria](https://github.com/koeria))
- Secret placeholders minted earlier in a session keep resolving in tool arguments after `secrets.enabled` is switched off and after `branch`, `fork` or a `/btw` branch, instead of reaching the shell raw, where `$$` expanded to its PID ([#22257](https://github.com/can1357/oh-my-pi/pull/22257) by [@harshaygadekar](https://github.com/harshaygadekar))
- The subagents dock nests subagents under the agent that spawned them, showing each child by its own name and keeping a dim placeholder row for a parent that has already finished ([#22181](https://github.com/can1357/oh-my-pi/pull/22181) by [@Serein-Zhang](https://github.com/Serein-Zhang))
- `omp --restore` and `/restart` no longer fail a workpool worker cut off in its second or later batch with `schema_violation: missing required fields` naming its first batch's items; the restored batch is checked against its own items ([#22352](https://github.com/can1357/oh-my-pi/pull/22352) by [@joswha](https://github.com/joswha))
- A woken subagent that yielded while its own background job still ran, then answered the job's outcome without yielding again, no longer publishes that outdated `yield` as its result: `agent://<id>` keeps its last accepted result ([#22353](https://github.com/can1357/oh-my-pi/pull/22353) by [@joswha](https://github.com/joswha))
- `/skill:` chips whose `SKILL.md` path contains Markdown-sensitive characters such as `@` keep their link and color instead of rendering the path fragment ([#22350](https://github.com/can1357/oh-my-pi/pull/22350) by [@nurseiit](https://github.com/nurseiit))
- A subagent that answers a message or a typed prompt after it has finished, without a new `yield` or final text, no longer shows as failed in the tray and fleet receipts (which offered Retry) while its answer reached the waker; such a turn fails only on an error, an abort, an unanswered tool result or a finalize throw ([#22348](https://github.com/can1357/oh-my-pi/pull/22348) by [@joswha](https://github.com/joswha))
- Fixed background `task` subagents staying marked as running when cancelled before execution or when result finalization fails ([#22205](https://github.com/can1357/oh-my-pi/pull/22205) by [@asuffield](https://github.com/asuffield)).
- Extensions importing `@oh-my-pi/pi-coding-agent/cli-commands` resolve it from a compiled binary: the subpath is now an explicit export, so the bundled registry carries a loader for it ([#22254](https://github.com/can1357/oh-my-pi/issues/22254), [#22279](https://github.com/can1357/oh-my-pi/pull/22279) by [@koeria](https://github.com/koeria))
- Codex and Kiro accounts added after model discovery now participate in load balancing and are eligible for `/ultrafast` when their plan supports it.
- `omp git` AI staging includes imports and callers required by selected changes and stages new files before applying hunks ([#22186](https://github.com/can1357/oh-my-pi/pull/22186) by [@MonsieurBarti](https://github.com/MonsieurBarti)).
- Dropping a video into an `ask` free-text field inserts its path instead of freezing the form.
- Long sessions no longer accumulate memory with each compaction. Older content remains available in the session tree, exports, and history.
- Bash and eval operations that change many files now cap the number and size of diff cards and summarize the remaining changes.
- Turns no longer remain stuck waiting for background work after the last result settles or while an independent `/tan` is running.
- Fixed Windows live dictation failing with `LoadLibrary failed` when the voice activity detector loaded before a cached Whisper model ([#22342](https://github.com/can1357/oh-my-pi/issues/22342)).
- `/tan` no longer creates an assignment todo it cannot complete when the `todo` tool is unavailable.
- The working row now shows advisor review instead of a finished tool and no longer sticks after a cancelled `/skill:` command or disappears after maintenance ([#20313](https://github.com/can1357/oh-my-pi/issues/20313), [#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).
- EPUB, PowerPoint, and Excel conversion preserves numeric-looking text and identifies the archive member containing malformed XML.
- Terminal hyperlinks retain their labels without exposing hidden URLs in session titles or plain-text previews.
- SDK task, Vibe, and extension subagents now use the parent session’s custom storage so their transcripts survive restarts ([#22327](https://github.com/can1357/oh-my-pi/issues/22327)).
- Prewalk no longer loops on read-only tasks and makes the `todo` tool available for planning even when `todo.enabled` is off, until `/new` ([#22247](https://github.com/can1357/oh-my-pi/pull/22247) by [@flyzstu](https://github.com/flyzstu)).
- Streaming replies appear below preceding extension messages, hook messages, file mentions, and IRC cards in the correct order ([#22245](https://github.com/can1357/oh-my-pi/pull/22245) by [@YibaiMeng](https://github.com/YibaiMeng)).
- Detached child processes are no longer reported as leftovers while their background job is still running.
- CPU profiles and `.cpuprofile` summaries redact regular expression sources that could contain secrets.
- Eval preserves printed lines that mix structured values and text, renders repeated prints consistently, and displays more than 16 structured results per cell.
- Session mentions display conversation titles, and `@` completion finds running sessions across projects.
- Failed turns are saved and emit `message_end` even if session bookkeeping fails. ACP and logs distinguish agent failures from provider failures.
- Tern selects the first visible match rather than a hidden duplicate. Browser uploads support file inputs hidden behind styled controls, and `tab.scrollIntoView` reaches elements inside nested scroll containers.
- Browser screenshots handle pages that have not yet rendered a frame. In `tab.run`, `page.screenshot({ path })` saves files on WebKit and cmux and reports unsupported options by name ([#22317](https://github.com/can1357/oh-my-pi/pull/22317) by [@alphastorm](https://github.com/alphastorm)).
- Python programs launched by Bash no longer see OMP’s internal hook module, and relative interpreter paths such as `.venv/bin/python` use the intended virtual environment ([#22309](https://github.com/can1357/oh-my-pi/issues/22309), [#22316](https://github.com/can1357/oh-my-pi/pull/22316) by [@alphastorm](https://github.com/alphastorm)).
- `/login` shows the full, copyable sign-in URL for grouped providers when the dialog has room ([#22303](https://github.com/can1357/oh-my-pi/pull/22303) by [@koeria](https://github.com/koeria)).
- `git worktree add -b` no longer creates a Write card or `/commit` entry for every checked-out file ([#22291](https://github.com/can1357/oh-my-pi/issues/22291)).
- Pressing Enter again on an empty composer no longer cancels a queued message that is already being sent after an interrupt.
- The connection line appears when switching to an agent with a waiting or stalled request, counts SSE keep-alives as pings, and preserves the silence notice when a stream goes quiet after replying.
- Spotlight reports proxy and Cloudflare errors concisely, including the Cloudflare ray ID when available, instead of dumping HTML.
- Debug commands and reports now cover live subagents and advisors, including provider requests and streams, without hanging on unresponsive workers. The raw stream viewer and F5 restart follow the viewed agent.
- Collab guests no longer retain stale retry, compaction, or terminal progress indicators after the host goes idle or they leave the room. Guests with write access can review and approve submitted plans without returning to the terminal ([#22275](https://github.com/can1357/oh-my-pi/pull/22275) by [@asuffield](https://github.com/asuffield), [#22029](https://github.com/can1357/oh-my-pi/pull/22029) by [@alphastorm](https://github.com/alphastorm)).
- Subagent and speculative compaction indicators stop when work finishes. Compaction rows retain their label and elapsed time when you switch focus ([#22274](https://github.com/can1357/oh-my-pi/pull/22274) by [@asuffield](https://github.com/asuffield), [#22204](https://github.com/can1357/oh-my-pi/pull/22204) by [@asuffield](https://github.com/asuffield)).
- Terminal title and progress indicators clear on startup failure and shutdown and reflect main-session work even when a subagent is focused. Menus you open yourself no longer trigger waiting-for-input alerts ([#22276](https://github.com/can1357/oh-my-pi/pull/22276) by [@asuffield](https://github.com/asuffield)).
- Selective commits handle very large files without stack overflows and work in reftable repositories. Old drafts expire once their combined file text exceeds 32 million characters, while the newest draft stays available ([#22238](https://github.com/can1357/oh-my-pi/issues/22238)).
- Named Bash services use the requesting project’s `.env` rather than the project that started the shared daemon. The daemon now honors `OMP_DAEMON_IDLE_GRACE_MS` ([#22264](https://github.com/can1357/oh-my-pi/issues/22264)).
- Cursor native edits can write to internal URLs such as `local://` ([#22146](https://github.com/can1357/oh-my-pi/pull/22146) by [@eggpeat](https://github.com/eggpeat)).
- ACP `session/cancel` sends terminal `failed` updates for open tool calls so client cards stop spinning ([#22194](https://github.com/can1357/oh-my-pi/pull/22194) by [@asuffield](https://github.com/asuffield)).
- Progress indicators clear when MCP connections, model downloads, `/cleanse`, or login stop progressing. Cancelled tool cards and historical or evicted job replays no longer show live animations or timers ([#22202](https://github.com/can1357/oh-my-pi/pull/22202) by [@asuffield](https://github.com/asuffield), [#22201](https://github.com/can1357/oh-my-pi/pull/22201) by [@asuffield](https://github.com/asuffield), [#22206](https://github.com/can1357/oh-my-pi/pull/22206) by [@asuffield](https://github.com/asuffield)).
- Closing OMP no longer interrupts SSH commands another session is running over a shared connection ([#22256](https://github.com/can1357/oh-my-pi/pull/22256) by [@4evy](https://github.com/4evy)).
- Cancelling an automatic retry stops pending and in-flight attempts and clears the retry indicator. One Esc is enough, with confirmation when `input.confirmInterrupt` is enabled. Model fallback runs once quota retries are exhausted ([#22136](https://github.com/can1357/oh-my-pi/pull/22136) by [@dagurval](https://github.com/dagurval)).
- Tools in the same message wait for preceding `local://` writes, so `propose` reviews the plan just written instead of an older version ([#22180](https://github.com/can1357/oh-my-pi/issues/22180)).
- Resuming a session file from a named profile selects that profile and rejects a conflicting `--profile` ([#22120](https://github.com/can1357/oh-my-pi/issues/22120)).
- Custom `SYSTEM.md` content is separated from appended skills, rules, and secret placeholders by a blank line ([#22208](https://github.com/can1357/oh-my-pi/issues/22208)).
- `git://` reads and completions, plus unqualified `issue://`, `pr://`, and `mr://` reads, use the session’s active child checkout ([#22318](https://github.com/can1357/oh-my-pi/pull/22318) by [@alphastorm](https://github.com/alphastorm)).
- Tool approval prompts pause the Bash timeout while you decide and close when the run ends. You can navigate and confirm approval choices while composing a draft; confirming Deny still sends the draft as steering input ([#22214](https://github.com/can1357/oh-my-pi/issues/22214), [#22074](https://github.com/can1357/oh-my-pi/issues/22074), [#22171](https://github.com/can1357/oh-my-pi/pull/22171) by [@koeria](https://github.com/koeria)).
- `/settings` and `/model` update immediately even when the main config file is also listed in `PI_CONFIG_FILES` or `--config` ([#22221](https://github.com/can1357/oh-my-pi/issues/22221)).
- `read` correctly reports login and bot-check pages instead of treating successful HTTP responses as failed fetches ([#22236](https://github.com/can1357/oh-my-pi/issues/22236)).
- `glob` preserves the search path when the separate `pattern` is empty or whitespace-only ([#22232](https://github.com/can1357/oh-my-pi/pull/22232) by [@eggpeat](https://github.com/eggpeat)).
- ACP clients restore saved plain-text user, developer, and custom messages when loading sessions ([#22225](https://github.com/can1357/oh-my-pi/pull/22225) by [@sjawhar](https://github.com/sjawhar)).
- `/loop` waits until the composer is empty rather than replacing an unsent draft ([#22216](https://github.com/can1357/oh-my-pi/pull/22216) by [@Quentin-M](https://github.com/Quentin-M)).
- The status line’s `cache` marker turns cold when the prompt cache expires, even without a `time` segment ([#22211](https://github.com/can1357/oh-my-pi/issues/22211)).
- If an active session transcript is deleted externally, the next save recreates the full transcript ([#22160](https://github.com/can1357/oh-my-pi/pull/22160) by [@itsvedantkumar](https://github.com/itsvedantkumar)).
- Starting or resuming a session no longer hangs on an unresponsive network mount; repository lookup times out after five seconds ([#22147](https://github.com/can1357/oh-my-pi/pull/22147) by [@yigithanyigit](https://github.com/yigithanyigit)).
- Redis session storage lists only its own sessions when its key prefix contains wildcard characters or backslashes ([#22263](https://github.com/can1357/oh-my-pi/pull/22263) by [@sjawhar](https://github.com/sjawhar)).
- `omp size-bench` gives models that reason despite disabled reasoning enough room to answer and marks truncated non-answers as unscored.
- Anthropic remote compaction preserves retained tool results in summaries when an extension adds messages through a `context` hook ([#22308](https://github.com/can1357/oh-my-pi/issues/22308)).
- `edit.autoRepair` no longer overwrites concurrent saves. Auto-repair and magic edits also omit prompt and reply contents from `model_usage.completion` entries ([#22270](https://github.com/can1357/oh-my-pi/pull/22270) by [@asuffield](https://github.com/asuffield)).

## [19.4.9] - 2026-12-08

### Breaking Changes

- Removed the `encourageEdits` setting. The agent is now always instructed to use `edit` for individual file edits rather than Python scripts run through `bash`; `sed` and `perl` remain allowed.

### Added

- Paste images into ask form text fields, Other answers and option notes. Tern and the TUI show them as colored image chips you can move across or delete in one keystroke.
- `python` commands in the bash tool start in a few milliseconds: the shell hands each one to an interpreter it started in advance, with common standard modules already imported, and every command still runs in a process of its own; `PI_DISABLE_WARM_PYTHON=1` opts a command out.
- The Work Tape breaks a `bash` call or job down into the programs its run started, with each one's command, timing and exit, and names a call that ran several programs by them (`Bash rg · sed · python3`) instead of its raw script.
- Extensions can run their own work as background jobs with `ctx.startAsyncJob()`: the agent can `wait` on them, see them in the job list, cancel them, and receives their results like native background jobs ([#20785](https://github.com/can1357/oh-my-pi/pull/20785) by [@Xytronix](https://github.com/Xytronix)).
- Extensions can show agents they run elsewhere as subagents with `ctx.startAgent()`: they appear in the roster, Agent Hub and subagent HUD, `wait` and `cancel` work on them, peer messages and operator chat (Agent Hub, tray, collab, RPC `steer_subagent`) reach the extension, RPC `cancel_subagent` kills them, an optional `onFollowUp` runs further turns when they are messaged after finishing (until the extension calls `close()`), and their transcripts are readable through `agent://`, `history://` and RPC ([#20818](https://github.com/can1357/oh-my-pi/pull/20818) by [@Xytronix](https://github.com/Xytronix)).
- Auto-charts show daily counts spanning several weeks as a calendar heatmap, highlighting the busiest day and distinguishing missing days from zeroes.
- Mixed-unit comparison tables now draw as scorecards, with the original figures, separately scaled bars, and the best result marked for each measure with a known direction.
- Markdown tables that split a total across many categories can now draw a treemap, with tile area showing each category's share.
- Auto-charts show tradeoffs such as latency versus throughput with labeled points, logarithmic axes where useful, and notes for missing measurements.
- Transition tables now draw Sankey charts showing where counts or amounts flow between states.
- Added `task.agentMcp` to choose an agent's MCP servers from settings without unpacking it (e.g. `scout: none` keeps MCP tools away from the bundled scout) ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Agent definitions accept `mcp:` to choose which MCP servers a subagent sees (`none`, or a list of server names); tools, instructions and resources of other servers are hidden from it and from the agents it spawns ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Added `relocateForeignReasoning` (Model → Thinking, off by default) to keep code blocks and technical notes from other models' reasoning in their tool results after switching to Claude, instead of dropping that reasoning.
- `omp auth-gateway serve` accepts role selectors such as `@smol` as the request `model`, resolving to the first served model of the role's `modelRoles` value, then its `retry.fallbackChains` entry, else its built-in priority list.
- Added `task.pendingJobs` to choose what happens when a subagent finishes with background jobs still running: `handoff` (default) returns its result at once and passes its running bash jobs to the parent, naming them in the result; `block` keeps reminding the subagent to wait for or cancel its jobs before it may end a turn.
- A reply that shows no progress for twenty seconds now shows, next to a spinner, what its request is doing: waiting for a response, a provider retry counting down (`529 · retry 3/10 in 18s`), waiting for the first event, or how long no data has arrived. Expand it for the request id, timeline, event rate and retries, and (in Tern) to open the raw stream, copy diagnostics, or abort and retry.
- `/debug <tool>` runs a debug tool directly (`/debug raw-sse`, `/debug logs`, …), and the new `/debug request` follows the latest provider request live: its phase, timing, retries and response headers.
- Replies whose request was retried by the provider, went silent for a minute or more, or took a minute to its first token keep a note saying so; the turn's usage line hover shows the request's first-token time, duration and request id.
- The "Secret detected" prompt on paste now offers "Not a secret", which pastes the value as ordinary text; Esc still protects it for the session, and saving under a name is its own choice.
- `/secrets rm #<n>` removes a session-only secret, so its value is no longer hidden from the model.
- Paste images into `ask` form text fields, Other answers, and option notes. Tern and the TUI display them as chips you can navigate past or delete with one keystroke.
- Python commands in the `bash` tool now start in a few milliseconds while still running in separate processes. Set `PI_DISABLE_WARM_PYTHON=1` to opt out for a command.
- The Work Tape shows the command, timing, and exit status of each program started by a `bash` call or job. Calls that run multiple programs are labeled with their program names.
- Automatic table charts now include calendar heatmaps for daily counts, scorecards for mixed-unit comparisons, treemaps for shares of a total, scatter plots for tradeoffs, and Sankey diagrams for flows between states.
- Choose which MCP servers a subagent and its descendants can access with `mcp:` in the agent definition or `task.agentMcp` in settings. Specify a list of server names or `none`; excluded servers' tools, instructions, and resources are hidden ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Enable `relocateForeignReasoning` under Model → Thinking to preserve code blocks and technical notes from another model's reasoning in tool results when switching to Claude. It is off by default.
- `omp auth-gateway serve` accepts role selectors such as `@smol` in the request's `model` field. It picks the first served model from the role's `modelRoles` setting, then its `retry.fallbackChains` entry, then its built-in priority list.
- Requests that show no progress for 20 seconds now display their status, including provider retry countdowns. Expand the status for diagnostics or use `/debug request` to follow the latest request live. Tern also lets you inspect the raw stream, copy diagnostics, or abort and retry. Replies retain a note about retries or delays of a minute or more, and the usage line shows request timing and ID on hover. Use `/debug <tool>` to open a debug tool directly.
- Choose “Not a secret” to paste a flagged value as plain text, or press Esc to keep it protected for the session. Use `/secrets rm #<n>` to remove session-only protection and make the value visible to the model.

### Changed

- The `read` tool translates foreign range and `raw` arguments (`offset`/`limit`, `start_line`/`end_line`, `from`/`to`, `view_range`, `line_range`, `range`, `lines`, `raw`) into inline `path` selectors instead of silently ignoring them, rejecting only malformed or conflicting inputs.
- Subagents now return results immediately and hand off any running background `bash` jobs to the parent, listing those jobs in the result. Set `task.pendingJobs` to `block` to make subagents wait for or cancel their jobs before finishing; `handoff` is the default.
- Esc Esc, `/branch` (`/rewind`), `/tree`, and turn Edit and Retry now rewind within the current session, preserving the old path as a branch. They stop running work, offer a branch summary, reopen past `ask` forms, and provide Undo. Selecting a notice or tool call in `/tree` preserves the notice or recorded results.
- The `pragmatic` personality preset now leads with answers and recommendations, keeps post-action reports brief, and avoids emotional language ([#21780](https://github.com/can1357/oh-my-pi/pull/21780) by [@asuffield](https://github.com/asuffield)).
- When the subagent you're viewing finishes, is parked, or is stopped, the view returns to its parent or to the main session if the parent is no longer active.
- Print mode (`-p`, `--mode json`) omits TUI color and LaTeX guidance and the personality section from the system prompt ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Pressing F5 (Alt+R) during an active request now aborts it and triggers an automatic retry.
- Automatically named background jobs with single-word names now get a numeric suffix, such as `test-1`, so replies can mention them without turning ordinary words into job chips. Names such as `bun-test` are unchanged.
- `ask` forms now appear in the transcript as the model writes them, including questions, options, and SVG images in Tern and image-capable terminals.

### Fixed

- Browser number fields accept valid values with surrounding whitespace or a leading plus.
- Images now work with Refuseless models by being sent inline rather than as remote links.
- Pasting common code identifiers no longer triggers false secret warnings.
- SVG images in `ask` forms now render gradients, clip paths, and filters correctly.
- `/shake thinking` preserves reasoning held in the live Antigravity CLI conversation and no longer reports it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding or forking to a notice, such as a job or agent completion, no longer fails with an invalid entry ID.
- Agent and job mentions now open the correct view and stop appearing as clickable chips when their targets are gone.
- Interrupting a running `bash` command or `eval` cell moves it to the background instead of canceling it, even when interrupted early.
- `history://` queries omit agent reasoning unless a compatible model explicitly requests it, avoiding Claude refusals when reading a sibling agent's assignment.
- `wait` and `proc://` report when a subagent is retrying without passing temporary provider errors to the parent. Final failures still include the error.
- Switching agents in Tern now opens the selected chat at its latest message.
- Ranged reads without line numbers now return only the selected lines, so copying text for an edit no longer includes lines outside the range ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens)).
- Codex and OpenAI remote compaction now reuse the previous turn's prompt cache, including on GPT-6 after a mid-session thinking-level change.
- When XDG caching is enabled, file-tracking hooks and JavaScript eval package environments now use `$XDG_CACHE_HOME/omp/cache` instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay now explains when another omp session holds the tab through an outdated omp extension, rather than blaming unrelated extensions.
- Completed background `bash` and `eval` jobs now retain their final output and show file changes as edit and write cards, including after resuming and in the Agent Hub, copy, and rewind views.
- Web reads now accept compressed responses on the first request, avoiding a redundant fetch.
- With secrets configured, mid-turn replies written to `out://` once again stream as response text rather than appearing as write cards.
- `omp read proc://` now reconnects when an older daemon disconnects immediately after its welcome message ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer archives sessions in use by a running process, including sessions with active nested artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore the previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Exiting omp now reliably restores the terminal to its normal state ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield)).
- Automatic charts keep legends, labels, and axis ticks readable in tight layouts, with less clipping and more distinguishable labels.
- The `/tree` keyboard help wraps on narrow terminals so filter shortcuts stay visible ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Automatic charts now distinguish measurements from identifiers and settings, correctly plot annotated timings and upper bounds, and keep prices in different currencies off the same axis.
- Print, RPC, ACP, and SDK sessions no longer make unnecessary model requests for background-job widgets or captions unless `async.widgets: true` is set. Print and SDK sessions also avoid generating unused titles after todo replanning ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens)).
- Python eval cells now support `asyncio.run(...)` without a running-event-loop error ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens)).
- The `workflowz` notice no longer recommends the `todo` tool when it isn't available ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Fixed a composer crash when a pasted-text chip preview contains Indic conjuncts ([#22037](https://github.com/can1357/oh-my-pi/issues/22037)).
- Tool approval prompts now show the relevant pattern, query, path, or arguments so you can see what you're approving ([#22044](https://github.com/can1357/oh-my-pi/issues/22044)).
- Typing in an open `/settings` menu such as Dark Theme or Light Theme filters its choices again, as its "Type to search" hint says ([#22209](https://github.com/can1357/oh-my-pi/issues/22209)).
- Images sent to Refuseless models are now sent inline instead of as remote image links, which Refuseless rejects with a 400 error.
- `/shake thinking` keeps reasoning already held in the live Antigravity CLI conversation and no longer counts it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding (Esc Esc) or forking to a notice row, such as a background job or agent completion, no longer fails with "Invalid entry ID for forking".
- A word in a reply that matches a background job's name (`test`, `build`) is no longer drawn as that job's chip; only job names with a digit or `-` are.
- Agent and job mentions in replies no longer stay chips once nothing would open them (the job was cleared, or the agent left the tray and its session ended); clicking an agent mention no longer opens the jobs sheet, and a job mention opens the jobs sheet that lists the job (the main session's, while viewing a subagent whose jobs do not include it).
- Interrupting a running `bash` command or `eval` cell backgrounds it again instead of cancelling it, including when the interrupt reaches the call before it starts waiting for the job.
- `history://` queries no longer copy agent thinking into tool results unless explicitly requested by a compatible model, avoiding Claude refusals when reading a sibling's assignment.
- `wait` and `proc://` report when a subagent is retrying without feeding its temporary provider error to the parent; terminal failures still report what went wrong.
- Switching the viewed agent in Tern (the MAIN bar, a tray card, the viewing header) now always opens that chat at its end, instead of at whatever scroll position the previous chat was left at.
- Ranged reads without line numbers (such as `replace` mode) no longer show the out-of-range opening and closing lines of a block, which looked like part of the selection and broke copied `old_string` text ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens))
- Codex and OpenAI remote compaction now reuse the prompt cache from the preceding turn instead of re-reading the whole conversation uncached: compaction sends the same Text Verbosity setting and the same Responses Lite or full request format as normal turns.
- Codex and OpenAI remote compaction on GPT-6 models now stays cached after you change the thinking level mid-session.
- File-tracking hook scripts and JavaScript eval package environments now live under `$XDG_CACHE_HOME/omp/cache` when XDG caching is enabled, instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay's "Another debugger is already attached" error now names the actual cause, another omp session holding the tab through an outdated omp extension, instead of blaming other extensions.
- Files changed by a backgrounded `bash` command or `eval` cell (`async`, or moved to the background) now show as edit and write cards once its job finishes, and stay visible after a rebuild, after resuming, in the Agent Hub viewer, and in the copy and rewind pickers.
- Cards of backgrounded calls now keep their job's final output after resuming a session, in the Agent Hub viewer, and in the copy and rewind pickers, instead of reverting to the "backgrounded" notice.
- Web reads now accept compressed responses on the first request instead of fetching binary-looking pages twice.
- With secrets configured, replies the agent writes to `out://` mid-turn stream in as response text again instead of a `write` card, and no longer label the working row.
- Fixed `omp read proc://` exiting without reconnecting when an older daemon disconnects immediately after its welcome ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer moves a session while a running process owns it or any session nested in its artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore their previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Fixed terminal state (raw mode, input listeners, and playback cleanup) occasionally remaining active after exiting ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield))
- Untitled table charts wrap a wide legend under their note instead of cutting the first entries off the left edge, and long legend names that would clip alike keep the end that tells them apart.
- Auto-charts keep enough room for readable axis ticks, fit paired values inside the chart, and show distinguishable path names in treemap tiles.
- Auto-charts let row names use empty plot space, so fewer names are cut off while bars, figures, and axis ticks stay readable.
- The `/tree` key help now wraps across rows instead of cutting off the filter keys on narrower terminals ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Auto-charts reserve Sankey diagrams for flows between recurring states, use scatter plots for genuine tradeoffs, and skip single-series charts with fewer than three values.
- Auto-charts no longer plot identifiers, settings, or the first figure of a bundled specification as measurements. Timing values with speedup annotations and bars with upper bounds now plot correctly, and prices in different currencies no longer share an axis.
- Auto-charts keep row numbers, model versions, HTTP status codes, and benchmark settings off measurement axes.
- Fixed print, RPC, ACP and SDK sessions without a UI sending background-job widget and caption model requests on `wait` or `proc://` reads (an explicit `async.widgets: true` still asks for them), and print and SDK sessions naming an untitled session after a todo replan although nothing displays the title ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens))
- Fixed `asyncio.run(...)` failing inside Python eval cells with "cannot be called from a running event loop" ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens))
- The `workflowz` notice no longer tells the model to capture work in `todo` when the session has no `todo` tool ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@ee63e13fe782](https://github.com/can1357/oh-my-pi/blob/ee63e13fe78238973135db91f7efd84b5cfe41ec/packages/coding-agent/CHANGELOG.md).
## [18.16.0] - 2026-11-02

### Added

- With the Hindsight memory backend, `retain` and `learn` can now store a memory with `scope: "global"` so every project recalls it. It is opt-in through the new `hindsight.globalScope` setting (off by default) and needs `global` or `per-project-tagged` scoping ([#17706](https://github.com/can1357/oh-my-pi/pull/17706) by [@alphastorm](https://github.com/alphastorm), from [#15030](https://github.com/can1357/oh-my-pi/pull/15030) by [@kithawk](https://github.com/kithawk)).
- Added `btw.inject` (off by default; `/settings` → Interaction → "/btw Steering Inject"): when you ask `/btw` for a steering prompt, it drafts one in an `<inject>` block shown behind a pink rail, and `Alt+I` (`app.btw.inject`) sends it to the main session (as a steer while the agent runs, else as a new turn) from the inline answer or the BTW history sheet, once per answer from the current run. Once sent, the block turns green with `➤` on each line and "Injected into main session" below it; if the main session drops or refuses the send, the block turns back to pending and the same key retries ([#17618](https://github.com/can1357/oh-my-pi/pull/17618) by [@apullin](https://github.com/apullin))
- With OTLP metrics export configured (`OTEL_EXPORTER_OTLP_METRICS_ENDPOINT`), composer predictions export content-free `omp.composer.prediction.*` metrics by serving model: requests by outcome (offered, skipped, stale, cancelled, timeout, error) with their duration, predictions shown (counted on the first frame that paints them), shown predictions by whether they were accepted with Tab or Right, and the time from first display to acceptance ([#17739](https://github.com/can1357/oh-my-pi/pull/17739) by [@wolfiesch](https://github.com/wolfiesch))
- Bash results the output minimizer rewrote now keep which filter ran and the bytes before and after in the session, and the bash card shows them (`Minimized: git 120.4KB → 3.2KB`) ([#16586](https://github.com/can1357/oh-my-pi/pull/16586) by [@will-bogusz](https://github.com/will-bogusz))
- Eval completion handles expose `attempts` (JS `await handle.attempts()`, Python `handle.attempts`): each fallback candidate tried, in order, with the model, the reasoning effort sent, its outcome, and the error when it failed ([#17782](https://github.com/can1357/oh-my-pi/pull/17782) by [@xiangnan0811](https://github.com/xiangnan0811))
- Added `composer.predictionAlternatives` (off by default; `/settings` → Interaction → "Prediction Alternatives", listed while Composer Predictions is on): the same single prediction request returns up to four different next messages, most likely first. Type a few letters to get ghost text for the first one that matches; after inserting one, press Tab again to pick another from a list. Prediction metrics carry how many alternatives were offered (`omp.composer.prediction.choices`), and an accepted prediction now resolves when it retires, with the rank of the alternative inserted last (`omp.composer.prediction.rank`) ([#17796](https://github.com/can1357/oh-my-pi/pull/17796) by [@wolfiesch](https://github.com/wolfiesch))
- `/review` and `/annotate code-review` work from a folder of checkouts: `/review owner/repo#123` reviews a GitHub PR from anywhere; `/review ./repo [#123 | !7] [focus]` reviews in that checkout (`#N` a GitHub PR, `!N` a GitLab MR); and outside any repository, the local and open-PR menu choices ask which child repository to use

### Changed

- `/resume` and `omp --resume` open at once on your titled sessions (read from `~/.omp/agent/history.db`), then fill in prompts, status, and untitled sessions when the full scan finishes; the first scan saves older sessions' titles too, so later opens list them right away
- With `symbolPreset: ascii`, status glyphs are three columns wide (`[+]`, `[-]`, `[#]`, `[ ]`) and status spinners animate as `[|] [/] [-] [\]` ([#17732](https://github.com/can1357/oh-my-pi/pull/17732) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- The subagent HUD marks each running agent with the running status glyph instead of a dot ([#17732](https://github.com/can1357/oh-my-pi/pull/17732) by [@JustasMasiulis](https://github.com/JustasMasiulis))

### Fixed

- Browser: `browser.close({ all: true })` from a subagent no longer closes its parent's tabs; it releases only the calling agent's tabs. Tabs now belong to the agent that opened them rather than its conversation id, so after `/new`, `/resume`, fork, or branch they are still frozen, idle-closed, released by close-all, and closed when the session ends instead of leaking ([#15975](https://github.com/can1357/oh-my-pi/issues/15975), [#16133](https://github.com/can1357/oh-my-pi/pull/16133) by [@harshaygadekar](https://github.com/harshaygadekar))
- `lsp request` now sends `payload: "null"` as JSON null instead of substituting auto-built document params ([#17715](https://github.com/can1357/oh-my-pi/issues/17715)).
- A prompt rejected before a turn starts because its model or credential is missing returns to the editor for retry; `.`/`c` on an empty conversation reports that there is nothing to resume ([#17828](https://github.com/can1357/oh-my-pi/issues/17828)).
- Factory Droid requests keep attached images and snapcompact system-prompt frames when tools carry large runtime state ([#17819](https://github.com/can1357/oh-my-pi/issues/17819)).
- `pr://<n>`, `issue://<n>`, and repo-less `github` tool calls in a checkout whose `upstream` remote is not the fork parent of `origin` now resolve to `origin` instead of the upstream project; `gh repo set-default` still wins
- `omp -p` text mode now prints each automatic retry with its error (for example "Couldn't reach api.anthropic.com … check your network") instead of showing only `Working...` while a turn retries ([#17529](https://github.com/can1357/oh-my-pi/pull/17529) by [@Mannan-Goyal](https://github.com/Mannan-Goyal))
- `omp --export` and `/export` no longer fail with `Error: Out of memory` on large sessions with subagent transcripts, and use far less memory: the HTML is now streamed to disk instead of built as one string ([#17741](https://github.com/can1357/oh-my-pi/issues/17741))
- A native `security_scan` with `async.enabled` on (the default) now waits for its background `security-reviewer` workers and publishes their findings, instead of ending `partial` with 0 findings and "The scan session ended without publishing a canonical result" ([#17788](https://github.com/can1357/oh-my-pi/issues/17788))
- Browser (Chrome tabs): a click or drag cancelled before its final release now releases off-page instead of completing on its target, and the page sees no click from it (not even on the document root), a timed-out key combo sends no further key, and a call or run cut off mid-gesture releases the mouse button or keys it held instead of leaving them down in the tab. Input already dispatched to Chrome, including a target release, cannot be recalled and may still take effect after timeout ([#17778](https://github.com/can1357/oh-my-pi/pull/17778) by [@will-bogusz](https://github.com/will-bogusz))
- Relay mode: `tab.waitForSelector`, `tab.evaluate` and `tab.goto` no longer fail after 20 s when the page or server takes longer; like on a launched Chrome they now run to the call's own timeout, up to omp's 60 s protocol timeout, and a command Chrome never answers names itself and its tab ([#17778](https://github.com/can1357/oh-my-pi/pull/17778) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.click(selector, { button, count })` and `frame.click` ignoring their options and left-clicking once, so a right-click meant to open a context menu clicked the element instead; cmux tabs refuse buttons and counts they cannot press ([#17767](https://github.com/can1357/oh-my-pi/pull/17767) by [@will-bogusz](https://github.com/will-bogusz))
- Browser `fill` in Chrome no longer sometimes puts the new text in front of a Slate editor's old text when the machine is busy, and refuses a rich-text editor whose focus moves to a wrapper or the page instead of reporting success ([#17742](https://github.com/can1357/oh-my-pi/pull/17742) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a browser relay call working in a cross-site frame (an embedded sign-in form, say) failing with a bare `Target closed` when Chrome detached omp from the tab; it now says Chrome detached omp and whether the tab was reattached, as a call in the page itself does ([#17768](https://github.com/can1357/oh-my-pi/pull/17768) by [@will-bogusz](https://github.com/will-bogusz))
- Browser tabs omp opens with `persist: true` in your Chrome through the relay now stay open when the session ends (an `omp -p` run exits, a subagent finishes), so a page left for you is still there; other tabs omp opened still close, and an explicit close racing session cleanup still closes its page ([#17751](https://github.com/can1357/oh-my-pi/pull/17751) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed keys you type in another app going into a page on macOS when omp's click in a relay tab opened a new tab or popup ([#16284](https://github.com/can1357/oh-my-pi/pull/16284) by [@will-bogusz](https://github.com/will-bogusz))
- Parked subagents keep their `xd://` device mounts when woken after omp restarts, so they no longer lose their earlier Claude thinking ([#17746](https://github.com/can1357/oh-my-pi/pull/17746) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed cancelling `%pip` in Python eval leaving the installer process behind in Linux containers and chroots without a usable `/proc` ([#16552](https://github.com/can1357/oh-my-pi/pull/16552) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed numbered `read` pages of files with very long lines ending after a few KB: a line cut to `tools.outputMaxColumns` now counts the width shown, not its full length, against the page size, so paging no longer stops before such a line or refuses to step past it. When the first cut line is larger than a `:raw` read returns, the cut notice names that byte cap, and a multi-range read that the page size stops partway through a range says where to continue ([#16595](https://github.com/can1357/oh-my-pi/pull/16595) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `write` accepting the output of a `read` whose long lines were cut to `tools.outputMaxColumns` and overwriting the file with the cut lines; it now refuses it as an incomplete read, as it does for other truncated reads ([#16595](https://github.com/can1357/oh-my-pi/pull/16595) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a session resumed, or a parked subagent woken, on a later day resending its first message with that day's date, which made Claude drop all of its earlier thinking and missed the prompt cache; earlier messages now keep the date they were sent with ([#15343](https://github.com/can1357/oh-my-pi/issues/15343)) ([#17622](https://github.com/can1357/oh-my-pi/pull/17622) by [@will-bogusz](https://github.com/will-bogusz))
- `models.yml` accepts `tokenizer: cl100k` on a custom model or override ([#17607](https://github.com/can1357/oh-my-pi/pull/17607) by [@will-bogusz](https://github.com/will-bogusz))
- Claude no longer receives the reasoning kept in a snapcompact archive whose summary an extension wrote without the reasoning legend, with or without image input, and reads that summary's own words instead of a generic one ([#17745](https://github.com/can1357/oh-my-pi/pull/17745) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `~/.omp/agent/agent.db` getting corrupted (wiping stored logins) on Linux when grep, `read`, the bash tool, extensions or eval read it while omp has it open; `write` and `tts` now refuse to overwrite a database omp holds open ([#15586](https://github.com/can1357/oh-my-pi/issues/15586))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@15ff64bc0f8c](https://github.com/can1357/oh-my-pi/blob/15ff64bc0f8c379dc39c825865de5f825705646a/packages/coding-agent/CHANGELOG.md).
## [18.15.0] - 2026-11-01

### Added

- Long or multi-step background shell commands get a one-line caption saying what they do and when they end, written once per job by the `widget` model role when the job, after running 15 seconds, is shown in a live widget or listed by `/jobs full`; the jobs sheet and `/jobs full` show it under the job's purpose. It follows the Live Job Widgets setting (`async.widgets`), and `CreateAgentSessionOptions.jobCaptionWriter` replaces the model call ([#17649](https://github.com/can1357/oh-my-pi/pull/17649) by [@wolfiesch](https://github.com/wolfiesch))

### Changed

- In a source checkout, the error for a missing HTML export viewer now names the script that builds it, `packages/collab-web/scripts/build-export-viewer.ts`, beside `bun gen:export-viewer` ([#17636](https://github.com/can1357/oh-my-pi/pull/17636) by [@sjawhar](https://github.com/sjawhar))
- Fixed an eval cell running silently on a new kernel after the session's Python kernel or JS worker died between cells (a crash, a kill, an out-of-memory kill, or a cancelled JS cell): the first cell on the replacement now carries `Kernel restarted: … state is unavailable. Re-run needed setup` ahead of its own output, instead of failing with a bare `NameError` on a variable an earlier cell set ([#17595](https://github.com/can1357/oh-my-pi/pull/17595) by [@sjawhar](https://github.com/sjawhar))
- Fixed a task worker messaged (`write agent://<id>`) while still starting up running on the shared `context` alone and never receiving its `tasks[].task` assignment; the message now waits for the assignment's turn ([#17587](https://github.com/can1357/oh-my-pi/issues/17587))
- `lsp reload` now discovers Rust crates created after rust-analyzer started, so hover and other analysis work without restarting omp ([#17658](https://github.com/can1357/oh-my-pi/issues/17658)).
- A model without image input (GLM, DeepSeek, Grok Composer and the like) reads a snapcompact archive's full kept text instead of image-omitted placeholders for its frames, after a model switch, on resume and in side requests ([#17510](https://github.com/can1357/oh-my-pi/pull/17510) by [@will-bogusz](https://github.com/will-bogusz))
- Snapcompact no longer refuses a new archive as "would not reduce context" when it shrinks a session that already holds one (`/compact snapcompact`, idle and pre-prompt compaction) ([#17490](https://github.com/can1357/oh-my-pi/pull/17490) by [@will-bogusz](https://github.com/will-bogusz))
- A failed `/compact snapcompact` now reports its reason once instead of twice, and names the `/compact` mode to run instead ([#17490](https://github.com/can1357/oh-my-pi/pull/17490) by [@will-bogusz](https://github.com/will-bogusz))
- Background bash and eval jobs now carry the purpose the model gave for the call: `/jobs`, `/jobs full`, `proc://` listings, `wait` and `job` results, and the jobs HUD hover lead with it ahead of the raw command line ([#17649](https://github.com/can1357/oh-my-pi/pull/17649) by [@wolfiesch](https://github.com/wolfiesch))
- The `seance` guidance in the task tool and the `archive` docs now say that a question about an earlier session is answered by the `seance` agent, and that reading the session's raw JSONL belongs to narrow mechanical checks only, so a consult is no longer duplicated by transcript reads and re-run checks ([#17523](https://github.com/can1357/oh-my-pi/pull/17523) by [@iacore](https://github.com/iacore))

### Fixed

- A prompt on a model whose provider has no usable credential (logged out, refresh token expired, or an auth broker holding none) now switches to the first `retry.fallbackChains` candidate that has one instead of failing with "No API key found", and switches back on the first prompt after the credential returns ([#17559](https://github.com/can1357/oh-my-pi/pull/17559) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed background results arriving during manual `/compact` starting turns on stale history or disappearing from the saved session ([#17599](https://github.com/can1357/oh-my-pi/issues/17599)).
- Fixed isolated tasks on fuse-overlayfs leaving their overlay mounted and the `fuse-overlayfs` daemon running when the unmount hit a transient "Device or resource busy"; a failed unmount now reports fusermount's error and keeps the workspace for `omp worktree clear` instead of deleting its layers under the live mount ([#17644](https://github.com/can1357/oh-my-pi/issues/17644))
- Usage-limit retries now count system sleep toward the quota-reset deadline instead of re-arming the remaining uptime delay after the countdown reaches zero ([#17606](https://github.com/can1357/oh-my-pi/pull/17606) by [@zhiland](https://github.com/zhiland)).
- Fixed role assignments to a `models.yml` model whose id differs only by case from a bundled model of the same provider (such as `xiaomi/MiMo-V2.6-Pro` beside `xiaomi/mimo-v2.6-pro`) silently staying unset ([#17580](https://github.com/can1357/oh-my-pi/issues/17580))
- Fixed Eval's direct browser wait helpers (`tab.waitForSelector`, `tab.waitForText`, …) giving up after 29 s when passed a longer `{ timeout }`; the requested timeout is now honored up to the browser tool's 300 s cap ([#17617](https://github.com/can1357/oh-my-pi/issues/17617))
- Fixed `browser.open` with a fresh custom Chrome profile failing when Chrome has no initial tabs; it now opens its own tab without navigating an existing one ([#17583](https://github.com/can1357/oh-my-pi/issues/17583)).
- Fixed the read tool's repeated-output notice suggesting a `path:A-B` selector on `xd://` topics, MCP resources and other URLs that reject selectors ([#17631](https://github.com/can1357/oh-my-pi/issues/17631))
- The `lsp` tool now starts `typescript-native` (`tsc --lsp --stdio`) for a TypeScript 7 `tsc` installed without a `package.json`, such as the nixpkgs package, instead of leaving the project with no TypeScript server ([#17659](https://github.com/can1357/oh-my-pi/issues/17659))
- DuckDuckGo excludes advertising click redirects before applying result limits, keeping them out of direct and Public Web sources ([#17564](https://github.com/can1357/oh-my-pi/pull/17564) by [@jasonharrison](https://github.com/jasonharrison)).
- Fixed `/fast` refusing Ultrafast ("The current model does not offer the Ultrafast service tier") on custom OpenAI-compatible providers whose `/v1/models` row lists `ultrafast` in `service_tiers`, such as relays in front of a ChatGPT subscription ([#17577](https://github.com/can1357/oh-my-pi/pull/17577) by [@jakehemmerle](https://github.com/jakehemmerle))
- Importing the SDK no longer takes over the embedding host's signal and fatal-error shutdown; registered cleanup still runs at exit ([#17674](https://github.com/can1357/oh-my-pi/issues/17674)).
- Fixed raw browser `page.waitForFunction` waits timing out after a full-document navigation even when the destination matches the predicate ([#17584](https://github.com/can1357/oh-my-pi/issues/17584))
- Fixed a Ctrl+R history entry picked while an ask dialog's "Other" or note prompt is open landing in the hidden main chat input instead of that prompt ([#17565](https://github.com/can1357/oh-my-pi/issues/17565))
- Bash commands no longer hang on `git rebase -i` when git config sets a `sequence.editor` (an inline `GIT_SEQUENCE_EDITOR=…` still wins), or on Git Credential Manager GUI/browser sign-in prompts ([#17452](https://github.com/can1357/oh-my-pi/pull/17452) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed intercepted bash commands asking for approval before being blocked anyway ([#17502](https://github.com/can1357/oh-my-pi/pull/17502) by [@asuffield](https://github.com/asuffield))
- Fixed `omp --from-claude` listing a Claude Code session renamed with `/rename` by its first prompt; the picker now shows the renamed title and importing the session keeps it ([#17361](https://github.com/can1357/oh-my-pi/pull/17361) by [@namest504](https://github.com/namest504)).
- Auto-learn capture turns now reuse the main turn's prompt cache instead of re-sending the whole conversation uncached: they advertise the same tool list and refuse every call except `learn` and `manage_skill` without running it ([#17418](https://github.com/can1357/oh-my-pi/pull/17418) by [@STRML](https://github.com/STRML)).
- Fixed extensions being unable to replace the background-job completion card with `registerMessageRenderer("async-result", …)`; a registered renderer now owns the card, and the built-in row remains the fallback when none is registered, when one declines, and when one throws ([#17372](https://github.com/can1357/oh-my-pi/pull/17372) by [@AlexBrd999](https://github.com/AlexBrd999), from [#14484](https://github.com/can1357/oh-my-pi/pull/14484) by [@F0Rextasy](https://github.com/F0Rextasy); [#14131](https://github.com/can1357/oh-my-pi/issues/14131))
- Local dictation stops live previews when the speech model repeatedly cannot keep up, so final transcripts no longer wait behind repeated previews ([#17410](https://github.com/can1357/oh-my-pi/issues/17410)).
- ACP clients now receive `_omp/compaction/start` and `_omp/compaction/end` notifications, including failures and cancellations, without requiring an active prompt. ([#16969](https://github.com/can1357/oh-my-pi/issues/16969); [#17384](https://github.com/can1357/oh-my-pi/pull/17384) by [@SAKANA-MOONLIGHT](https://github.com/SAKANA-MOONLIGHT)).
- Fixed `cd` (and `pushd`/`popd`/`z`) failing with `command not found: __zsh_like_cd` in agent shells when `mise activate` or `zoxide init` installed wrapper functions: the shell snapshot now keeps the underscore-prefixed helper functions those wrappers call, instead of dropping every private-looking function ([#17448](https://github.com/can1357/oh-my-pi/pull/17448) by [@KamijoToma](https://github.com/KamijoToma))

## [18.14.2] - 2026-10-31

### Added

- Added `task.perCallModel` (`off` by default, `eval`, `on`) so a task item or an eval `agent()`/`workpool()` call can run on one exact model the operator already names: a chat role from your own (non-project) settings, the selected agent's own model, or the parent's current model. Glob values (`anthropic/*`) never approve a model. `task.perCallModelAllow` narrows that list, `task.maxEffort` caps the worker's effort, and the worker never switches to another model. Project settings can only narrow this: they never turn it on or approve a model ([#12229](https://github.com/can1357/oh-my-pi/pull/12229) by [@Xytronix](https://github.com/Xytronix))
- Added `Settings.reloadFromDisk({ includeParents: true })`, which reloads the persisted settings behind an overlay while keeping the overlay's own overrides ([#12229](https://github.com/can1357/oh-my-pi/pull/12229) by [@Xytronix](https://github.com/Xytronix))

### Changed

- `model` is now declared in every task schema: a task call, eval `agent()` or `workpool()` that passes a model the operator's configuration does not allow is refused with an error ([#12229](https://github.com/can1357/oh-my-pi/pull/12229) by [@Xytronix](https://github.com/Xytronix))
- Viewing a subagent or returning to the main session no longer posts a "Viewing agent …" / "Returned to main session" status (a popup in Tern); the status line and Tern's composer already show which agent is in view
- In a Tern pane, `omp stats` shows the dashboard in place of the block it runs in, with a Close button (or Esc, or Ctrl+C) that stops it and brings the terminal back, and `/stats` opens it in a browser block beside omp, instead of the system browser
- `bash` tool commands now see `PI_TOOL_CALL_ID`, the id of the call running them, so a script the agent runs can point at that call in the session transcript ([#17489](https://github.com/can1357/oh-my-pi/pull/17489) by [@will-bogusz](https://github.com/will-bogusz))
- Native judgments with a configured fallback now move to it after a 3-second candidate deadline (configurable with `judgment.attemptTimeoutMs`) and briefly skip the timed-out route; without a configured fallback a slow judge is never cut off or replaced ([#17465](https://github.com/can1357/oh-my-pi/pull/17465) by [@Xytronix](https://github.com/Xytronix)).

### Fixed

- Fixed a `!` or `$` command run while the agent works floating over the composer in Tern, where expanding its output covered the conversation; it now sits at the end of the conversation
- Fixed `out://` replies sent from an eval cell (`tool.write` to `out://`, or `tool.bash` with `> out://`) never appearing even though the write reported "Shown to the user."; they now draw as replies after the eval card, and are refused where nothing would show them (a backgrounded cell, a browser tab script)
- Fixed a `write` to `out://` (such as `out://baselines.md`) drawing as a Write card with line numbers instead of a reply streaming as prose
- Fixed table charts drawing a `ratio` or `speedup` column as a series beside the timings it was computed from, which read as "719× less" against the baseline
- Fixed `read` of a directory hiding existing `dist`, `build`, `node_modules`, `.git`, and other dependency/build/cache subdirectories, which made them look absent ([#17539](https://github.com/can1357/oh-my-pi/issues/17539))
- Fixed artifact writes reporting the staging-file cleanup error instead of the original short-write or publication failure ([#17485](https://github.com/can1357/oh-my-pi/pull/17485) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed MCP tool calls failing without reconnecting after DNS or socket-open errors ([#17461](https://github.com/can1357/oh-my-pi/pull/17461) by [@Xytronix](https://github.com/Xytronix)).
- Fixed MCP connection timeouts and cancellation allowing a stdio server to start after the connection attempt had already failed. ([#17512](https://github.com/can1357/oh-my-pi/pull/17512) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed ACP updates and extension dialogs switching to an unadvertised session handle after a session reset, and a client reopening a continued conversation after a restart landing on the original session ([#17517](https://github.com/can1357/oh-my-pi/pull/17517) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed IRC coordination cards remaining visible when Hide Tool Activity is enabled, including live messages and replay ([#17498](https://github.com/can1357/oh-my-pi/pull/17498) by [@dannyboy-ai](https://github.com/dannyboy-ai)).
- Fixed a message you queue while the agent waits on `ask` sitting behind the unanswered dialog; the dialog now closes without cancelling the turn, while IRC messages and background completions leave it open ([#17537](https://github.com/can1357/oh-my-pi/issues/17537)).
- Fixed JS eval `output()` ignoring its documented `offset`, `limit`, `query` and `format` options and returning the raw `read` tool result; it now returns the selected text (or the `format: "json"` metadata) like Python's `output()` ([#17455](https://github.com/can1357/oh-my-pi/issues/17455))
- Fixed session lookup losing readable project sessions when an unrelated project folder is unreadable ([#17467](https://github.com/can1357/oh-my-pi/pull/17467) by [@Xytronix](https://github.com/Xytronix)).
- Fixed the advisor resending a byte-identical refused review before trying its model fallback when the review contained no primary reasoning to strip ([#17473](https://github.com/can1357/oh-my-pi/issues/17473))
- Fixed `read` of a whole URL returning no content when the page's first line is over the 50 KB output budget, as on minified pages read with `:raw`; it now shows that line's first 50 KB ([#17500](https://github.com/can1357/oh-my-pi/pull/17500) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed an advisor whose usage-limited account kept being reported as switchable retrying the same capped account thousands of times; it now tries each sibling account at most once per provider per failing review, then falls back, waits, or pauses on the quota ([#17472](https://github.com/can1357/oh-my-pi/issues/17472))
- Fixed LSP definition, type definition, implementation and reference results carrying a stray carriage return on every source context line from files with Windows (CRLF) line endings ([#17549](https://github.com/can1357/oh-my-pi/pull/17549) by [@JustasMasiulis](https://github.com/JustasMasiulis))

## [18.14.1] - 2026-10-31

### Added

- Added the `providers.openai-codex.daybreak` setting (default on) to stop omp from automatically requesting the Daybreak Blue cyber access program on eligible ChatGPT accounts; each session follows its own value ([#17508](https://github.com/can1357/oh-my-pi/pull/17508) by [@H4vC](https://github.com/H4vC))
- Added queueable compaction: `/compact` sent with the follow-up key (Ctrl+Q) while the agent works now runs when it yields instead of interrupting it ([#17397](https://github.com/can1357/oh-my-pi/pull/17397) by [@H4vC](https://github.com/H4vC))
- Added `omp session lease [--json] -- <session-id>...` and the RPC command `get_session_lease`, which report which sessions a running omp owns (`{"held": [...], "unknown": [...]}`) without taking ownership, so another program can check a session without forking it ([#17428](https://github.com/can1357/oh-my-pi/pull/17428) by [@andrebrait](https://github.com/andrebrait))
- Added opt-in `title.refreshAfterPrompts`: every N operator prompts, the judge model checks whether a generated session title still fits the conversation and regenerates it when it does not; user-set titles are never replaced ([#17443](https://github.com/can1357/oh-my-pi/pull/17443) by [@wolfiesch](https://github.com/wolfiesch))
- Gateway rows discovered from `/v1/models` now keep the `reasoning_effort_map` and `reasoning_required` facts they advertise: a route that serves only low/high/max routes `medium` to `high` instead of the nearest lower tier, and a thinking-off request still sends a tier the route accepts ([#17395](https://github.com/can1357/oh-my-pi/pull/17395) by [@Maziar123](https://github.com/Maziar123))
- Computer-use scripts can wait for a window opened by an action and read it in the same call with a window filter's optional `wait` ([#17391](https://github.com/can1357/oh-my-pi/pull/17391) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- `read` of a web page keeps the title, description, author and dates of its `<meta>` tags and lists the others by name only, so pages cost about 6% fewer tokens ([#17393](https://github.com/can1357/oh-my-pi/pull/17393) by [@will-bogusz](https://github.com/will-bogusz))
- On the Anthropic API, the newest message now keeps all its images up to the 128 MB request limit, past the 120 MB image budget ([#17492](https://github.com/can1357/oh-my-pi/pull/17492) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed account-policy recovery repeatedly rotating through denied credentials instead of surfacing the error or using the configured model fallback, including unnecessary sibling-unblock waits after the account allowance is spent ([#17439](https://github.com/can1357/oh-my-pi/pull/17439) by [@wolfiesch](https://github.com/wolfiesch))
- Startup prewalk now arms a later fallback candidate of the role named by prewalk.into when its first candidate is unavailable, matching /prewalk and /new ([#17373](https://github.com/can1357/oh-my-pi/pull/17373)).
- Fixed `omp install git:github.com/user/repo` treating `git` as the host instead of installing the GitHub plugin ([#17436](https://github.com/can1357/oh-my-pi/issues/17436)).
- Fixed `read` showing a zip, tar, asar or ISO archive's old contents after a same-size rewrite within milliseconds of its previous write, on filesystems with coarse timestamps such as Linux ext4 ([#17389](https://github.com/can1357/oh-my-pi/pull/17389) by [@will-bogusz](https://github.com/will-bogusz))
- Browser `fill` in Chrome replaces the text of rich-text editors such as Slate (Discord) and Lexical instead of leaving the old text in place or breaking the editor, and an empty fill clears them ([#17417](https://github.com/can1357/oh-my-pi/pull/17417) by [@will-bogusz](https://github.com/will-bogusz))
- Requests to the Anthropic API and Factory Droid's hosts now drop their oldest images when long text, tool arguments, or re-declared tool definitions would otherwise push the request past the host's size limit ([#17492](https://github.com/can1357/oh-my-pi/pull/17492) by [@will-bogusz](https://github.com/will-bogusz))
- Factory Droid requests size images against what each route actually sends: Gemini models count their expanded tool schemas and no longer drop images for another model's reasoning, and only Claude models count withdrawn tool definitions ([#17492](https://github.com/can1357/oh-my-pi/pull/17492))

## [18.14.0] - 2026-10-29

### Breaking Changes

- Custom tool loaders now resolve the injected host SDK themselves; constructors take cwd as their first argument instead of a pi namespace.
- WebMCP now uses Chrome's native WebMCP support through WebMcpController, which accepts a Puppeteer Page. The former page-hook installation helpers, bridge constant, and page-hook types have been removed; Tern tabs no longer support WebMCP.
- Provider-qualified model selectors in --model, settings, roles, and task agents must identify an exact model ID or alias. Near matches now fail with a helpful error and suggestions instead of silently selecting a sibling model. Bare selectors such as opus retain fuzzy matching, and the Google Vertex Claude alias remains supported. Older migrated web fallback chains replace the retired Codex entry with openai-codex/gpt-5.6-sol.

### Added

- Agents can send an interim response without ending the current task by writing Markdown to out:// (or using > out:// in bash), with streaming output up to 64 KiB. This is enabled by default in the interactive TUI and can be configured with out.enabled; it is disabled by default in print, RPC, and ACP sessions.
- Added computer-tool approval modes: tools.approval["computer.control"] can allow unattended foreground control on dedicated machines or deny the request without prompting. The approval mode does not itself grant access.
- Added optional task-file input (task.file=true), allowing subagent instructions to be loaded from an absolute UTF-8 file path or local:// URL with the submitted path and SHA-256 recorded ([#17133](https://github.com/can1357/oh-my-pi/pull/17133) by [@iliaal](https://github.com/iliaal)).
- Sessions can be pinned or unpinned from the resume picker with Alt+K and Alt+Shift+K, or the remappable app.session.pin and app.session.unpin actions. Pinned sessions move to the top and take priority in search results ([#9837](https://github.com/can1357/oh-my-pi/pull/9837) by [@zhang17-24](https://github.com/zhang17-24)).
- Added PI_LINK_SCHEME and optional PI_LINK_HOST, allowing file links from SSH or tmux sessions to open through a desktop protocol handler ([#15855](https://github.com/can1357/oh-my-pi/pull/15855) by [@KunoLu](https://github.com/KunoLu)).
- Extensions and RPC clients can start live voice sessions using their own WebRTC peer, including phone-browser clients, through ctx.startLive({ sdpOffer }) or live_connect ([#17013](https://github.com/can1357/oh-my-pi/pull/17013) by [@materemias](https://github.com/materemias)).
- Extensions can customize assistant-text rendering and rerender individual replies through the opt-in extensionRenderers.assistantText setting ([#16238](https://github.com/can1357/oh-my-pi/pull/16238) by [@materemias](https://github.com/materemias)), and can register interactive link schemes with extension callbacks and renderer fallbacks ([#16239](https://github.com/can1357/oh-my-pi/pull/16239) by [@materemias](https://github.com/materemias)).
- /debug reports now include session-logs.txt containing all log records written by the reporting session and its subagents for the current day.
- Added prewalk.from and prewalk.into settings to choose the planning model and handoff target (default @default → @smol); /prewalk [into] and /prewalk restart [from] [into] override them for one command ([#17373](https://github.com/can1357/oh-my-pi/pull/17373) by [@H4vC](https://github.com/H4vC)).

### Changed

- Improved startup responsiveness by deferring nonessential UI, accessibility, browser, provider, slash-command, and interactive-composer loading until needed, and by overlapping independent session preparation work.
- OpenAI live steering is now disabled by default for GPT models. Typed messages wait for the next tool boundary unless providers.openaiLiveSteering is enabled, avoiding unsupported in-flight message errors.
- HTML exports now match the /stats visual design with a higher-contrast light theme, timeline and full-trace views, and navigation for nested subagents and advisors. Packaged viewers use integrity-pinned shared assets and require network access; source checkouts continue to embed the viewer.
- tui.autoGraph now defaults to auto: charts are refined by the judge for supported native TypeSafe judge models and otherwise use the built-in estimate.
- Filesystem changes are detected automatically, so manual scan-cache invalidation after edits is no longer needed.
- Model refreshes use substantially less CPU by reusing unchanged models and avoiding repeated model-cache database opens.
- Overlapping sloppy-edit operations are now applied sequentially, with each operation matched against the result of the preceding operation.
- PI_INTENT_PROMPT and PI_INTENT_DESC can now customize the system guidance and tool-schema description for the i intent field.
- Printed JSON values in eval, including large Python dictionaries and lists, are displayed as collapsible JSON trees.
- Codex and Claude rate-limit reset warnings now appear once per reset across conversations and windows, only during the final six hours; the status line continues to show the countdown.
- The . and c continue shortcuts now simply answer an unanswered last message instead of adding a hidden continue directive.
- With bash.gitGuard enabled, checkout, switch, restore, reset, and stash operations run safely in linked worktrees, while discarded uncommitted changes are preserved for recovery.
- Sessions with computer use enabled receive the desktop guide before the first computer call.
- The Tern interface now presents warnings, errors, update notices, file reads, and completed background work consistently with chat messages.
- Muted live voice sessions remain visibly muted while the voice model starts work.

### Fixed

- Fixed live configuration reloads missing edits immediately after a symlink switches to another file in the same directory.
- Fixed auth-gateway model routing after catalog refreshes so bare model IDs select the highest-priority credentialed provider, with wire-format compatibility used as a tie-breaker.
- Fixed chart recommendations that incorrectly inferred whether higher or lower values were better from row or column names; smart charting now uses the judge and avoids charting unsuitable numeric text such as page or step numbers.
- Fixed binary data flowing through background Bash pipelines being displayed as corrupted text or counted as huge line output.
- Fixed browser-tab closing delays when reattaching after a worker exits.
- Fixed startup warnings being obscured by the Tern interface; they now appear as normal in-app warnings.
- Fixed todo init clearing existing flat items when list was empty.
- Fixed legacy extensions using detached event handlers failing to load.
- Fixed MCP tools connected during vibe mode being activated prematurely and exceeding provider tool limits.
- Fixed Bash services rejecting port 0 when a log readiness condition was also provided.
- Fixed context usage and automatic compaction overstating token usage for inline tool descriptors.
- Fixed terminal titles not being restored after exit on terminals without title-stack support, including Windows consoles.
- Fixed cached approval directory grants that did not cover every target in a request.
- Fixed text typed during startup being delayed until startup completed, including resumed drafts.
- Fixed pull-request metadata and diffs remaining stale after a successful git push.
- Fixed live voice playback clicks when audio stalls mid-word.
- Fixed read rejecting artifact URLs from truncation hints under cached approvals or restricted folders.
- Fixed peer task acknowledgements being mistaken for final answers, so wait continues until the peer replies.
- Failed Hindsight memory recalls and retention operations now produce visible warnings instead of silently continuing without memory.
- Fixed long conflict-path handling, conflict-content selectors, and stale conflict IDs after aborted merges or external file changes.
- Fixed cancelled MCP OAuth flows and authentication lookups from crashing the session.
- Fixed progress HUD entries for idle local-model workers that were no longer used.
- Improved LSP diagnostics reliability across cold starts, push-diagnostics servers, save-only servers, retries, multi-server and multi-file edits, and reopened files; incomplete results are no longer reported as clean, and repeated clangd checks are faster.
- Fixed live job widgets showing incidental text from files, web pages, or search results instead of the actual job status.
- Fixed repeatedly failing advisor batches being retried indefinitely; they are now dropped after three failures.
- Fixed thinking overrides on prefix-bound Claude models from losing their provider prefix behavior during compaction and retries.
- Fixed failed large-value JSON queries from displaying the rejected value instead of a useful error.
- Fixed F5 retry reporting no retry when a background result arrived after cancellation or interruption.
- Fixed WebMCP invocation errors being empty and timed-out page invocations continuing to run.
- Fixed HTTP 413 errors for Factory Droid GPT and Grok after computer-use sessions by removing obsolete screenshots from requests.
- Fixed unavailable configured default or dictation models being silently replaced; omp now warns and identifies the fallback model.
- Fixed LSP references for files in sibling Git worktrees by adding those checkouts to the active workspace.
- Improved macOS computer-use behavior for applications without windows by opening the app and inspecting its returned window in one operation.

## [18.13.3] - 2026-10-28

### Added

- Manual compactions (RPC `compact`, `/compact`, extension `ctx.compact()`) emit `manual_compaction_start` and `manual_compaction_end` session events, so RPC hosts can show compaction progress; `docs/rpc.md` documents these with the other progress events (`retry_fallback_applied`, `ttsr_triggered`, `goal_updated`) ([#17247](https://github.com/can1357/oh-my-pi/pull/17247) by [@Quelaan1](https://github.com/Quelaan1))
- Added `retry.rateLimitWalksChain` (default `false`): with it on, a 429 rate limit after a turn with signed Claude thinking moves to the next model in `retry.fallbackChains` at once instead of retrying the throttled model until `retry.maxRetries` is spent ([#17232](https://github.com/can1357/oh-my-pi/pull/17232) by [@sjawhar](https://github.com/sjawhar))
- Sessions can be renamed from the resume picker: the new title persists as a user title without loading the session, and renames of live sessions are refused instead of forking the transcript ([#17262](https://github.com/can1357/oh-my-pi/pull/17262) by [@Twilight0](https://github.com/Twilight0))
- Added `display.advisorCollapsedLines` (Settings → Appearance → Display) to cap how many note lines a collapsed advisor card shows; the default keeps the full preview ([#17228](https://github.com/can1357/oh-my-pi/pull/17228) by [@bluecapone](https://github.com/bluecapone))
- `omp config list --scope global|project` lists only the keys that layer sets, with the values as written: path-scoped `enabledModels`, `enabledProviders` and `disabledProviders` entries (`{ path, … }`) stay unresolved, so a host can edit the global value without dropping them ([#17246](https://github.com/can1357/oh-my-pi/pull/17246) by [@Quelaan1](https://github.com/Quelaan1))
- `tools.xdevNotices: false` hides the `xd://: mounted …` notices shown as MCP servers connect, without turning on `startup.quiet` ([#17263](https://github.com/can1357/oh-my-pi/pull/17263) by [@MaisonnatM](https://github.com/MaisonnatM))

### Changed

- Updated Bun engine requirement to ≥1.4.4

### Fixed

- A running job's glance keeps the whole a meter counts instead of the bare numerator: a widget whose headline restated `140` beside a `140/190` bar now draws `140/190` in the job card, the HUD pill and the status line ([#17226](https://github.com/can1357/oh-my-pi/pull/17226) by [@iacore](https://github.com/iacore))
- Fixed the managed-skills root guard rejecting a symlinked store outright; a root that resolves to a directory now accepts writes inside its target, while a broken link or a link to a non-directory is still refused ([#17201](https://github.com/can1357/oh-my-pi/pull/17201) by [@iacore](https://github.com/iacore))
- Fixed experimental context rollover repeatedly running during tool calls when the fixed prompt and tool schemas already exceed the recovery band ([#17205](https://github.com/can1357/oh-my-pi/issues/17205))
- Fixed Ctrl+D during deferred extension startup falsely reporting an extension exit error and exiting 1 instead of closing cleanly ([#17259](https://github.com/can1357/oh-my-pi/issues/17259)).
- Resuming a session, or reviving a parked or restored subagent, after a prewalk or plan-yolo handoff continues on the model and effort the handoff switched to instead of falling back to the planning model ([#17229](https://github.com/can1357/oh-my-pi/pull/17229) by [@shgew](https://github.com/shgew))
- Fixed one interrupt silently stopping a session from ever waking on its own background job results again: an interrupt (Esc, the RPC `abort` command, an ACP cancel, a collab guest stop, an extension's `ctx.abort()`) that stops no run and no queued work no longer suppresses those wakes, and after an interrupt that did stop a run they come back once a later turn has run and ended. Esc on the "waiting on background jobs" row still ends that wait: its results land in context for your next prompt, as before ([#17243](https://github.com/can1357/oh-my-pi/pull/17243) by [@sjawhar](https://github.com/sjawhar))
- Fixed `!` commands on zsh/fish waiting forever at interactive prompts (e.g. the Oh My Zsh update question on `!code .`); keystrokes now go to the running command while it runs, and Esc still cancels ([#17210](https://github.com/can1357/oh-my-pi/issues/17210))
- Fixed auto-compaction firing early on OpenAI-compatible chat-completions models that don't replay past reasoning ([#15797](https://github.com/can1357/oh-my-pi/issues/15797), [#17231](https://github.com/can1357/oh-my-pi/pull/17231) by [@ghisguth](https://github.com/ghisguth))
- Eval's `tool.<name>(…)` now accepts `xd://<name>` and the Claude Code `mcp__<server>__<tool>` spelling like direct tool calls, and reports registered but unavailable tools instead of "Unknown tool" ([#17250](https://github.com/can1357/oh-my-pi/issues/17250))
- Updated the `ask` prompt to encourage assistants to show missing decision context before the dialog opens ([#17242](https://github.com/can1357/oh-my-pi/pull/17242) by [@jasonharrison](https://github.com/jasonharrison))
- Custom LiteLLM providers now refresh cached model rosters after paginated `/v2/model/info` discovery was fixed; cached first-page-only lists no longer hide later-page models ([#17237](https://github.com/can1357/oh-my-pi/pull/17237) by [@maykonmichel](https://github.com/maykonmichel)).
- Fixed hosted search repeating the same request when the active model is also its search target but uses a cloned or refitted model object ([#17202](https://github.com/can1357/oh-my-pi/pull/17202) by [@mateo-bolanos](https://github.com/mateo-bolanos)).
- Fixed a killed or failed inline browser tab worker keeping its connection to the browser relay, which left Chrome's "started debugging this browser" bar on every tab until the omp session exited ([#17212](https://github.com/can1357/oh-my-pi/pull/17212) by [@nickzitzer](https://github.com/nickzitzer))
- Fixed a live tool card dropping the model's `i` intent, which the harness strips from the args `tool_execution_start` carries; the card now keeps it, so a bash call in Tern shows its description instead of a bare "Bash" as it already did in a resumed session ([#17197](https://github.com/can1357/oh-my-pi/pull/17197) by [@iacore](https://github.com/iacore))
- RPC sessions now report settled (`isSettled: true`, `session_settled`) after a turn whose failed `todo` call queued a reminder for the next prompt, instead of appearing busy until another prompt arrives ([#17238](https://github.com/can1357/oh-my-pi/pull/17238) by [@kmccleary3301](https://github.com/kmccleary3301))
- `/annotate` keeps notes and an unfinished note when the overlay is closed without sending them: reopening the same source restores them, **Saved draft** resumes any of the session's drafts, and **Discard notes and close** drops one ([#17271](https://github.com/can1357/oh-my-pi/pull/17271) by [@H4vC](https://github.com/H4vC), based on [#17230](https://github.com/can1357/oh-my-pi/pull/17230) by [@Shadorain](https://github.com/Shadorain)).
- Annotation feedback names each note's source line, so notes on blank or repeated lines stay distinguishable ([#17271](https://github.com/can1357/oh-my-pi/pull/17271) by [@H4vC](https://github.com/H4vC), based on [#17230](https://github.com/can1357/oh-my-pi/pull/17230) by [@Shadorain](https://github.com/Shadorain)).
- Fixed `/tan` clones ending without a final answer when they call `ask`; the clone now keeps running and the parent receives its final answer instead of an empty result ([#17223](https://github.com/can1357/oh-my-pi/pull/17223) by [@trukhinyuri](https://github.com/trukhinyuri))
- Pasting in a terminal with enhanced paste (Tern, kitty) now lands in the open dialog's field — the agents hub's New agent description, an /annotate note — instead of the hidden prompt
- Pasting or dropping an image file into the prompt in a terminal with enhanced paste (Tern, kitty) now attaches the image instead of typing its path
- The plan review's edit button in Tern names your editor ("Edit in Notepad", "Edit in nvim") instead of "Edit in $EDITOR"
- Fixed `/tan` clones ending without a final answer when they call `ask`; the clone now keeps running and the parent receives its final answer instead of an empty result ([#17223](https://github.com/can1357/oh-my-pi/pull/17223) by [@trukhinyuri](https://github.com/trukhinyuri))
- Fixed GitHub `/review` diff links keeping the snapshot that built the request after the cached diff refreshes in the background, instead of opening whatever file now sits at the same index ([#16310](https://github.com/can1357/oh-my-pi/pull/16310) by [@tkossak](https://github.com/tkossak))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@529c1841b699](https://github.com/can1357/oh-my-pi/blob/529c1841b6990b8c014aa79bac60ac2d54fbaf83/packages/coding-agent/CHANGELOG.md).
## [18.13.2] - 2026-10-27

### Added

- Extensions in the interactive TUI can read and directly switch plan, vibe, goal, and loop modes with `ctx.sessionModes` and observe changes with the `mode_changed` event, without submitting slash commands; `extensionHandlers.modeControl: false` turns off extension-driven mode changes ([#15753](https://github.com/can1357/oh-my-pi/pull/15753) by [@Shadorain](https://github.com/Shadorain))
- RPC hosts can capture draft-only speech-to-text with live previews when speech input is enabled, without submitting an agent turn; slow flushes have adjustable deadlines, and failed transcription does not block a session change after capture closes ([#17158](https://github.com/can1357/oh-my-pi/pull/17158) by [@felipe-santos-aya](https://github.com/felipe-santos-aya)).
- Added `discovery.advertisedReasoning` to let a custom provider opt out of the reasoning ladder its `/v1/models` rows advertise (default `true`); `discovery: proxy` now reads that ladder, its `none` off-switch, and an explicit `reasoning: false` instead of building every model's thinking surface from the bundled catalog reference alone ([#15255](https://github.com/can1357/oh-my-pi/issues/15255), [#17077](https://github.com/can1357/oh-my-pi/pull/17077) by [@Youwenqwq](https://github.com/Youwenqwq))
- `WATCHDOG.yml` advisor entries now accept `scope` (`main`, `subagent`, or `all`, default `all`) to attach an advisor only to the top-level session or only to advised subagents, and `includeReasoning: false` to omit primary assistant `_thinking:_` blocks from advisor review deltas ([#17058](https://github.com/can1357/oh-my-pi/pull/17058) by [@trukhinyuri](https://github.com/trukhinyuri))
- Added `session.worktreeScope` to keep the resume picker scoped to one directory ([#17061](https://github.com/can1357/oh-my-pi/pull/17061) by [@Dante-dan](https://github.com/Dante-dan)).
- LM Studio decision models can now serve the `judge` role (`modelRoles.judge: lm-studio/<model>`); they answer over LM Studio's `/v1/decisions` endpoint instead of being offered as chat models ([#17169](https://github.com/can1357/oh-my-pi/pull/17169) by [@richiestanaway](https://github.com/richiestanaway))
- Extensions' `getAllTools()` now reports `mcpServerName`, `mcpToolName` and `mcpReadOnlyHint` for MCP-backed tools, so an extension can tell read-only connector tools from ones that change things ([#17120](https://github.com/can1357/oh-my-pi/pull/17120) by [@cfpperche](https://github.com/cfpperche))
- RPC: `navigate_tree` (move the leaf in the same session file, optionally summarizing the abandoned branch), `abort_branch_summary` and `set_label`, with matching `RpcClient` methods ([#17138](https://github.com/can1357/oh-my-pi/pull/17138) by [@andrebrait](https://github.com/andrebrait))
- RPC: delta `message_update` frames (`messageUpdates: "delta"`) now carry the block on start/end events and the message on a restart, so a client can rebuild the streaming message from deltas alone ([#17137](https://github.com/can1357/oh-my-pi/pull/17137) by [@andrebrait](https://github.com/andrebrait))
- `ctx.ui.input` now accepts `{ secret: true }` to mask typed characters as bullets in the TUI, forward an optional `secret` host hint on RPC `extension_ui_request` frames, and refuse plaintext form elicitation in ACP mode ([#17080](https://github.com/can1357/oh-my-pi/pull/17080) by [@GTanger](https://github.com/GTanger))
- Added opt-in `gc.autoCompress` (default off): interactive launches start a detached, low-priority `omp gc --compress --apply` at most once a day, so idle sessions are stored compressed without running the command; volumes where compression does not shrink a probe file (e.g. macOS 27) are skipped, and the latest run's output or skip reason is in `gc-auto-compress.log` in the agent dir ([#17189](https://github.com/can1357/oh-my-pi/pull/17189) by [@wolfiesch](https://github.com/wolfiesch))
- Added `withFatLto` to the Nix package: `omp.override { withFatLto = false; }` links `pi-natives` with thin LTO for faster builds ([#13752](https://github.com/can1357/oh-my-pi/pull/13752) by [@n3oney](https://github.com/n3oney))

### Changed

- Bundled `scout` subagents now include `ast_grep` in their default tool list, matching the agent prompt's AST-search directive; `scout` stays read-only, so `lsp` (which can rename and apply code actions) is not added ([#17151](https://github.com/can1357/oh-my-pi/pull/17151) by [@sinhduc01](https://github.com/sinhduc01))
- Clearing a draft now brings back the idle recap and idle compaction it held off, a subagent view you return to gets the recap it still owed, and prompts, turn-starting messages and IRC wakes that arrive during idle compaction wait for it to finish; SDK owners can opt a session in with `AgentSession.enableIdleMaintenance({ isBlocked, scheduledTurn, onRecap })` and `refreshIdleMaintenance()` ([#17136](https://github.com/can1357/oh-my-pi/pull/17136) by [@andrebrait](https://github.com/andrebrait))
- TTSR interrupts include a bounded excerpt of the text that matched the rule, quoted as untrusted data with harness tags escaped; excerpts are retained once per stream, preserved alongside AST matches, and omitted for zero-width matches ([#17099](https://github.com/can1357/oh-my-pi/pull/17099) by [@shgew](https://github.com/shgew))
- Sessions that load several provider-registering extensions into a shared model registry (subagents, `/tan`, SDK hosts) start faster: the model catalog is rebuilt once instead of once per extension ([#17088](https://github.com/can1357/oh-my-pi/pull/17088) by [@Delije4](https://github.com/Delije4))
- Qwen 3.8 models (for example `Qwen3.8-Flash-Next` served locally) now get the `replace` edit tool instead of hashline, like Kimi, DeepSeek and GLM 5.3 Flash; an explicit `edit.mode`, `edit.modelVariants`, `PI_EDIT_VARIANT` or `PI_STRICT_EDIT_MODE` still wins ([#17096](https://github.com/can1357/oh-my-pi/pull/17096) by [@ianderse](https://github.com/ianderse))
- ACP clients now receive each tool's name on `tool_call`, so tools without a specific ACP kind (`task`, `wait`, `ask`, …) show their own name instead of a generic "tool" label ([#17162](https://github.com/can1357/oh-my-pi/pull/17162) by [@epk](https://github.com/epk))
- `/context` now opens an interactive, read-only viewer of the active prompt, tools, messages, and thinking with estimated token usage and per-tool output, instead of the static usage report ([#16160](https://github.com/can1357/oh-my-pi/pull/16160) by [@C-W-Z](https://github.com/C-W-Z)).
- Nix builds cache Rust dependencies and the native addon in separate derivations, so Rust edits no longer recompile every dependency and TypeScript edits reuse the addon ([#13752](https://github.com/can1357/oh-my-pi/pull/13752) by [@n3oney](https://github.com/n3oney))

### Fixed

- Fixed `ask` questions being unanswerable while the prompt held a draft: Up/Down now hand the keyboard to the question (typing still goes to the draft until then), and the untouched draft is back in the prompt once the question is answered or cancelled ([#17215](https://github.com/can1357/oh-my-pi/pull/17215) by [@H4vC](https://github.com/H4vC))
- Fixed the Agent Hub becoming unreachable after the last subagent finished: the people icon now stays (muted) while the session has subagents to inspect, and `/subagents` opens the hub as an alias of `/hub` ([#17215](https://github.com/can1357/oh-my-pi/pull/17215) by [@H4vC](https://github.com/H4vC))
- Fixed `/goal pause` leaving the `goal` tool active; pausing now restores the toolset from before the goal started ([#15753](https://github.com/can1357/oh-my-pi/pull/15753) by [@Shadorain](https://github.com/Shadorain))
- Fixed `/live` flipping between `listening` and `speaking` at every pause in the assistant's speech; `speaking` now holds through short pauses ([#17114](https://github.com/can1357/oh-my-pi/issues/17114))
- Fixed the `workflowz` notice showing Python call forms in JS-only sessions and describing keep-alive workers when `eval.workpool.freshAgents` is on ([#17152](https://github.com/can1357/oh-my-pi/pull/17152) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the first request after midnight or a working-directory change rewriting the conversation's first message, which broke OpenAI response chaining and the provider prompt cache, when an extension `context` handler or secret obfuscation was active, when an extension inserted its own message afresh on every request (superpowers' bootstrap), or when requests from one or more advisors ran in between; the new date or directory is now appended after the earlier turns, and is repeated when a side question (`/btw`) or a branch left out the turn that carried it ([#17117](https://github.com/can1357/oh-my-pi/pull/17117) by [@sjawhar](https://github.com/sjawhar))
- Fixed `:auto` on a retry fallback entry being ignored: a fixed-effort session now switches to auto thinking on that fallback instead of inheriting the failing turn's effort, and advisor fallbacks keep following the primary's effort without enabling unverified thinking ([#17100](https://github.com/can1357/oh-my-pi/pull/17100) by [@shgew](https://github.com/shgew))
- Fixed `ssh://` home-relative paths resolving against literal `/~` instead of the remote account's home ([#17182](https://github.com/can1357/oh-my-pi/pull/17182) by [@alphastorm](https://github.com/alphastorm))
- Fixed searches of `ssh://` directories failing with unsupported directory scans ([#17182](https://github.com/can1357/oh-my-pi/pull/17182) by [@alphastorm](https://github.com/alphastorm))
- Fixed clone-first worktrees carrying source-bound Python environments and CMake build trees, including self-ignored and nested directories ([#17181](https://github.com/can1357/oh-my-pi/pull/17181) by [@alphastorm](https://github.com/alphastorm))
- Fixed clean cloned worktrees carrying files ignored only by the source checkout, while retaining caches ignored by the target ([#17181](https://github.com/can1357/oh-my-pi/pull/17181) by [@alphastorm](https://github.com/alphastorm))
- Fixed glob patterns ending in `/` returning no directories or including matching files; directory-only constraints now work across local, URL, and multi-root searches ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed recursive `skill://` glob and find discovery skipping contained linked directories; linked resources keep their skill URLs and directory cycles terminate ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed find treating nonempty linked files as empty and dropping them before judgment ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed JSON selectors failing on BOM-prefixed input, backup and extensionless files, and modifier-only queries ([#17179](https://github.com/can1357/oh-my-pi/pull/17179) by [@alphastorm](https://github.com/alphastorm))
- Fixed JSON selectors on `ssh://` text files while preserving pagination and the remote read limit ([#17179](https://github.com/can1357/oh-my-pi/pull/17179) by [@alphastorm](https://github.com/alphastorm))
- Fixed `tool.apply_patch(...)` being rejected as an unknown tool in JavaScript eval when apply-patch editing is enabled ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed eval silently changing supplied cell deadlines without showing the requested and effective timeouts ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed unavailable Python remaining in eval's advertised languages and corrected its interpreter setup guidance ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed PDF archive members returning a binary-entry banner instead of converted text, with PDF selectors and page-image reads now supported ([#17175](https://github.com/can1357/oh-my-pi/pull/17175) by [@alphastorm](https://github.com/alphastorm))
- Fixed `github` `run_watch` labeling unavailable or partial failed-job logs as full logs, and included bounded fetch-failure reasons ([#17173](https://github.com/can1357/oh-my-pi/pull/17173) by [@alphastorm](https://github.com/alphastorm))
- Fixed `github` `pr_create` echoing large PR bodies in creation summaries and `xd://github` result details ([#17173](https://github.com/can1357/oh-my-pi/pull/17173) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw URL reads prepending transport headers and normalizing response whitespace; raw URL bodies, ranges, and artifacts now share source-body coordinates ([#17171](https://github.com/can1357/oh-my-pi/pull/17171) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw ranged reads adding elision rows, continuation notices for satisfied ranges, and conflict instructions to selected source text ([#17171](https://github.com/can1357/oh-my-pi/pull/17171) by [@alphastorm](https://github.com/alphastorm))
- Fixed `read` replacing a valid HTML page with a stale or missing guessed `.md` page; alternate representations now report their actual source URL ([#16834](https://github.com/can1357/oh-my-pi/issues/16834))
- Fixed implicit interactive `autoResume` failing every launch when a saved model cannot be restored and model fallback is disabled: startup now warns and opens a fresh session without carrying over the old history or cache identity, while preserving the original `--max-time` deadline. Saved-model diagnostics in the warning are sanitized and length-limited before display. Explicit resume and headless model-restoration restrictions remain unchanged ([#17163](https://github.com/can1357/oh-my-pi/pull/17163) by [@SAKANA-MOONLIGHT](https://github.com/SAKANA-MOONLIGHT)).
- Fixed `proc://<id>/mode` reporting a known in-process job or agent as a missing service, and clarified that stdin and lifetime modes are services-only ([#17170](https://github.com/can1357/oh-my-pi/pull/17170) by [@alphastorm](https://github.com/alphastorm))
- Fixed Rex and other OSC 7501 terminals losing the `working` or `blocked` indicator when omp redraws a user message during a run ([#17145](https://github.com/can1357/oh-my-pi/issues/17145))
- Fixed hintless Google HTTP 429 model-capacity responses using the 45–75s model-capacity backoff instead of the short generic retry delay ([#17127](https://github.com/can1357/oh-my-pi/pull/17127) by [@GTanger](https://github.com/GTanger))
- Fixed `skill://` reads, `/skill:` commands (terminal, ACP and RPC) and subagent autoload skills serving a plugin's old version, or failing with `File not found`, in a running session after `omp plugin upgrade` installed a new version; the session now rediscovers its skills and uses the upgraded files, whether or not the old version's directory was deleted ([#17027](https://github.com/can1357/oh-my-pi/pull/17027) by [@sjawhar](https://github.com/sjawhar))
- Fixed Esc on a busy session (and RPC `abort_and_restore_queue`) silently discarding queued messages from extensions and agents, such as `pi.sendMessage` steer/follow-up cards and agent-attributed prompts; they now appear in the transcript without restarting the run and reach the model with your next prompt ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed a failed delivery of messages typed during compaction discarding other queued messages, such as an extension's prompt; only the messages that delivery queued are taken back, and messages anything else queued before, during or after it stay queued ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed a failed delivery of messages typed during compaction sending the first of them twice: once now and again with the retried batch ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed `--resume <file|id>`, `--continue`, `SessionManager.continueRecent()`, the resume pickers and RPC `open_session` reviving an old copy of a conversation that had continued in a new file because omp could not keep writing the original (another omp process held it, or the file changed under it); resume now opens the copy with the newest turn, unless the original has turns of its own that copy lacks (for `--resume`, the pickers, and `--continue` or auto-resume of the terminal's last session), and says which file it picked; `--continue` and auto-resume without a record of the terminal's last session, and RPC `open_session`, take the copy with the newest turn among all linked copies, whichever one was written last. Copies saved before this fix are not linked and still resume as before ([#17159](https://github.com/can1357/oh-my-pi/pull/17159) by [@sjawhar](https://github.com/sjawhar))
- Fixed a `retry.fallbackChains` entry naming another Claude model being skipped while the latest Claude turn carries signed thinking: the chain now moves to that entry when the failure is on another model, is not retried (an account-policy denial, a non-retryable error, or a wait past `retry.maxDelayMs`), or has spent its retries ([#17115](https://github.com/can1357/oh-my-pi/pull/17115) by [@sjawhar](https://github.com/sjawhar))
- Anthropic composer predictions now cache the persisted conversation prefix; `/btw` follow-ups reuse stable topic history without caching regenerated image descriptions ([#17186](https://github.com/can1357/oh-my-pi/issues/17186))
- Fixed `wait` returning a skipped-tool error for background completions, peer messages, or parent steering queued before execution ([#17174](https://github.com/can1357/oh-my-pi/pull/17174) by [@alphastorm](https://github.com/alphastorm))
- Session-stop extensions now pass all continuation messages to the agent instead of silently discarding every message after the first; blocking decisions still take priority ([#17129](https://github.com/can1357/oh-my-pi/pull/17129) by [@aktanazat](https://github.com/aktanazat))
- Fixed the crash and SIGTERM recovery hint offering `omp --resume <id>` for a session that was never saved to disk, which `--resume` cannot load; such a session now prints no resume command ([#17119](https://github.com/can1357/oh-my-pi/pull/17119) by [@sjawhar](https://github.com/sjawhar))
- Fixed Ctrl+V over SSH pasting the server's clipboard when the client terminal forwards the key instead of pasting (e.g. Tern on Windows into a macOS host); omp now leaves the remote clipboard alone and points you to your terminal's paste shortcut ([#17149](https://github.com/can1357/oh-my-pi/pull/17149) by [@H4vC](https://github.com/H4vC))
- Fixed `apply_patch` committing unmatched old/context text or dropping numeric prefixes; matching now uses complete lines without changing other edit modes' fuzzy behavior ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed context-free `apply_patch` line deletions leaving blank rows, including first, last and only lines ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed `apply_patch` rejecting move-only updates and move-then-add envelopes; moves preserve source bytes and permissions and later sections see the ordered file state ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed `omp plugin` commands applying changes under `--dry-run`: `upgrade` and `omp update --plugins --check` now preview, and actions without a preview reject the flag ([#17104](https://github.com/can1357/oh-my-pi/pull/17104) by [@sjawhar](https://github.com/sjawhar))
- Turning off `async.widgets` mid-session now stops spec requests for already-shown job widgets and aborts any request in flight ([#17090](https://github.com/can1357/oh-my-pi/pull/17090) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `learn` not hot-registering a newly minted or updated managed skill in the active session (`session.skills`, `skill://`, and the system prompt), and fixed `composeRecallQuery` dropping prior user turns when an earlier turn repeated the latest prompt ([#17113](https://github.com/can1357/oh-my-pi/pull/17113) by [@GTanger](https://github.com/GTanger))
- Fixed `@path` file mentions skipping `.pdf`, `.docx`, `.xlsx`, `.pptx`, and `.epub` files as binary instead of converting them to Markdown with `markit` like CLI `@file` arguments and `read` ([#17193](https://github.com/can1357/oh-my-pi/pull/17193) by [@GTanger](https://github.com/GTanger))
- Fixed an automatic retry fallback (a hop down `retry.fallbackChains` or the Fireworks Fast degrade) re-rendering the system prompt for the new model, which made Anthropic write the whole cached conversation again on each hop; a hop now keeps the Model line and Delegation wording, and rebuilds only when the new model needs a different edit mode, tool-description handling, or tool set ([#17014](https://github.com/can1357/oh-my-pi/pull/17014) by [@sjawhar](https://github.com/sjawhar))
- Fixed a live subagent's system prompt re-rendering its peer list, with each peer's current activity, on every rebuild, which made Anthropic write the whole cached conversation again; the list now updates only when a rebuild changes the rest of the prompt, and `history://` lists the current peers ([#17014](https://github.com/can1357/oh-my-pi/pull/17014) by [@sjawhar](https://github.com/sjawhar))
- SQLite row selectors now avoid shadowed ROWID aliases so reads, updates, and deletes target the intended single row. ([#16998](https://github.com/can1357/oh-my-pi/issues/16998), [#17001](https://github.com/can1357/oh-my-pi/pull/17001) by [@ai-yang](https://github.com/ai-yang))
- Fixed composer predictions offering notes relayed in from other agents or sessions (for example an orchestrator's pasted status note) as the user's next message; predictions now cover only what the person at the keyboard would type ([#17185](https://github.com/can1357/oh-my-pi/pull/17185) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed image descriptions using the first vision model in catalog order (such as `claude-fable-5`) when no vision model is configured; they now use the least expensive priced vision-capable model ([#17148](https://github.com/can1357/oh-my-pi/issues/17148), [#17196](https://github.com/can1357/oh-my-pi/pull/17196) by [@gcp](https://github.com/gcp))
- Fixed `wait` results and background job deliveries naming a finished subagent only by a job id that differs from its agent id (e.g. `Foo-2` for a messaged agent's new turn), where `agent://Foo-2` and `history://Foo-2` are not found; they now name `history://Foo`, plus `agent://Foo` when that turn published its output ([#17112](https://github.com/can1357/oh-my-pi/pull/17112) by [@sjawhar](https://github.com/sjawhar))
- Fixed `RpcClient.promptAndWait()` hanging until its timeout when the agent process exits or the client stops after the prompt was acknowledged; it now rejects right away ([#17135](https://github.com/can1357/oh-my-pi/pull/17135) by [@andrebrait](https://github.com/andrebrait))
- Fixed reading versioned Read the Docs pages serving the development branch's source file instead of the requested version's content when the page's Edit link targets another branch ([#17091](https://github.com/can1357/oh-my-pi/pull/17091) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed RPC startup hanging when an extension opens a dialog during `session_start`: the client can now answer it, and other commands still wait for startup to finish, in order ([#17139](https://github.com/can1357/oh-my-pi/pull/17139) by [@andrebrait](https://github.com/andrebrait))
- Fixed extension tools disappearing once the startup plan mode (`plan.defaultOnStartup`) was paused or its plan approved: tools of extensions that load after startup now stay, while built-ins that plan mode registered, such as its `write` transport, still go ([#17085](https://github.com/can1357/oh-my-pi/pull/17085) by [@appboypov](https://github.com/appboypov))
- Fixed a batch `task` call silently ignoring a `model` (or `sourceSession`) on a non-`seance` item while the `seance` agent is hidden, so the child ran on its own model; the call is now refused with the same error as a single-agent call ([#17107](https://github.com/can1357/oh-my-pi/pull/17107) by [@sjawhar](https://github.com/sjawhar))
- Fixed an edit under an older `[path#TAG]` header, after another edit had changed the file, applying to lines that read never displayed, including a line it had cut at the column cap; such an edit now shows the anchored lines first, as it does under the file's current tag ([#16208](https://github.com/can1357/oh-my-pi/issues/16208), [#17033](https://github.com/can1357/oh-my-pi/pull/17033) by [@sjawhar](https://github.com/sjawhar))
- Fixed `omp gc --compress` (and the `gc.autoCompress` background run) taking minutes on large session histories ([#17195](https://github.com/can1357/oh-my-pi/pull/17195) by [@H4vC](https://github.com/H4vC))
- Fixed `omp gc --compress --apply` spending time on every idle session where the filesystem does not actually compress files (e.g. macOS 27); it now reports `compress skipped: <reason>`, and `gc.autoCompress` no longer slows interactive startup with that check ([#17195](https://github.com/can1357/oh-my-pi/pull/17195) by [@H4vC](https://github.com/H4vC))

## [18.13.1] - 2026-10-27

### Added

- Added `tools.restrictedFolders`: every action on a listed folder (the folder and everything below it) asks for an explicit Approve/Deny in every approval mode, `yolo` included, and no remembered grant, session approval, or ACP "Always allow" covers it; recursive searches rooted above a restricted folder ask too, commands are matched by the directory they run in, and a `deny` policy still denies ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- `/pause` shows draining turns and running jobs across the main agent's subagent tree, without waiting on finished turns, safely parked agents, or suspended advisor reviews ([#17073](https://github.com/can1357/oh-my-pi/pull/17073) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).

### Changed

- Reduced redraws during background subagent progress while keeping elapsed previews and native checklists current ([#17131](https://github.com/can1357/oh-my-pi/pull/17131) by [@iliaal](https://github.com/iliaal), based on [#16647](https://github.com/can1357/oh-my-pi/pull/16647) by [@Komzpa](https://github.com/Komzpa)).
- Restoring a session with many subagents refreshes the running-subagent badge and lists once per burst instead of once per agent ([#16642](https://github.com/can1357/oh-my-pi/pull/16642) by [@Komzpa](https://github.com/Komzpa))
- `ask` answers now name the option a note is on (`m: [X, Y] (note on Y: …)`, `User added note on Y: …`) ([#17126](https://github.com/can1357/oh-my-pi/pull/17126) by [@H4vC](https://github.com/H4vC))
- Anthropic web search and Files API uploads follow `PI_ANTHROPIC_API_VERSION=2026-10-21`; web search omits `temperature` under that version ([#16706](https://github.com/can1357/oh-my-pi/pull/16706) by [@H4vC](https://github.com/H4vC))
- llama.cpp auto-discovery now also finds local servers on llama-server's new default port 9931 when nothing answers on 8080 ([#16675](https://github.com/can1357/oh-my-pi/pull/16675) by [@bartbroere](https://github.com/bartbroere))
- Added experimental `advisor.judgeGate`: the `judge` model role (e.g. TypeSafe Jev) screens each in-progress advisor update, and low-risk updates wait for the next review instead of costing a full advisor turn ([#14279](https://github.com/can1357/oh-my-pi/pull/14279) by [@LaansDole](https://github.com/LaansDole))
- Added `advisor.judgeGateMaxHolds` (default 3) and `advisor.judgeGateMaxHoldMs` (default 120000, `0` disables) so the judge gate force-reviews held in-progress updates mid-session instead of leaving advice until the final review ([#14279](https://github.com/can1357/oh-my-pi/pull/14279) by [@LaansDole](https://github.com/LaansDole))

### Fixed

- Fixed advisors dropping their review and showing a rate-limit error when the provider returns a timed 429 such as Codex's `turn_rate_limit_exceeded`; the advisor now waits out the Retry-After (within `retry.maxDelayMs`) and retries like the main agent ([#17087](https://github.com/can1357/oh-my-pi/pull/17087) by [@H4vC](https://github.com/H4vC))
- Fixed a hashline `PUT` being refused with "would hold one more copy of line N … than the range did" when its body restates the line next to the range, fills the range, and adds a new line equal to that neighbour (a second `@property` or `#[test]`, or a `break;` above a new `case`); it applies again, dropping only the restated line ([#17028](https://github.com/can1357/oh-my-pi/pull/17028))
- Fixed task subagents receiving `AGENTS.md` files, including the user-level `~/.omp/agent/AGENTS.md`, when the session has additional workspace roots (`--add-dir`, `/add-dir`, `workspace.additionalDirectories`)
- Fixed an `ask` note added right after picking an answer landing on the next question's answer, in Tern and the TUI; Note now goes to the answer just picked until the next question gets other input ([#17126](https://github.com/can1357/oh-my-pi/pull/17126) by [@H4vC](https://github.com/H4vC))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@add60d3a7727](https://github.com/can1357/oh-my-pi/blob/add60d3a77271718311dd03e312f8b30dc646b07/packages/coding-agent/CHANGELOG.md).
## [18.13.0] - 2026-10-26

### Breaking Changes

- `snapshotJobs` no longer accepts `includeResults`, and `buildJobResult` accepts only the `"wait"` and `"cancel"` ops; the `"jobs"` op has had no caller since `wait` and `proc://` replaced the `hub` tool ([#16763](https://github.com/can1357/oh-my-pi/pull/16763) by [@will-bogusz](https://github.com/will-bogusz))
- `snapshotJobs` no longer accepts `includeResults`, and `buildJobResult` accepts only the `"wait"` and `"cancel"` ops; the `"jobs"` op has had no caller since `wait` and `proc://` replaced the `hub` tool ([#16763](https://github.com/can1357/oh-my-pi/pull/16763) by [@will-bogusz](https://github.com/will-bogusz))

### Added

- Added `omp -p --wait-async` (setting `async.printWake`): print mode waits for the background jobs it started and wakes the same session with each result before exiting, instead of cancelling them ([#10363](https://github.com/can1357/oh-my-pi/issues/10363), [#16690](https://github.com/can1357/oh-my-pi/pull/16690) by [@trukhinyuri](https://github.com/trukhinyuri))
- File slash commands with `side: true` frontmatter (including Codex and OpenCode command directories) run as `/btw` side questions in the TUI, with or without arguments: they answer off the transcript and never steer a running turn. The panel and `/btw` history title them by the typed command (`/sitrep`); the title is kept in an `entry-<id>.title` sidecar so older builds can still read the history. Other modes expand them as ordinary prompts ([#16815](https://github.com/can1357/oh-my-pi/pull/16815) by [@wolfiesch](https://github.com/wolfiesch))
- Added `compat.requiresThinkingPresence` to `models.yml` overrides, so a gateway model group whose strict member validates thinking replay can pad a turn a lax member answered without reasoning ([#16739](https://github.com/can1357/oh-my-pi/pull/16739) by [@lz37](https://github.com/lz37))
- Anthropic web search and Files API uploads follow `PI_ANTHROPIC_API_VERSION=2026-10-21`; web search omits `temperature` under that version ([#16706](https://github.com/can1357/oh-my-pi/pull/16706) by [@H4vC](https://github.com/H4vC))
- llama.cpp auto-discovery now also finds local servers on llama-server's new default port 9931 when nothing answers on 8080 ([#16675](https://github.com/can1357/oh-my-pi/pull/16675) by [@bartbroere](https://github.com/bartbroere))
- `/local` (or `Alt+G`, remappable as `app.local.open`) opens a picker of the session's `local://` files and edits the chosen one in place in `$VISUAL`/`$EDITOR`; `/local <name>` opens a file directly with name completion ([#16873](https://github.com/can1357/oh-my-pi/pull/16873) by [@Shadorain](https://github.com/Shadorain))
- Added `--no-context-files` to start a session without `AGENTS.md`, `CLAUDE.md` or other context files, including those of `--add-dir` roots and in subagents ([#16768](https://github.com/can1357/oh-my-pi/pull/16768) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Clarified how RPC and RPC-UI clients discover and invoke mounted MCP tools through `xd://` devices rather than relying on `dumpTools` ([#16864](https://github.com/can1357/oh-my-pi/pull/16864) by [@michaeltrefry](https://github.com/michaeltrefry))
- The note `read` adds to a PDF whose pages have no extractable text (a scan) now points at the `:page<N>.png` selector, which returns the page as an image, instead of the browser prelude ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- `read doc.pdf:page<N>.png` renders the page in a square 874x874 tab instead of the default landscape one, so a letter page comes back at 668x865 instead of 441x568 and a landscape page at 864x669 instead of 736x567 ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- Added `--warn-cost` and `--max-cost` (`session.warnCost` / `session.maxCost`): omp warns once at the first spend and stops sending model requests at the second, subagents included; capped print runs exit 3 ([#7802](https://github.com/can1357/oh-my-pi/issues/7802); first written by [@zhang17-24](https://github.com/zhang17-24)) ([#16803](https://github.com/can1357/oh-my-pi/pull/16803) by [@will-bogusz](https://github.com/will-bogusz))
- `/session` (and RPC `get_session_stats`, as `editRejections`) lists your failed edits by why they were refused (unseen lines, stale tag, parse error, …), and each failed edit records that reason as `details.errorKind` in the session file ([#16608](https://github.com/can1357/oh-my-pi/pull/16608) by [@will-bogusz](https://github.com/will-bogusz))
- Added exclusions to `grep`: a `path` entry starting with `!` leaves matching files and folders out of the search (`src;!*.test.ts`, `!vendor;!gen`), where before it was taken as a path and found nothing ([#16920](https://github.com/can1357/oh-my-pi/pull/16920) by [@will-bogusz](https://github.com/will-bogusz))
- `wait` and `read proc://` now show a running subagent's run time, request count, cost, context fill and stage, so a subagent that is looping is visible without opening its transcript ([#16863](https://github.com/can1357/oh-my-pi/pull/16863) by [@KimToehler](https://github.com/KimToehler))
- Google Antigravity web search sends the same transport headers as the official client (`Accept-Encoding: gzip`, no explicit `Accept`) ([#17012](https://github.com/can1357/oh-my-pi/pull/17012) by [@apoc](https://github.com/apoc))
- A subagent's result up to 11,500 characters now reaches its parent whole, instead of as a 5,000-character preview the parent had to re-read through `agent://<id>` or act on without its ending ([#16599](https://github.com/can1357/oh-my-pi/pull/16599) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent's final report or `yield` reaching its parent and `agent://` as its short reply to a peer message or `agent://all` broadcast (the parent's included) that arrived as it finished; such messages now get a turn of their own after the result, and a peer that wrote directly still receives the reply ([#16583](https://github.com/can1357/oh-my-pi/pull/16583) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-set-map` rule stalling tool-call streaming on a long single-line `Set` value (5 s at 20,000 characters) and firing when the literal array only feeds a computed argument such as `new Set(["a", "b"].map(normalize))`; `ts-import-type` no longer fires on `import("x").then` written with a non-breaking space or line separator before the call ([#16556](https://github.com/can1357/oh-my-pi/pull/16556) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent woken after it was parked losing the tools an extension registers at its first prompt (such as HexRays `ida-mcp`'s `ida_*` tools), which also made its first request after waking miss the prompt cache; extensions see the revive as a `before_agent_start` with the new `reason: "revive"` ([#16597](https://github.com/can1357/oh-my-pi/pull/16597) by [@will-bogusz](https://github.com/will-bogusz))
- `read` shows HEIC, HEIF and AVIF photos (such as iPhone pictures) as images instead of refusing them as binary, decoding them with ffmpeg 8.1 or newer; text-only models get their metadata, and without such an ffmpeg the error says how to convert the file ([#16612](https://github.com/can1357/oh-my-pi/pull/16612) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` of web pages with tables, code or pricing lists (API references, specs, pricing pages) returning a shorter trafilatura or Jina rendering that leaves out much of the page, and noting the page "appears to require JavaScript or is mostly navigation" ([#16596](https://github.com/can1357/oh-my-pi/pull/16596) by [@will-bogusz](https://github.com/will-bogusz))
- `omp usage --json` now includes each policy-routed account's priority, reserve and routing state (`eligible`, `inside-reserve`, `exhausted` or `unknown`) as a `policy` object, matching the policy line in the text view ([#16581](https://github.com/can1357/oh-my-pi/pull/16581) by [@will-bogusz](https://github.com/will-bogusz))
- Added prompt-cache warming for Factory Droid's Claude models: replays follow the 5m entry, or the 1h entry once a response reports writing one ([#16296](https://github.com/can1357/oh-my-pi/pull/16296) by [@will-bogusz](https://github.com/will-bogusz))
- `generate_image` can now run Factory Droid's image models (GPT Image 2.5, GPT Image 2.5 Flare, Gemini 3 Pro Image) when one is chosen for the `image` role ([#16316](https://github.com/can1357/oh-my-pi/pull/16316) by [@will-bogusz](https://github.com/will-bogusz))
- On macOS, asking the agent to open a file, folder or URL, or to show a file in Finder, now takes one `computer.apps.open(path, { app?, reveal? })` call instead of a dozen steps driving Finder by hand ([#16403](https://github.com/can1357/oh-my-pi/pull/16403) by [@will-bogusz](https://github.com/will-bogusz))
- Added in-place updates of the browser relay's Chrome extension after an omp upgrade: an older extension loaded from `~/.omp/browser-relay/extension` is rewritten and reloads itself once no omp session is using the relay ([#15105](https://github.com/can1357/oh-my-pi/pull/15105) by [@will-bogusz](https://github.com/will-bogusz))
- Added a note to relay `browser.open` results when the Chrome extension was installed by an older omp, naming `omp browser-relay install` and a reload ([#15105](https://github.com/can1357/oh-my-pi/pull/15105) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed images attached with an `@path` file mention reaching a text-only model as `[image omitted: …]` with `images.describeForTextModels` enabled; they now get the `vision` role description like pasted images ([#16853](https://github.com/can1357/oh-my-pi/issues/16853))
- Fixed `browser.open({ ignore_https_errors: true })` still failing with certificate errors such as `net::ERR_CERT_AUTHORITY_INVALID` on the shared Chromium and on `app.cdp_url` browsers; the override now lasts until the tab is closed ([#16930](https://github.com/can1357/oh-my-pi/issues/16930))
- `ignore_https_errors` through the Chrome relay now fails up front, explaining that Chrome's extension debugger API cannot ignore certificate errors and pointing to `app.relay: false`, instead of failing with `Security.setIgnoreCertificateErrors wasn't found` ([#16930](https://github.com/can1357/oh-my-pi/issues/16930))
- Fixed a parent follow-up consumed while a kept-alive subagent resumes from queued steering or an async completion leaving `agent://` on the previous result instead of delivering the fresh answer ([#16746](https://github.com/can1357/oh-my-pi/issues/16746))
- Fixed a long streamed answer ending the collab room for every guest with "collab send backlog exceeded its limit"; the host now sends guests only the latest state of a streaming message, and guests still speak the full answer when speech is on ([#16956](https://github.com/can1357/oh-my-pi/issues/16956))
- Fixed `read proc://<agent>` and `write proc://<agent>/kill` answering "not found" for a subagent that a message woke while its new turn runs as job `<agent>-2`; they now reach that job, and reading the agent's finished first job names the job it is running as ([#17020](https://github.com/can1357/oh-my-pi/pull/17020) by [@sjawhar](https://github.com/sjawhar))
- Fixed the agent reading a fallback engine's `web_search` results as the preferred provider's: the tool result now notes which provider answered and why the earlier ones failed ([#16948](https://github.com/can1357/oh-my-pi/pull/16948) by [@BAKocska](https://github.com/BAKocska))
- Fixed a turn that ended with background jobs still running looking stuck: the working row now says it is waiting for those jobs and names them instead of repeating the last tool call, and Esc ends the wait, so the jobs keep running and their results land in context for your next prompt instead of starting a new turn ([#17032](https://github.com/can1357/oh-my-pi/pull/17032) by [@sjawhar](https://github.com/sjawhar))
- The `power.sleepPrevention` setting now says it keeps the machine awake only while the agent is running a turn, not for as long as a session is open ([#16762](https://github.com/can1357/oh-my-pi/pull/16762) by [@will-bogusz](https://github.com/will-bogusz))
- The advisor docs now say a quota-paused advisor resumes only when its runtime is reset or rebuilt (compaction, a session switch, `/advisor`, a config reload or a restart), not after a cooldown ([#16766](https://github.com/can1357/oh-my-pi/pull/16766) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read proc://<agent>` and `write proc://<agent>/kill` answering "not found" for a subagent that a message woke while its new turn runs as job `<agent>-2`; they now reach that job, and reading the agent's finished first job names the job it is running as ([#17020](https://github.com/can1357/oh-my-pi/pull/17020) by [@sjawhar](https://github.com/sjawhar))
- Fixed the agent reading a fallback engine's `web_search` results as the preferred provider's: the tool result now notes which provider answered and why the earlier ones failed ([#16948](https://github.com/can1357/oh-my-pi/pull/16948) by [@BAKocska](https://github.com/BAKocska))
- Fixed the `computer` tool's `computer.window({ app })` failing for an app with no open window without saying what to do; the error now names the `computer.apps.open(…)` call that launches it (on macOS it also shows a window of a running app that has none), and `computer.window()` with no argument asks for a window id or filter instead of listing windows that "match undefined" ([#16912](https://github.com/can1357/oh-my-pi/pull/16912) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool prompt leaving `el.selectText` out of the element helpers; it now says a following `el.type` on that element replaces the selection ([#16769](https://github.com/can1357/oh-my-pi/pull/16769) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a turn that ended with background jobs still running looking stuck: the working row now says it is waiting for those jobs and names them instead of repeating the last tool call, and Esc ends the wait, so the jobs keep running and their results land in context for your next prompt instead of starting a new turn ([#17032](https://github.com/can1357/oh-my-pi/pull/17032) by [@sjawhar](https://github.com/sjawhar))

### Fixed

- Honored `display_name`, `context_window`, and `input_modalities` when a model list nests them under `metadata`, so codex-lb-style gateways surface the advertised name, window, and image input instead of the raw id and defaults. ([#17010](https://github.com/can1357/oh-my-pi/pull/17010) by [@adi-IL](https://github.com/adi-IL))
- Recovered spilled tool output in sessions without an artifacts directory: the `artifact://` link the truncation footer advertises now reads the in-memory copy instead of failing with "No session - artifacts unavailable". ([#17009](https://github.com/can1357/oh-my-pi/pull/17009) by [@adi-IL](https://github.com/adi-IL))
- Fixed the compiled `omp` binaries trusting certificates from the compromised eMudhra intermediate CAs (CVE-2026-91403) and carrying the Brotli decoder out-of-bounds write (CVE-2026-111497); release binaries now build on Bun 1.4.4 ([#16822](https://github.com/can1357/oh-my-pi/issues/16822), [#16865](https://github.com/can1357/oh-my-pi/pull/16865) by [@bse-ai](https://github.com/bse-ai))
- Fixed `computer` runs in subagents and `omp -p` stopping at their first `control.acquire`: they now keep working through background window input and report only a step that needs foreground control ([#16909](https://github.com/can1357/oh-my-pi/pull/16909) by [@will-bogusz](https://github.com/will-bogusz))
- With `bash.gitGuard` on, a repository that once finished a conflicted rebase no longer counts as mid-conflict forever, which had let `git checkout`, `switch` and `restore` through; branch switches such as `git checkout -B <branch> <commit>` stay refused during a real merge or rebase too, abbreviated options such as `git reset --ha` are refused like the full ones, and `git stash create` is allowed ([#16919](https://github.com/can1357/oh-my-pi/pull/16919) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser calls right after a click that navigates (headless, connected and relay Chrome) reaching the page being left: reads and screenshots returned the old page or failed with `Execution context was destroyed` or `Cannot find context with specified id`, and a `fill` could land on the old form; they now wait for the new page ([#16907](https://github.com/can1357/oh-my-pi/pull/16907) by [@will-bogusz](https://github.com/will-bogusz))
- LSP diagnostics now reflect external edits to already-open dependencies when checking an importer, including after Write/Edit ([#16836](https://github.com/can1357/oh-my-pi/issues/16836)).
- Fixed URL `read` line selectors using different coordinates from URL `grep` when the response includes transport headers ([#16877](https://github.com/can1357/oh-my-pi/issues/16877)).
- Fixed `write` to a SQLite row ignoring the database's declared foreign keys: orphan inserts and updates now fail, `ON DELETE RESTRICT` blocks the delete, and `ON DELETE CASCADE` removes dependent rows ([#16999](https://github.com/can1357/oh-my-pi/issues/16999))
- Fixed pasting a server URL into the `/mcp add` wizard putting it in the hidden chat draft instead of the URL field ([#16975](https://github.com/can1357/oh-my-pi/issues/16975)).
- `omp --from-claude` keeps the last real model when Claude records a synthetic API error, and does not try to restore a synthetic-only placeholder ([#16785](https://github.com/can1357/oh-my-pi/issues/16785)).
- Fixed skill-list previews of long CJK descriptions collapsing to the few characters before an early ASCII space (e.g. `用户点名…`); they now keep the full preview budget ([#17070](https://github.com/can1357/oh-my-pi/issues/17070))
- Browser clicks on a shadow-root button no longer fail with `blocked: covered by` naming the button's own slotted content; real overlays are still refused ([#16958](https://github.com/can1357/oh-my-pi/issues/16958))
- Fixed reading `.xlsx` files rewriting numeric-looking text cells: long IDs like `12345678901234567890` no longer round (and collide), and text such as `00123` keeps its leading zeros ([#16831](https://github.com/can1357/oh-my-pi/issues/16831))
- Fixed rc-file aliases for core tools (e.g. `alias ls='eza --icons'`) leaking into the bash tool; `ls`, `cat`, `grep` and the other core tools now run the real binaries ([#17067](https://github.com/can1357/oh-my-pi/issues/17067))
- Fixed a collab room staying half alive after its session moved to a new file because it was open in another omp process (or replaced/contested on disk): guests now get room-closed, the registry entry is withdrawn, and `collab.autoStart` shares the moved session ([#16935](https://github.com/can1357/oh-my-pi/issues/16935))
- Fixed skill-description compression ignoring the configured `default` model when `modelRoles.smol` is unset and sending background requests to the built-in smol chain (e.g. `claude-haiku-5-5`) instead of the model `/models` shows for SMOL ([#16970](https://github.com/can1357/oh-my-pi/issues/16970))
- Fixed `models.yml` discovery providers with an `apiKey` (and no `authHeader: true`) showing 0 models in `/models` and ctrl+p right after startup despite a cached catalog; cached models now load immediately ([#16965](https://github.com/can1357/oh-my-pi/issues/16965))
- Anthropic web search no longer sends unsupported `temperature` to Claude Haiku 5.5, avoiding HTTP 400 failures ([#16986](https://github.com/can1357/oh-my-pi/issues/16986))
- Fixed pages in the managed headless browser hitting "Maximum call stack size exceeded" in canvas `fillText` after calling `canvas.getContext("2d")` repeatedly ([#16879](https://github.com/can1357/oh-my-pi/issues/16879))
- Fixed LSP references and rename previews still listing a file that was open and then deleted (via `edit`, or outside OMP before a rename) until the language server restarted ([#16880](https://github.com/can1357/oh-my-pi/issues/16880))
- Fixed `omp plugin upgrade` failing on Windows with `EPERM: operation not permitted, symlink` when the installed plugin was replaced by `omp plugin link`; a failed upgrade now restores the link as a junction ([#16844](https://github.com/can1357/oh-my-pi/issues/16844))
- `omp plugin upgrade a@m b@m c@m` now upgrades every specified plugin instead of silently skipping targets after the first ([#16826](https://github.com/can1357/oh-my-pi/issues/16826))
- Browser `tab.fill()`/`tab.type()` (and `frame.fill()`/`frame.type()`) that time out on long text now stop typing instead of finishing it behind the rejected call, and the timeout reports how many characters were typed instead of claiming the element was hidden or covered ([#16833](https://github.com/can1357/oh-my-pi/issues/16833))
- Concurrent archive member writes now preserve both updates across sessions and directory symlinks; canceled writes waiting for the archive no longer publish later ([#17000](https://github.com/can1357/oh-my-pi/issues/17000)).
- Fixed a `tools.approval.<tool>: prompt` policy on a tool mounted as an `xd://` device asking the same approval question twice for one `write xd://<tool>` call ([#17039](https://github.com/can1357/oh-my-pi/issues/17039))
- ACP cancellation now waits through Python kernel interrupt escalation before closing a session; prompts sent after a closed session return `ResourceNotFound` so clients can offer `session/load` recovery ([#16889](https://github.com/can1357/oh-my-pi/issues/16889)).
- Google Antigravity, Google, and Google Vertex now keep append-only context by default, preserving cached prompts across long-running agent turns ([#16979](https://github.com/can1357/oh-my-pi/issues/16979)).
- Fixed LiteLLM `mode: decisions` model groups being offered as chat models instead of judge models, including for custom `discovery.type: litellm` providers ([#16939](https://github.com/can1357/oh-my-pi/issues/16939))
- ACP: `instructions` returned by MCP servers declared in `session/new` now reach the model under "## MCP Server Instructions", as they do for `.mcp.json` servers ([#16882](https://github.com/can1357/oh-my-pi/issues/16882))
- Fixed the Windows tab title (e.g. in Tern) sticking at `omp` instead of the session title after a JS eval worker or `omp browser-relay` ran in the same console; omp no longer retitles the console from child processes and reclaims the title when another process replaces it ([#16842](https://github.com/can1357/oh-my-pi/issues/16842))
- Fixed Python `eval` reporting the backend unavailable when the first `python` on PATH is broken (e.g. a mise shim with no version set) even though a working `python`/`python3` sits further down PATH; every PATH match is now probed, and the error reports bounded probe failures with home paths shortened ([#16824](https://github.com/can1357/oh-my-pi/issues/16824))
- Fixed a turn whose stream was cut after text had already rendered — a gateway substituting an in-band `error` frame for the missing terminal event — ending instead of continuing from the partial answer ([#16990](https://github.com/can1357/oh-my-pi/pull/16990) by [@Maziar123](https://github.com/Maziar123))
- Model tags in `/skill:` arguments now register `m<N>` agents and appear with the skill prompt instead of reaching the model as literal `^` selectors ([#16818](https://github.com/can1357/oh-my-pi/issues/16818))
- Fixed a user-scope `omp plugin upgrade`, `install --force`, or `uninstall` run outside a project deleting the cached plugin a project-scope install in that project still links to ([#16827](https://github.com/can1357/oh-my-pi/issues/16827))
- Fixed resuming anonymized sessions with text tool results crashing before the next model request ([#16859](https://github.com/can1357/oh-my-pi/issues/16859), [#16896](https://github.com/can1357/oh-my-pi/pull/16896) by [@tneemo](https://github.com/tneemo))
- Fixed the mid-run todo nudge going silent for the rest of a long turn after two nudges: a `todo` call now re-arms the per-turn budget instead of waiting for the next user prompt ([#16962](https://github.com/can1357/oh-my-pi/pull/16962) by [@omertahaoztop](https://github.com/omertahaoztop))
- xAI web and X searches now run Grok's hosted search instead of failing with `returned no sources` or falling back to engines that cannot read X posts ([#16947](https://github.com/can1357/oh-my-pi/pull/16947) by [@BAKocska](https://github.com/BAKocska))
- Fixed `/delete` leaving an empty zero-turn session on disk when you quit before sending a message ([#11303](https://github.com/can1357/oh-my-pi/issues/11303), [#16798](https://github.com/can1357/oh-my-pi/pull/16798) by [@NewtonChutney](https://github.com/NewtonChutney))
- Idle recap no longer runs when the prior message was not generated (a user message, or an assistant turn that produced no output). A generated assistant reply still recaps after the idle delay ([#16978](https://github.com/can1357/oh-my-pi/pull/16978) by [@atacolak](https://github.com/atacolak))
- Fixed an extension loading twice, so every handler ran twice, when the same file was reachable both through a symlink and its target, such as a link in the agent `extensions/` directory plus `--extension` with the real path; discovery now dedupes extension paths by real file ([#16788](https://github.com/can1357/oh-my-pi/pull/16788) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed the `write` refusal in read-only subagents saying filesystem writes are unavailable; it now gives the on-disk path of `local://` files, so the agent can tell its caller where its report is ([#17023](https://github.com/can1357/oh-my-pi/pull/17023) by [@sjawhar](https://github.com/sjawhar))
- Fixed `wait` saying a subagent "finished its turn without replying" (and to ask again) after that subagent's result had already arrived as a background-job result, for a follow-up that woke it or that it got while running ([#16929](https://github.com/can1357/oh-my-pi/pull/16929) by [@sjawhar](https://github.com/sjawhar))
- Fixed a Markdown link to a local path that cannot be encoded pointing at a broken target instead of staying plain text ([#16806](https://github.com/can1357/oh-my-pi/pull/16806) by [@laviRZ](https://github.com/laviRZ))
- Fixed the Agent Hub reordering its rows on every heartbeat while it loaded the session's saved subagents, so no row could be selected until the load ended: a row's place is now fixed when the hub first shows it, agents found on disk take their place in the status/recency ranking, and a scan reads a transcript again only after it changed, so reopening the hub on a session with many saved agents no longer rereads them all ([#10524](https://github.com/can1357/oh-my-pi/issues/10524), [#16952](https://github.com/can1357/oh-my-pi/pull/16952) by [@lemonleks](https://github.com/lemonleks))
- `omp usage` now shows the Codex credit spend cap for credit-billed ChatGPT Business/Enterprise seats (previously `no limits reported`), and rounds fractional credit amounts to two decimals ([#16973](https://github.com/can1357/oh-my-pi/pull/16973) by [@DusKing1](https://github.com/DusKing1))
- Fixed TTSR rule matching slowing down quadratically on long tool calls such as `bash`, `eval` or `task` arguments: their streamed JSON escapes newlines, so every delta rescanned the whole argument (a 64 KB call with 10 rules took 120 ms of matching, now 4.5 ms). A long unterminated line is now rescanned as it grows by a quarter, and the final check still scans all of it ([#14248](https://github.com/can1357/oh-my-pi/issues/14248), [#16974](https://github.com/can1357/oh-my-pi/pull/16974) by [@lavinhoque33](https://github.com/lavinhoque33))
- Fixed the `eval` tool description so JS sessions see which helpers need `await` ([#16808](https://github.com/can1357/oh-my-pi/pull/16808) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the `eval` agent and judge docs so JS sessions see which handle, pool and batch calls need `await`, and Python sessions with JS enabled see `agent()`'s `schema_mode` keyword instead of JS's `schemaMode` ([#16810](https://github.com/can1357/oh-my-pi/pull/16810) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed a classifier refusal on an Anthropic model ending the turn with the rest of an Anthropic `retry.fallbackChains` entry untried once the conversation carried signed thinking; the refusal now moves to the next model in the chain ([#17024](https://github.com/can1357/oh-my-pi/pull/17024) by [@sjawhar](https://github.com/sjawhar))
- Fixed the bash tool blocking commands such as `echo hi; make 2>build.err`, and sending `cat > file <<'EOF'` to `read` ([#17022](https://github.com/can1357/oh-my-pi/pull/17022) by [@sjawhar](https://github.com/sjawhar))
- Empty-stop retry exhaustion now reports provider usage without claiming that output was filtered or dropped, and same-model retries of content-less `MALFORMED_RESPONSE`/`UNEXPECTED_TOOL_CALL` errors inject a corrective tool-call reminder instead of replaying the identical cached prefix ([#17063](https://github.com/can1357/oh-my-pi/pull/17063) by [@martijnberger](https://github.com/martijnberger))
- Fixed automatic compaction committing summaries that increase context and repeatedly retrying the same retained-history cut point; token counts now include trailing tool results and post-compaction rescue ([#16904](https://github.com/can1357/oh-my-pi/pull/16904) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/tan` dropping the images attached to its draft: the background agent now gets them with its request and keeps them, as admitted, when compaction restores the request; they leave the composer once `/tan` starts, so the next message cannot send them again, and come back with the draft when it cannot start ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed `/btw` dropping the images attached to its question: the side request now sends them, and like `/tan` they leave the composer once it starts and come back with the draft when it cannot; BTW history keeps each question's images (`images` on the RPC BTW records), so every follow-up sends them again, and a follow-up in the BTW history also takes pasted images ([#13890](https://github.com/can1357/oh-my-pi/issues/13890), [#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- `/omfg`, `/handoff` and `/cleanse` no longer run without the images attached to their draft: they keep the draft and say they take text only ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed an image pasted while an extension input hook held a submission being dropped from the next message: once the submitted images leave the composer, the images that stay are renumbered from `#1` ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a collab guest losing the draft of a host-only command that takes its draft out of the composer on Enter (`/plan`, `/goal`, `/tan`, `/btw` and others): the draft now comes back with its images ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a hashline `PUT` whose body repeats the line just above or below its range (or both), and is shorter than the range, silently deleting the range's other lines or writing a neighbouring line twice in Python, TypeScript and other parsed files; it is now refused, and the "too short" refusal names the lines the body leaves out ([#17028](https://github.com/can1357/oh-my-pi/pull/17028) by [@sjawhar](https://github.com/sjawhar))
- Fixed `computer` runs in subagents and `omp -p` stopping at their first `control.acquire`: they now keep working through background window input and report only a step that needs foreground control ([#16909](https://github.com/can1357/oh-my-pi/pull/16909) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming anonymized sessions with text tool results crashing before the next model request ([#16859](https://github.com/can1357/oh-my-pi/issues/16859), [#16896](https://github.com/can1357/oh-my-pi/pull/16896) by [@tneemo](https://github.com/tneemo))
- Fixed the mid-run todo nudge going silent for the rest of a long turn after two nudges: a `todo` call now re-arms the per-turn budget instead of waiting for the next user prompt ([#16962](https://github.com/can1357/oh-my-pi/pull/16962) by [@omertahaoztop](https://github.com/omertahaoztop))
- xAI web and X searches now run Grok's hosted search instead of failing with `returned no sources` or falling back to engines that cannot read X posts ([#16947](https://github.com/can1357/oh-my-pi/pull/16947) by [@BAKocska](https://github.com/BAKocska))
- Fixed `/delete` leaving an empty zero-turn session on disk when you quit before sending a message ([#11303](https://github.com/can1357/oh-my-pi/issues/11303), [#16798](https://github.com/can1357/oh-my-pi/pull/16798) by [@NewtonChutney](https://github.com/NewtonChutney))
- Idle recap no longer runs when the prior message was not generated (a user message, or an assistant turn that produced no output). A generated assistant reply still recaps after the idle delay ([#16978](https://github.com/can1357/oh-my-pi/pull/16978) by [@atacolak](https://github.com/atacolak))
- Fixed an extension loading twice, so every handler ran twice, when the same file was reachable both through a symlink and its target, such as a link in the agent `extensions/` directory plus `--extension` with the real path; discovery now dedupes extension paths by real file ([#16788](https://github.com/can1357/oh-my-pi/pull/16788) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed the `write` refusal in read-only subagents saying filesystem writes are unavailable; it now gives the on-disk path of `local://` files, so the agent can tell its caller where its report is ([#17023](https://github.com/can1357/oh-my-pi/pull/17023) by [@sjawhar](https://github.com/sjawhar))
- Fixed `wait` saying a subagent "finished its turn without replying" (and to ask again) after that subagent's result had already arrived as a background-job result, for a follow-up that woke it or that it got while running ([#16929](https://github.com/can1357/oh-my-pi/pull/16929) by [@sjawhar](https://github.com/sjawhar))
- Fixed a Markdown link to a local path that cannot be encoded pointing at a broken target instead of staying plain text ([#16806](https://github.com/can1357/oh-my-pi/pull/16806) by [@laviRZ](https://github.com/laviRZ))
- Fixed the Agent Hub reordering its rows on every heartbeat while it loaded the session's saved subagents, so no row could be selected until the load ended: a row's place is now fixed when the hub first shows it, agents found on disk take their place in the status/recency ranking, and a scan reads a transcript again only after it changed, so reopening the hub on a session with many saved agents no longer rereads them all ([#10524](https://github.com/can1357/oh-my-pi/issues/10524), [#16952](https://github.com/can1357/oh-my-pi/pull/16952) by [@lemonleks](https://github.com/lemonleks))
- `omp usage` now shows the Codex credit spend cap for credit-billed ChatGPT Business/Enterprise seats (previously `no limits reported`), and rounds fractional credit amounts to two decimals ([#16973](https://github.com/can1357/oh-my-pi/pull/16973) by [@DusKing1](https://github.com/DusKing1))
- Fixed browser calls right after a click that navigates (headless, connected and relay Chrome) reaching the page being left: reads and screenshots returned the old page or failed with `Execution context was destroyed` or `Cannot find context with specified id`, and a `fill` could land on the old form; they now wait for the new page ([#16907](https://github.com/can1357/oh-my-pi/pull/16907) by [@will-bogusz](https://github.com/will-bogusz))
- With `bash.gitGuard` on, a repository that once finished a conflicted rebase no longer counts as mid-conflict forever, which had let `git checkout`, `switch` and `restore` through; branch switches such as `git checkout -B <branch> <commit>` stay refused during a real merge or rebase too, abbreviated options such as `git reset --ha` are refused like the full ones, and `git stash create` is allowed ([#16919](https://github.com/can1357/oh-my-pi/pull/16919) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the compiled `omp` binaries trusting certificates from the compromised eMudhra intermediate CAs (CVE-2026-91403) and carrying the Brotli decoder out-of-bounds write (CVE-2026-111497); release binaries now build on Bun 1.4.4 ([#16822](https://github.com/can1357/oh-my-pi/issues/16822), [#16865](https://github.com/can1357/oh-my-pi/pull/16865) by [@bse-ai](https://github.com/bse-ai))
- Fixed TTSR rule matching slowing down quadratically on long tool calls such as `bash`, `eval` or `task` arguments: their streamed JSON escapes newlines, so every delta rescanned the whole argument (a 64 KB call with 10 rules took 120 ms of matching, now 4.5 ms). A long unterminated line is now rescanned as it grows by a quarter, and the final check still scans all of it ([#14248](https://github.com/can1357/oh-my-pi/issues/14248), [#16974](https://github.com/can1357/oh-my-pi/pull/16974) by [@lavinhoque33](https://github.com/lavinhoque33))
- Fixed the `eval` tool description so JS sessions see which helpers need `await` ([#16808](https://github.com/can1357/oh-my-pi/pull/16808) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the `eval` agent and judge docs so JS sessions see which handle, pool and batch calls need `await`, and Python sessions with JS enabled see `agent()`'s `schema_mode` keyword instead of JS's `schemaMode` ([#16810](https://github.com/can1357/oh-my-pi/pull/16810) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed a classifier refusal on an Anthropic model ending the turn with the rest of an Anthropic `retry.fallbackChains` entry untried once the conversation carried signed thinking; the refusal now moves to the next model in the chain ([#17024](https://github.com/can1357/oh-my-pi/pull/17024) by [@sjawhar](https://github.com/sjawhar))
- Fixed the bash tool blocking commands such as `echo hi; make 2>build.err`, and sending `cat > file <<'EOF'` to `read` ([#17022](https://github.com/can1357/oh-my-pi/pull/17022) by [@sjawhar](https://github.com/sjawhar))
- Empty-stop retry exhaustion now reports provider usage without claiming that output was filtered or dropped, and same-model retries of content-less `MALFORMED_RESPONSE`/`UNEXPECTED_TOOL_CALL` errors inject a corrective tool-call reminder instead of replaying the identical cached prefix ([#17063](https://github.com/can1357/oh-my-pi/pull/17063) by [@martijnberger](https://github.com/martijnberger))
- Fixed automatic compaction committing summaries that increase context and repeatedly retrying the same retained-history cut point; token counts now include trailing tool results and post-compaction rescue ([#16904](https://github.com/can1357/oh-my-pi/pull/16904) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/tan` dropping the images attached to its draft: the background agent now gets them with its request and keeps them, as admitted, when compaction restores the request; they leave the composer once `/tan` starts, so the next message cannot send them again, and come back with the draft when it cannot start ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed `/btw` dropping the images attached to its question: the side request now sends them, and like `/tan` they leave the composer once it starts and come back with the draft when it cannot; BTW history keeps each question's images (`images` on the RPC BTW records), so every follow-up sends them again, and a follow-up in the BTW history also takes pasted images ([#13890](https://github.com/can1357/oh-my-pi/issues/13890), [#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- `/omfg`, `/handoff` and `/cleanse` no longer run without the images attached to their draft: they keep the draft and say they take text only ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed an image pasted while an extension input hook held a submission being dropped from the next message: once the submitted images leave the composer, the images that stay are renumbered from `#1` ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a collab guest losing the draft of a host-only command that takes its draft out of the composer on Enter (`/plan`, `/goal`, `/tan`, `/btw` and others): the draft now comes back with its images ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a hashline `PUT` whose body repeats the line just above or below its range (or both), and is shorter than the range, silently deleting the range's other lines or writing a neighbouring line twice in Python, TypeScript and other parsed files; it is now refused, and the "too short" refusal names the lines the body leaves out ([#17028](https://github.com/can1357/oh-my-pi/pull/17028) by [@sjawhar](https://github.com/sjawhar))
- Fixed `omp gc --compress` exiting with "the event loop drained while it was still pending" on Bun 1.3.14 when a session artifact is pretty-printed JSON larger than 1 MiB, and session header probes (gc, session move and transfer) reading whole artifacts on Windows ([#15745](https://github.com/can1357/oh-my-pi/issues/15745), [#16754](https://github.com/can1357/oh-my-pi/pull/16754) by [@wolfiesch](https://github.com/wolfiesch))
- `/resume` into another session now cancels the previous session's background jobs, as `/new` does, instead of delivering their results into the resumed session and starting a turn there ([#16760](https://github.com/can1357/oh-my-pi/pull/16760) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the models config migration writing `models.yml` readable by other users on the machine, and dropping every custom provider when the write was interrupted; the migrated file is now published atomically with owner-only permissions ([#16654](https://github.com/can1357/oh-my-pi/pull/16654) by [@adi-IL](https://github.com/adi-IL))
- Fixed `/memory clear` in one project deleting the memory state of every other project that shares the same agent directory ([#16657](https://github.com/can1357/oh-my-pi/pull/16657) by [@adi-IL](https://github.com/adi-IL))
- Fixed the classic `/usage` report averaging distinct quota buckets that share a label and window (Google Antigravity's Gemini and Gemini 4 Argon weeklies) into one "50% free" row that hid the drained bucket; groups now split by quota identity while shared buckets still merge ([#16790](https://github.com/can1357/oh-my-pi/issues/16790))
- Fixed `read` of a web page failing with HTTP 403 or 429 when the site serves the page to another user agent, as SEC EDGAR filings, Ars Technica, AP News and Yahoo Finance do: a refused request now retries with the next user agent whatever its error page says ([#16593](https://github.com/can1357/oh-my-pi/pull/16593) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `grep` trimming a file to its first 20 matches in a multi-file search (200 in a single file) without telling the agent; the result now names the trimmed files and how to see the rest, and no longer reports the file total as `N+` when every file was searched ([#16594](https://github.com/can1357/oh-my-pi/pull/16594) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed isolated task capture failing with `patch does not apply: <path> does not exist` when the worker's commits leave untracked baseline files of the parent checkout untouched: the baseline work-in-progress is replayed before the worker's delta and rewound afterwards ([#16648](https://github.com/can1357/oh-my-pi/pull/16648) by [@Komzpa](https://github.com/Komzpa))
- Fixed a project-wide LSP rename corrupting files that were edited outside OMP while open: the rename now syncs every open document (not just the requested file) before the workspace edit is computed, so the server's ranges match the current disk text instead of writing the identifier into blank lines ([#15772](https://github.com/can1357/oh-my-pi/issues/15772), [#16649](https://github.com/can1357/oh-my-pi/pull/16649) by [@holny](https://github.com/holny))
- Fixed local memory stage-1 extraction sending prior assistant reasoning to Claude, causing `reasoning_extraction` refusals and lost memories ([#16679](https://github.com/can1357/oh-my-pi/issues/16679)).
- Fixed each `rewind` report being sent to the model twice (as a `Branch-return summary` and as the `Checkpoint called and rewound` report); it now appears once per checkpoint/rewind cycle, while the transcript still shows the branch summary ([#16702](https://github.com/can1357/oh-my-pi/issues/16702))
- Browser relay opens fail immediately with Chrome's reason (e.g. `Host access is restricted by policy.` on Chromium 155+ with an extension debugger policy) instead of timing out, and close the tab Chrome refused ([#16748](https://github.com/can1357/oh-my-pi/issues/16748))
- Collab guests can answer a pending question after the host reconnects to the relay without duplicated answer controls ([#16682](https://github.com/can1357/oh-my-pi/pull/16682) by [@DAnaeto](https://github.com/DAnaeto))
- Fixed `dd … of=/dev/null` (and other write-only sinks such as `/dev/stdout` and `/dev/fd/1`) triggering the unoverridable critical-command approval prompt; `dd` to real devices like `/dev/sda` still prompts ([#16714](https://github.com/can1357/oh-my-pi/issues/16714))
- Fixed Word and EPUB `read`s, site-specific web scrapers (Stack Overflow, MDN, GitLab, …) and the browser's readable page extraction writing identifiers as `snake\_case` or `DOCX\_NEEDLE\_1` (filtered plain text dropped the underscores): underscores inside words now stay literal ([#16607](https://github.com/can1357/oh-my-pi/pull/16607) by [@will-bogusz](https://github.com/will-bogusz))
- Tagging a model with `^` in a message sent while the agent is working no longer splits it in two: the model learns the new `m<N>` agent and reads your message in the same turn, instead of replying to the announcement alone first ([#16614](https://github.com/can1357/oh-my-pi/pull/16614) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed subagent model resolution skipping an authenticated later entry of the configured model list: when the first resolved model has no credentials, the remaining entries are tried in order before the parent session's model. ([#16640](https://github.com/can1357/oh-my-pi/pull/16640) by [@Komzpa](https://github.com/Komzpa))
- Fixed background job widgets rejecting percentage progress with `meter.total: 100 appears nowhere in the job or its output`; a meter may now use a total of 100 when every value feeding it was printed as a percentage ([#16885](https://github.com/can1357/oh-my-pi/pull/16885) by [@alphastorm](https://github.com/alphastorm))
- Fixed `openai-models-list` discovery leaving models that advertise their own reasoning levels (`supported_reasoning_levels` and `default_reasoning_level`, top-level or under `metadata` as codex-lb sends them) non-reasoning when the id is absent from the bundled catalog, so requests never carried `reasoning_effort` ([#16650](https://github.com/can1357/oh-my-pi/pull/16650) by [@Komzpa](https://github.com/Komzpa))
- Fixed marketplace auto-update leaving cloned checkouts behind after startup errors; abandoned clones are removed on a later refresh ([#16693](https://github.com/can1357/oh-my-pi/issues/16693))
- Fixed an extension's idle `pi.sendMessage({ display: true }, { deliverAs: "nextTurn", triggerTurn: false })` clearing and replaying the whole transcript, which froze input for longer as the session grew; the message is now appended to the existing transcript ([#16744](https://github.com/can1357/oh-my-pi/pull/16744) by [@OriginalByteMe](https://github.com/OriginalByteMe))
- Fixed `app.target` rejecting CDP page ids, including fresh `about:blank` pages, and added ids to unmatched-target listings ([#16619](https://github.com/can1357/oh-my-pi/issues/16619))
- Fixed reading `proc://<id>/kill` or `proc://<id>/mode` answering only "writable only", so agents often moved on with the job still running; the error now names the `write` call that cancels the job or sets the mode, with the real id ([#16580](https://github.com/can1357/oh-my-pi/pull/16580) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `history://<id>` failing with "has no transcript: session is gone" for a worker that is still running but has not created its session or transcript file yet; it now answers "No transcript has been written yet". ([#16645](https://github.com/can1357/oh-my-pi/pull/16645) by [@Komzpa](https://github.com/Komzpa))
- Fixed the `eval` tool telling sessions with only the Python runtime to call `tool.<name>(args)` without `await`, which returns a coroutine and never runs the tool ([#16578](https://github.com/can1357/oh-my-pi/pull/16578) by [@will-bogusz](https://github.com/will-bogusz))
- Task subagents on models that opt into shared prompt caching now share one cache key with their same-type siblings, even when the parent runs another model or the child switches models later; `/compact` and auto-compaction use that key against the model the compaction request actually sends, and keep the session's own id when no key applies ([#16988](https://github.com/can1357/oh-my-pi/pull/16988) by [@rafalopilowski1](https://github.com/rafalopilowski1))
- Fixed `omp auth-broker serve` token refreshes that hang continuing past the refresh deadline and keeping other refreshes of that credential waiting: the deadline now cancels the token request ([#16291](https://github.com/can1357/oh-my-pi/pull/16291) by [@will-bogusz](https://github.com/will-bogusz))
- The advisor docs now say a quota-paused advisor resumes only when its runtime is reset or rebuilt (compaction, a session switch, `/advisor`, a config reload or a restart), not after a cooldown ([#16766](https://github.com/can1357/oh-my-pi/pull/16766) by [@will-bogusz](https://github.com/will-bogusz))
- The `power.sleepPrevention` setting now says it keeps the machine awake only while the agent is running a turn, not for as long as a session is open ([#16762](https://github.com/can1357/oh-my-pi/pull/16762) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool's `computer.window({ app })` failing for an app with no open window without saying what to do; the error now names the `computer.apps.open(…)` call that launches it (on macOS it also shows a window of a running app that has none), and `computer.window()` with no argument asks for a window id or filter instead of listing windows that "match undefined" ([#16912](https://github.com/can1357/oh-my-pi/pull/16912) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read doc.pdf:page<N>.png` returning the PDF viewer's empty grey frame instead of the page on about half of reads ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool prompt leaving `el.selectText` out of the element helpers; it now says a following `el.type` on that element replaces the selection ([#16769](https://github.com/can1357/oh-my-pi/pull/16769) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed language servers keeping every file omp ever opened loaded for the whole session; files unused for 5 minutes are now closed when omp opens another, so the server can free that memory ([#15418](https://github.com/can1357/oh-my-pi/pull/15418) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `write` turning a CRLF file into LF and dropping its UTF-8 BOM when it replaces the file; it now keeps both, as `edit` does ([#16575](https://github.com/can1357/oh-my-pi/pull/16575) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Advisor nits and concerns raised mid-run now reach the agent at its next step instead of after its final answer (`advisor.wipDelivery: defer` restores the old behaviour)

## [18.12.6] - 2026-10-21

### Added

- Added the `_session/steering` ACP extension (advertised as `_meta.steering.supported`), so clients such as agent-shell can steer a running turn; a steer sent while a permission dialog is open cancels that dialog, and `_meta.steering.queue: "followUp"` queues a follow-up instead ([#15885](https://github.com/can1357/oh-my-pi/pull/15885) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth <name>` now works over ACP, RPC, and print mode (`omp -p '/mcp reauth <name>'`): it opens the browser, prints the authorization URL, reconnects the server in the running session, and print mode exits 1 when reauthorization fails ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))

### Changed

- ACP `session/cancel` now also cancels prompts that are queued or still dispatching, and stops autonomous runs, instead of being ignored when no client turn is streaming ([#15885](https://github.com/can1357/oh-my-pi/pull/15885) by [@marcintustin](https://github.com/marcintustin))
- Idle compaction no longer runs on logged-in OpenAI Codex accounts, whose prompt cache never expires; compacting while idle only threw away a warm cache
- ACP sessions no longer fail to start when a client-declared MCP server cannot connect; the failure is reported in the session, and an HTTP/SSE server can be repaired with `/mcp reauth` ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth`, `/mcp test`, and `/mcp unauth` now pick the project entry when a server is defined in both project and user config, and skip project config when `mcp.enableProjectConfig` is off ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth` removes the server's stale `Authorization` header from its config when it writes the new OAuth binding ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `omp -p '/compact'`, `/handoff`, and `/retry` given as CLI arguments now run the command instead of sending the text to the model, and exit 1 when the command fails; slash text arriving on stdin or from `@file` is still sent to the model ([#16387](https://github.com/can1357/oh-my-pi/pull/16387) by [@marcintustin](https://github.com/marcintustin))
- Interactive startup no longer waits for extensions that register only tools, commands, flags, renderers, or event hooks (for example MCP bridge plugins): they load once the composer accepts input, and your first message waits for them instead. An extension is deferred only after one launch has confirmed it registers no providers, shortcuts, composer shapes, or file fallbacks. Launches that resume a session, pass `--tools`, or pass flags omp does not recognize still load every extension first ([#16684](https://github.com/can1357/oh-my-pi/pull/16684) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed subagents whose role has an explicitly empty fallback chain falling back through the `default` chain when the default role uses the same model, including after a retry fallback, prewalk or context promotion briefly switched models or the subagent was revived ([#16548](https://github.com/can1357/oh-my-pi/pull/16548) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/usage` and `omp usage --json` listing identity-less OAuth accounts such as Devin as missing usage beside their working reports ([#16549](https://github.com/can1357/oh-my-pi/pull/16549) by [@eggpeat](https://github.com/eggpeat))
- Fixed releasing or reaping a browser tab returning while Chromium still listed the page; the close now waits until Chromium reports the tab destroyed ([#16680](https://github.com/can1357/oh-my-pi/pull/16680) by [@H4vC](https://github.com/H4vC))
- Fixed the advisor prompt forbidding all repeated advice, including real escalations: advisors may now re-raise a prior nit or concern as a blocker once new evidence makes it one ([#13887](https://github.com/can1357/oh-my-pi/issues/13887), [#16484](https://github.com/can1357/oh-my-pi/pull/16484) by [@pjh890321](https://github.com/pjh890321))
- Fixed Esc no longer interrupting in the TUI after a second MCP OAuth login replaced an unfinished first one ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))

## [18.12.5] - 2026-10-21

### Added

- `providers.cacheRetention: long` now keeps OpenAI GPT-5.6+ prompt caches for 12 hours (Responses API; cache writes cost 2.5× input instead of 1.25×)

### Fixed

- Fixed subagents spawning at a caller-supplied `effort` (e.g. `hi` → `max`) while `task.enableEffort` is off; the field is now ignored and the agent's configured thinking level (including `:auto`) applies ([#16402](https://github.com/can1357/oh-my-pi/issues/16402))
- Fixed `omp update --check` failing against JFrog Artifactory registries that add empty `dist-tags` to a tagged manifest; the update check now uses the registry's curated latest version ([#16375](https://github.com/can1357/oh-my-pi/issues/16375))
- Fixed `<path>:conflicts` on a file past the 10 MiB scan cap reporting no conflicts with no hint: it now names the line the scan stopped at and the ranged `read` that registers the blocks after it ([#16269](https://github.com/can1357/oh-my-pi/pull/16269))
- Fixed the `ts-set-map` rule stalling tool-call streaming for seconds on a long single-line `Map` literal, and missing `Map` entries written `["key", value] as const` ([#16242](https://github.com/can1357/oh-my-pi/pull/16242))
- Fixed the `ts-import-type` rule missing inline type imports whose member name is non-ASCII, such as `import("./units").温度` ([#16242](https://github.com/can1357/oh-my-pi/pull/16242))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@98457bf8eab0](https://github.com/can1357/oh-my-pi/blob/98457bf8eab0e58e6e523e7ffea11f0635b8ed78/packages/coding-agent/CHANGELOG.md).
## [18.12.4] - 2026-10-20

### Added

- `bash` tool commands now see `PI_SESSION_ID` and `PI_SESSION_FILE`, so a script can find the running session's ID and transcript path ([#16442](https://github.com/can1357/oh-my-pi/pull/16442) by [@johnrichardrinehart](https://github.com/johnrichardrinehart) and [@will-bogusz](https://github.com/will-bogusz))
- Added GitLab merge request support to `/review` and `/annotate code-review`: pass an MR URL, pick one mentioned in the conversation, or choose "Review a specific PR/MR" in a GitLab checkout to list open MRs (requires `glab`); large MRs link per-file diffs through the new `mr://<host>/<group>/<project>/<iid>/diff` URLs ([#16361](https://github.com/can1357/oh-my-pi/pull/16361) by [@Shadorain](https://github.com/Shadorain))
- Added MCP tool progress: `tools/call` requests ask the server for `notifications/progress` when the progress can be shown, and updates appear in the running tool card and as an in-place `mcp_progress` status line in Eval cells, including after auto-backgrounding; request deadlines and Eval timeouts are unchanged ([#16431](https://github.com/can1357/oh-my-pi/pull/16431) by [@alphastorm](https://github.com/alphastorm))
- Added image attachments to single and batch eval `judge()`/`judge_batch()` calls (local paths or embedded images); image judgments skip candidates without image support and fail explicitly instead of dropping images ([#15471](https://github.com/can1357/oh-my-pi/pull/15471) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Added a job tree to `/jobs`, `/jobs full` and the jobs pill's sheet, in the terminal UI and over ACP: subagents' background jobs now appear nested under the task that runs them, with the busiest branches listed first; only your own jobs offer Cancel ([#15854](https://github.com/can1357/oh-my-pi/pull/15854) by [@H4vC](https://github.com/H4vC))
- Added `ctx.ui.getEditorComponent()` so extensions can wrap the active custom editor factory instead of replacing it ([#8655](https://github.com/can1357/oh-my-pi/pull/8655) by [@jovi-tsx](https://github.com/jovi-tsx))
- `omp auth-gateway serve` and `check` can be limited to the providers and API keys the account-pool file allows, using `"*": false` and `"apiKeys": false` ([#14235](https://github.com/can1357/oh-my-pi/pull/14235) by [@will-bogusz](https://github.com/will-bogusz))
- `omp usage` shows an account's `reclaimAbovePct` next to its priority and reserve ([#14237](https://github.com/can1357/oh-my-pi/pull/14237) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- An agent that messages another agent can now `wait` for the reply instead of erroring; the wait ends early, without an error, once the agent asked finishes its turn without replying or is itself waiting on the caller's result ([#16445](https://github.com/can1357/oh-my-pi/pull/16445) by [@will-bogusz](https://github.com/will-bogusz))
- Built-in style rule reminders no longer tell the model a user-defined rule matched and it MUST comply; they ask it to check its code against the rule and its exceptions, so models rewrite code a built-in rule allows less often ([#16420](https://github.com/can1357/oh-my-pi/pull/16420) by [@will-bogusz](https://github.com/will-bogusz))
- `read` of a SQLite `?q=SELECT …` query now accepts `&limit=` and `&offset=` and pages the query's rows, as table reads and JSON `?q=` reads already do, instead of rejecting the read ([#16444](https://github.com/can1357/oh-my-pi/pull/16444) by [@will-bogusz](https://github.com/will-bogusz))
- Agents using the `browser` tool are steered to wait for the text, URL or element they need after a click or navigation instead of sleeping a fixed time, which can finish steps sooner on pages that load content after a variable delay ([#16404](https://github.com/can1357/oh-my-pi/pull/16404) by [@will-bogusz](https://github.com/will-bogusz))
- The pinned Subagents list shows how many agents are running and the agent hub key, and previews an agent's assignment at full width instead of the first 40 characters of its prompt template ([#16486](https://github.com/can1357/oh-my-pi/pull/16486) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed auto-QA reports whose tool is a URI (`xd://tui: …`) being filed under the wrong tool name; a one-line report without `: ` after its tool name is now refused with the format hint ([#16278](https://github.com/can1357/oh-my-pi/pull/16278) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents guessing `conflict://<N>` ids for merge conflicts a ranged `read` didn't show: the warning and the not-found error now point to `<path>:conflicts` to register them ([#16269](https://github.com/can1357/oh-my-pi/pull/16269) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents opening your own Chrome through the relay (with `browser.relay` on) when they asked the `browser` tool for Chromium with `app.tern: false`; the tool now points them to `app.relay: false` ([#16294](https://github.com/can1357/oh-my-pi/pull/16294) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `%pip install` in Python eval failing with "No module named pip" when the kernel's interpreter is a venv without pip, such as one made by `uv venv`: it now installs pip into that venv first, with `ensurepip` or, where that is unavailable, `uv` ([#16300](https://github.com/can1357/oh-my-pi/pull/16300) by [@will-bogusz](https://github.com/will-bogusz))
- Reduced HTTP 413 failures on Factory Droid once a session's screenshots and pasted images pass Factory's 4.5 MB request limit: older inline images are now dropped to keep them under 3.5 MB, while the newest message's and newest tool result's images stay when they alone fit the limit; a custom gateway `baseUrl` is left alone ([#16288](https://github.com/can1357/oh-my-pi/pull/16288) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed hashline edits under an older tag overwriting the wrong line when their line numbers came from `grep -n`, `sed -n` or a `:raw` read: a shifted edit whose body matches the current line at those numbers, or that breaks the file's syntax, is now rejected with the current tag and lines ([#16383](https://github.com/can1357/oh-my-pi/pull/16383) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `PI_SESSION_FILE` in `eval` cells being a relative path when omp was started with a relative `--session-dir` (or `PI_CODING_AGENT_SESSION_DIR`), so it no longer worked once code changed directory ([#16442](https://github.com/can1357/oh-my-pi/pull/16442) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed waking a parked subagent re-sending its whole conversation without the prompt cache whenever other agents had started, finished or parked meanwhile ([#15523](https://github.com/can1357/oh-my-pi/issues/15523)) ([#16369](https://github.com/can1357/oh-my-pi/pull/16369) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `edit` accepting changes to lines nothing showed after a stale or unknown tag: a resend under the current tag from the rejection now passes the seen-line check only on the rows that rejection printed (or a retained `read` showed), so a line seen only through `bash` is no longer overwritten blind ([#16422](https://github.com/can1357/oh-my-pi/pull/16422) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed plugin settings marked `secret` being readable by other local users in `omp-plugins.lock.json`; the lockfile is now written owner-only (0600) ([#12999](https://github.com/can1357/oh-my-pi/issues/12999), [#16368](https://github.com/can1357/oh-my-pi/pull/16368) by [@jonasboos](https://github.com/jonasboos))
- Fixed agents misreading `computer.windows()` results on their first call ([#16299](https://github.com/can1357/oh-my-pi/pull/16299) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed GitLab merge request reads rendering `[object Promise]` instead of the description ([#16477](https://github.com/can1357/oh-my-pi/pull/16477) by [@adi-IL](https://github.com/adi-IL))
- Fixed `/restart` losing the active named profile and failing to resume its session ([#15742](https://github.com/can1357/oh-my-pi/pull/15742) by [@sapran](https://github.com/sapran))
- Fixed aborted and timed-out stdio MCP requests continuing to run on the server: OMP now sends `notifications/cancelled` with the original request id, once and never for `initialize`, after settling the call and without waiting on the pipe ([#16430](https://github.com/can1357/oh-my-pi/pull/16430) by [@alphastorm](https://github.com/alphastorm))
- Fixed the agent restarting on its own after you stopped it with Esc whenever a background subagent or job finished; the result is recorded in the transcript and the agent waits for your next message
- Fixed Mnemopi memory completions ignoring the memory role's thinking suffix, including one inherited from `tiny` or `smol` when `modelRoles.memory` is unset; each `retry.fallbackChains.memory` entry sends its own level, and `:off` disables reasoning ([#16378](https://github.com/can1357/oh-my-pi/pull/16378) by [@alphastorm](https://github.com/alphastorm))
- Fixed MCP tools running a call twice when the server connection dropped mid-request: a stdio request already written to the server, or an HTTP or legacy SSE request whose connection reset or closed after it was sent, now fails as non-retryable with a diagnostic saying it may have run, instead of being replayed after a reconnect; requests that never left OMP, including refused connections, still reconnect and retry once ([#16429](https://github.com/can1357/oh-my-pi/pull/16429) by [@alphastorm](https://github.com/alphastorm))
- Fixed `/move` path completion jumping into a subfolder on Tab: `..`, `.`, and `~` now complete to `../`, `./`, and `~/` before listing their children, a trailing `\` lists a folder on Windows, absolute Windows paths (`C:/…`) are no longer rewritten as relative paths, and the project directory is offered as `./` instead of `/`
- Fixed `edit` blaming boundary indentation when a one-row replacement only fails because its body ends with a trailing comma (e.g. the last element of a JSON array); the error now names the comma ([#16423](https://github.com/can1357/oh-my-pi/pull/16423) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a timed-out browser selector action dropping its match count without a word when omp could not count the matches; the error now says why ([#16389](https://github.com/can1357/oh-my-pi/pull/16389) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every session in a project without `.vscode/mcp.json` logging a "[VS Code] Failed to read …/.vscode/mcp.json" warning; a missing file is now skipped silently, while an unreadable or unparsable one still warns ([#16434](https://github.com/can1357/oh-my-pi/pull/16434) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents opening pages in your own signed-in Chrome when `browser.relay` is on and you asked for a throwaway browser ([#16390](https://github.com/can1357/oh-my-pi/pull/16390) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-no-tiny-functions` and `ts-promise-with-resolvers` rules reminding you about code they allow: exported functions, public class and object members, type guards, `if`/`try`/`catch` blocks, and never-settling `new Promise(() => {})` ([#16419](https://github.com/can1357/oh-my-pi/pull/16419) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` losing the last lines of a comma list that pairs ranges with a tail (`file:1-30,-30`, `file:1-30,:-30`), and erroring on the same list for `artifact://` and other internal URLs; both parts are now read ([#16435](https://github.com/can1357/oh-my-pi/pull/16435) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `edit` rejecting a placeholder tag (`#AUTO`, `#????`), a missing tag, or a header with no ops without naming the file's current tag; these now get the same reply as an unknown tag, so the retry can use that tag instead of a `read` ([#16425](https://github.com/can1357/oh-my-pi/pull/16425) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` line ranges and tails (`:9-11`, `:-50`) of macOS `.sample.txt` reports and `.cpuprofile` files returning lines of the generated profile summary instead of the file, so edits from them were rejected as stale; the summary now appears only on a whole-file read, without line numbers ([#16397](https://github.com/can1357/oh-my-pi/pull/16397) by [@will-bogusz](https://github.com/will-bogusz))
- Models whose provider strips images from requests, such as DeepSeek V4 Flash on Venice or NanoGPT, now get text compaction and text-only image handling like text-only models; snapcompact archived onto frames that reached them as `[image omitted]` placeholders, and history images were still processed and uploaded before being dropped ([#16436](https://github.com/can1357/oh-my-pi/pull/16436) by [@will-bogusz](https://github.com/will-bogusz))
- Line range reads of `ssh://`, URLs and other in-memory resources no longer return only the line above the range when that line fills the 50KB budget; the page now starts at the requested line, and byte-limit notices state the 50KB limit instead of the bytes shown ([#16391](https://github.com/can1357/oh-my-pi/pull/16391) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Auto-QA grievances sharing your home directory and login name with the qa.omp.sh collector; paths under your home are sent as `~/…`, and the login name inside labels and paths as `<user>`, including reports recorded before this fix ([#16409](https://github.com/can1357/oh-my-pi/pull/16409) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool's `control.acquire` prompt, left unanswered, failing the whole call with "Computer code execution timed out"; the prompt now expires shortly before the timeout and the call returns `reason: "unanswered"` ([#16388](https://github.com/can1357/oh-my-pi/pull/16388) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed reads whose optional leading context line exceeded the byte budget returning only the oversized-line notice or a preview of that context line and hiding the requested lines; the read now retries from the requested start without leading context ([#16485](https://github.com/can1357/oh-my-pi/pull/16485) by [@adi-IL](https://github.com/adi-IL)).
- Fixed `read path:N:raw` (and `:raw:N`, URLs included) returning a page from line `N` instead of the one line `N`; `grep` on internal and web URLs now filters `:N:raw` to that line too, and `:N-:raw` still runs on from `N` ([#16438](https://github.com/can1357/oh-my-pi/pull/16438) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Anthropic web search answers breaking into separate paragraphs at every citation, with sentences split mid-way and lines starting with `.` ([#16396](https://github.com/can1357/oh-my-pi/pull/16396) by [@a-glapinski](https://github.com/a-glapinski))
- Fixed custom tools that import an `@oh-my-pi/*` package (such as `@oh-my-pi/pi-natives` or `@oh-my-pi/pi-utils`) failing to load with "Cannot find package" in the installed `omp` binary; they now get the host's copy, as extensions already did ([#16421](https://github.com/can1357/oh-my-pi/pull/16421) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming a session selecting an abandoned branch after a late off-branch entry such as a background bash result; off-branch entries now record the active leaf they interrupted and replay restores it ([#16483](https://github.com/can1357/oh-my-pi/pull/16483) by [@adi-IL](https://github.com/adi-IL)).
- Fixed hashline `REM` deleting and `MV` moving a file under an invented or stale tag; a bare file op now needs the file's current tag, like a line edit ([#16381](https://github.com/can1357/oh-my-pi/pull/16381) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `write` deleting the leading numbers of every line in content such as hex dumps, disassembly and timestamped logs; it now removes copied `read` line numbers only when they count up by one, as `read` and `grep` print them ([#16441](https://github.com/can1357/oh-my-pi/pull/16441) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `auto` thinking chosen for the DEFAULT role in the `/model` hub reverting to the model's default effort (e.g. `max` on Z.AI `glm-5.3`) on the next launch ([#16370](https://github.com/can1357/oh-my-pi/issues/16370), [#16398](https://github.com/can1357/oh-my-pi/pull/16398) by [@alvadorn](https://github.com/alvadorn))
- Fixed Google Antigravity web search failing with false 429 quota-exhausted errors ([#11849](https://github.com/can1357/oh-my-pi/pull/11849) by [@jotafurtado](https://github.com/jotafurtado))
- Fixed omp exiting to the shell when the model picker (Alt+P) or model hub opened after compatibility extensions loaded ([#12293](https://github.com/can1357/oh-my-pi/issues/12293), [#12653](https://github.com/can1357/oh-my-pi/pull/12653) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed todo lists set over RPC `set_todos` disappearing when the session is reloaded, resumed, or compacted; `RpcClient.setTodos()` sends the command ([#12590](https://github.com/can1357/oh-my-pi/pull/12590) by [@anthonyrisinger](https://github.com/anthonyrisinger))
- Fixed batch `task` calls silently running the default agent when a specialist such as `reviewer`, `scout`, or a custom agent was set at the top level instead of in `tasks[].agent`; the call is now rejected with that guidance ([#12610](https://github.com/can1357/oh-my-pi/pull/12610) by [@dbc-hbin](https://github.com/dbc-hbin))
- Fixed sessions started before an omp upgrade losing word completion and restarting the shared word-completion daemon every 30 seconds, which reloaded its model for every session on the new version; they now use the newer daemon ([#15610](https://github.com/can1357/oh-my-pi/issues/15610)) ([#16380](https://github.com/can1357/oh-my-pi/pull/16380) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed supported Bedrock Claude models falling back to soft instead of remote compaction ([#16343](https://github.com/can1357/oh-my-pi/pull/16343) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed browser `tab.run(fn, [url])` and `browser.open("https://…")` failing with a bare "expects an options object"; the errors now say to pass `{ args: [...] }` and `browser.open({ url, name })` ([#16236](https://github.com/can1357/oh-my-pi/pull/16236) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-set-map`, `ts-import-type` and `ts-no-any` rules reminding you about code they allow: an empty or computed `Set`/`Map`, a runtime `await import()`, or the word "any" in a comment ([#16242](https://github.com/can1357/oh-my-pi/pull/16242) by [@will-bogusz](https://github.com/will-bogusz))

## [18.12.3] - 2026-10-19

### Added

- Added the **Ask and remember** approval mode (`tools.approvalMode: always-ask-cached`, `--approval-mode always-ask-cached`): it also asks before file reads, and file prompts can remember the folder or the file, for this session or across sessions, through `approval-cache.db` ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Added `/forget-approvals` to forget every file and folder approval Ask and remember has recorded ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Extension `ui.approve()` hosts can render the new `prompt.grants` choices and answer `{ grant, always }`; hosts that ignore them keep answering `once`/`session`/`deny` ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Extension and custom tools can declare `approvalCacheTargets` to take part in Ask and remember grants ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Added `proc://<id>/streams` for bash jobs: it lists the command's pipes, and `proc://<id>/streams/<n>` shows what has crossed pipe `n` so far, so `cmd | tail -5` can be followed live without rerunning `cmd`
- Background job widgets are designed per job by the new `widget` model role (resolves like `smol` until you assign it): one request writes rules that read the job's output and its pipes (`cmd | tail` included), and every later update is computed locally with no further model calls or messages to the agent; a subagent gets a widget only once it says which output shows its progress, and a job with nothing worth charting gets none; turn them off with `async.widgets: false`
- Running subagents now show their current step, in their own words, on the task card; the periodic completion check also asks the subagent which output shows its progress, so the job widget knows what to chart
- The `wait` card shows the watched jobs as a row of tiles, each with its status, name (a subagent's in full), what it is doing, and its headline figure and live widget when it has one (a throughput chart with its target line, per-model bars, CI job status, trial progress), and a subagent's own completion estimate as a ring that turns from blue to green as it fills (hover the tile for the percentage); the HUD jobs pill shows the freshest job's headline and a mini chart, and hovering it opens a card with the running jobs as tiles; the jobs sheet shows the selected job's widget above its output, and the terminal status line appends the headline to the jobs count

### Changed

- While a subagent is focused, `/model`, `/switch`, `/effort`, `Alt+P`, `Ctrl+P`, and `Shift+Tab` change that subagent's model and thinking level (session-only) instead of telling you to return to the main session; `/model` and `Alt+M` open the session-only picker there, since role assignments configure the main session

### Fixed

- Fixed `omp skill list` omitting skills from a `skills.customDirectories` entry that starts with `~`; such an entry now resolves against your home directory, matching the skill loader ([#16347](https://github.com/can1357/oh-my-pi/pull/16347) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `grep` treating a `;`-separated list of internal URLs (e.g. `artifact://44;artifact://43`) as one URI and refusing to search it; every listed resource is now searched ([#14091](https://github.com/can1357/oh-my-pi/issues/14091))
- Fixed `grep` refusing a web URL that carries a `:raw` (or `:conflicts`) selector before the page was fetched; the selector now reaches the fetch, so `:raw` searches the verbatim response body ([#14092](https://github.com/can1357/oh-my-pi/issues/14092))
- Fixed browser `role/<role>[name="…" exact]` selectors in Chromium and Tern tabs matching nothing for many names copied from `observe()`; a button or link with visible text is no longer matched by its `title` ([#16252](https://github.com/can1357/oh-my-pi/pull/16252) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/tan` clones with Mnemopi auto-recall re-sending the parent's recalled memories as an extra system-prompt block, which duplicated them and missed the parent's prompt cache ([#16337](https://github.com/can1357/oh-my-pi/issues/16337))
- Fixed legacy pi extensions that import `contentText` from pi-ai or `formatSkillsForPrompt` from pi-coding-agent, such as `pi-claude-bridge`, failing to load ([#16313](https://github.com/can1357/oh-my-pi/pull/16313) by [@Jerryx333](https://github.com/Jerryx333))
- Fixed legacy Pi plugins such as `pi-ssh-remote` crashing at session start when reading shell settings through `SettingsManager` ([#16256](https://github.com/can1357/oh-my-pi/issues/16256))
- Fixed newly authenticated models missing from the current session's scoped `/model` picker and model cycle after login, including setup-wizard sign-in, without changing the active model or widening the configured scope ([#16234](https://github.com/can1357/oh-my-pi/pull/16234) by [@lazy1523](https://github.com/lazy1523))
- Fixed the `computer` tool's `control.acquire` returning the same `{ active: false }` when nobody could be asked (a subagent or headless run) as when you declined; it now reports `reason: "no-ui"` or `reason: "denied"` ([#16295](https://github.com/can1357/oh-my-pi/pull/16295) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a browser screenshot waiting past its deadline when Chrome was slow to open a DevTools session; it now stops at the deadline ([#16230](https://github.com/can1357/oh-my-pi/pull/16230) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a parked subagent waking up with the `todo` tool and its instructions when messaged, though subagents are spawned without them ([#16281](https://github.com/can1357/oh-my-pi/pull/16281) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `wait` failing with "Skipped due to a queued background completion" when the job it was waiting for had just finished; it now returns that job's result, and a steer, peer message or aside arriving at the same moment no longer turns a settled job or waiting peer message into that skip ([#16301](https://github.com/can1357/oh-my-pi/pull/16301) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the second of two extension asides (`pi.sendMessage(…, { deliverAs: "aside" })`) sent together to an idle session being lost; it now reaches the agent after the first ([#16292](https://github.com/can1357/oh-my-pi/pull/16292) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every idle agent woken by an `agent://all` broadcast answering the sender automatically, mostly to say the message was not for it; a direct message still gets the woken agent's turn back ([#16312](https://github.com/can1357/oh-my-pi/pull/16312) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent woken by an IRC message sending its waker and parent every line of text it wrote that turn run together (`Checking.Answer.`) instead of just its final answer ([#16302](https://github.com/can1357/oh-my-pi/pull/16302) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a parent follow-up sent while a peer-woken subagent was running leaving the accepted `agent://` result unchanged and skipping the parent's completion ([#16305](https://github.com/can1357/oh-my-pi/issues/16305))
- Fixed `yield` reporting success while silently omitting unsupported root fields; such calls are now rejected with an error naming the fields ([#16317](https://github.com/can1357/oh-my-pi/issues/16317))
- Fixed `brew install` and `brew upgrade` of omp failing with a 403 behind corporate proxies ([#16264](https://github.com/can1357/oh-my-pi/pull/16264) by [@debanjanbasu](https://github.com/debanjanbasu))
- Fixed browser timeouts in the release binary surfacing as raw errors such as `Og: Navigation timeout of 7000 ms exceeded`; a timed-out `tab.goto` or `browser.open` now stops the pending load and keeps the tab, as running from source did ([#16266](https://github.com/can1357/oh-my-pi/pull/16266) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `find`, `glob` and `ast_grep` always refusing `ssh://` paths with "ssh:// access needs exec approval; this command was approved at read": they now ask for `exec` approval like `read` and `grep` do ([#16285](https://github.com/can1357/oh-my-pi/pull/16285) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a `conflict://*` write of per-id lines with literal values (`1: foo`, `2: bar`) writing all of them into every conflict block and reporting success; it now fails without touching the file and points to per-block `conflict://<N>` writes ([#16267](https://github.com/can1357/oh-my-pi/pull/16267) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed hashline block edits (`PUT N*:`, `CUT N*`) applying over block lines a `read` never fully showed, such as a line cut at the column cap, which silently dropped that line's tail; they are now rejected like the equivalent explicit range ([#16209](https://github.com/can1357/oh-my-pi/issues/16209))
- Fixed a resumed session's next snapcompact compaction losing the newest archived history once the archive passed 500k characters, and drawing `[Session persistence truncated large content]` into its frames; the archive's source text is now saved whole ([#16282](https://github.com/can1357/oh-my-pi/pull/16282) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/compact`, `/new` or a session switch during a running tool dropping that tool's result from the session file, so the model and a resumed session saw "No result provided" instead of what the tool returned ([#16241](https://github.com/can1357/oh-my-pi/pull/16241) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` middle-eliding large file pages into an artifact; a page past the output spill threshold now stops at a line boundary with an exact `:N` continuation ([#16277](https://github.com/can1357/oh-my-pi/issues/16277))
- Fixed an edit after a restart replacing a line that `read` or `grep` had shown cut at the column cap and silently dropping the rest of that line; such edits now ask for a full `:raw` read of the line first, while edits to lines within the cap still apply ([#16171](https://github.com/can1357/oh-my-pi/issues/16171))
- Fixed Enter on an unknown slash command such as `/not-a-command` running a command whose description happened to match it (e.g. `/loop`, which then resent every later prompt after each turn); Enter now sends what you typed, including as the deny-and-steer message for a pending tool approval, unless you select a suggestion first ([#16265](https://github.com/can1357/oh-my-pi/issues/16265))
- Fixed `read` of web pages dropping collapsed sections such as accordion and expander panels (e.g. a product page's "Item details" table); content in `<template>`, `<noscript>` and scripts stays out ([#16246](https://github.com/can1357/oh-my-pi/issues/16246))
- Fixed `/mcp reauth` and `/mcp add` opening an unrelated origin-root authorization server's login page when the authorization server an MCP server advertises in its protected-resource metadata has invalid metadata; discovery now uses only the advertised servers and reports the issuer mismatch naming the server ([#16339](https://github.com/can1357/oh-my-pi/issues/16339))
- Fixed auto thinking offering the judge effort levels the current model does not support, which could leave a sparse-ladder model on the wrong level; with at most one usable level under the ceiling it now skips the judge call ([#16327](https://github.com/can1357/oh-my-pi/pull/16327) by [@savanne-kham](https://github.com/savanne-kham))
- Fixed subagents that were cancelled, interrupted, timed out, or killed refusing messages as "hard-aborted and cannot be messaged or revived": a message (or Agent Hub revive/focus) now resumes them from their transcript with full context
- Fixed interrupting a focused subagent to send it a queued message (empty Enter) sometimes ending its run as cancelled before it read the message; the subagent now answers the message and keeps working
- Fixed sessions whose first reply starts with a todo plan getting a title without its icon and code: the plan's title refresh no longer replaces the card title that is still being generated
- Fixed generated titles that come out without an icon and code (a subagent's title, a title-model fallback, a malformed card reply) staying plain: they now get a card like `/rename` titles do
- Fixed running the test suite adding fixture titles (`PLAN`, `renamed session`, …) to your real `~/.omp/agent/history.db`

## [18.12.2] - 2026-10-18

### Added

- Added `computer.backgroundFallback` (`takeover` by default, or `refuse`): when a `computer` window input call has no background route, the tool reruns that one call in takeover, hands focus back to your app and says so in its result; `refuse` fails the call instead and also refuses the agent's own foreground requests (`takeover: true`, `raise()`, an activating `apps.open`, desktop input, and on macOS menus and `AXOpen`) ([#15191](https://github.com/can1357/oh-my-pi/pull/15191) by [@will-bogusz](https://github.com/will-bogusz))
- Added DeepSeek as a web search engine (`web/deepseek`), using DeepSeek's new Search API with your existing `DEEPSEEK_API_KEY` or stored `deepseek` credential
- Added `el.selectText(text, { prefix?, suffix?, select? })` to the macOS `computer` tool: it selects text (or places a caret) in a background app's text field without taking focus, moving the pointer or sending keys, so typing into that field replaces it ([#15175](https://github.com/can1357/oh-my-pi/pull/15175) by [@will-bogusz](https://github.com/will-bogusz))
- Added `{ takeover: true }` to computer-use `win.move`, so a hover that a window refuses in the background can be retried in the foreground ([#15173](https://github.com/can1357/oh-my-pi/pull/15173) by [@will-bogusz](https://github.com/will-bogusz))
- Added a `menu` option to the `computer` tool's `win.click`, `el.click`, `el.press` and `el.perform`, so on macOS the call that opens a menu also chooses its item, e.g. `menu: ["Add to", "Fonts"]` ([#15185](https://github.com/can1357/oh-my-pi/pull/15185) by [@will-bogusz](https://github.com/will-bogusz))
- Added `el.type(text)` and `el.press(chord)` to the `computer` tool, which send text and keys to that element instead of wherever its window's focus is; on macOS and Windows nothing is sent when the element cannot be addressed without taking your focus ([#15563](https://github.com/can1357/oh-my-pi/pull/15563) by [@will-bogusz](https://github.com/will-bogusz))
- Added: pressing Escape during takeover input now stops computer use for the rest of the turn, and that session's later `computer` calls are refused, unsent, until your next message ([#15564](https://github.com/can1357/oh-my-pi/pull/15564) by [@will-bogusz](https://github.com/will-bogusz))
- Added the `computer` tool's `UserIntervened` error on macOS: input into an app you have used since the agent last read its window fails without sending, and the agent is told to read the window again and keep your edits ([#15562](https://github.com/can1357/oh-my-pi/pull/15562) by [@will-bogusz](https://github.com/will-bogusz))
- Added `tui.completeScrollback`: rows a growing HUD or dialog pushes off screen go straight to scrollback instead of missing from it until it shrinks ([#15692](https://github.com/can1357/oh-my-pi/pull/15692) by [@Ilm-Alan](https://github.com/Ilm-Alan))

### Changed

- The `computer` tool and its errors no longer tell the model to retry with `takeover: true`, and its instructions tell it never to call `raise()` or `apps.open(…, { activate: true })` to make input work ([#15191](https://github.com/can1357/oh-my-pi/pull/15191) by [@will-bogusz](https://github.com/will-bogusz))
- Computer-use window input with `takeover` omitted now stays in the background after `computer.control.acquire`, so an acquired grant no longer activates the target app or moves the user's pointer; pass `takeover: true` for foreground input ([#15173](https://github.com/can1357/oh-my-pi/pull/15173) by [@will-bogusz](https://github.com/will-bogusz))
- Pressing Escape in your own app no longer stops the `computer` tool's background window input unless task control is held; Escape in omp still interrupts it, and physical Escape still stops takeover input ([#15176](https://github.com/can1357/oh-my-pi/pull/15176) by [@will-bogusz](https://github.com/will-bogusz))
- Added Box questions to `ChainJudge`: they go only to Jev judges that answer them, and the box edges measure the image you passed even when it was padded to fit Jev's size bounds
- A relay `browser.open` without `app.target` now opens its own background tab instead of adopting the visible one (after reinstalling the relay extension; older ones select it), and `browser.close` closes it; `app.target` still borrows an existing tab ([#16119](https://github.com/can1357/oh-my-pi/pull/16119) by [@nnnnoel](https://github.com/nnnnoel) and [@will-bogusz](https://github.com/will-bogusz))
- Computer-use `win.menu.items` now needs `exec` approval and is rejected in `read_only` runs, since on macOS it makes the window key in its own application before reading its menus ([#15184](https://github.com/can1357/oh-my-pi/pull/15184) by [@will-bogusz](https://github.com/will-bogusz))
- The `computer` tool no longer takes over your screen for macOS drags and holds on sliders, scroll bars, splitters and steppers, modified clicks, right-clicks and scrolls; they run in the background ([#15185](https://github.com/can1357/oh-my-pi/pull/15185) by [@will-bogusz](https://github.com/will-bogusz))
- The default `judge` role now uses TypeSafe Jev 1.14 (`typesafe/jev-1.14.0`, then `openrouter/typesafe/jev-1.14`): `jev-latest` is TypeSafe's stable alias and answered as `jev-1.13.0`
- Idle compaction on a 1-hour prompt cache (Anthropic long retention) now runs just before the cache entry expires, about 54 minutes after the last request, so the summary still reads the cached context; `compaction.idleTimeoutSeconds` still applies with a 5-minute cache or an unknown lifetime ([#16198](https://github.com/can1357/oh-my-pi/pull/16198), [#16204](https://github.com/can1357/oh-my-pi/pull/16204) by [@H4vC](https://github.com/H4vC))
- Tool-call intents now say what the agent wants from the call's output and what it already knows (e.g. "Find where the retry delay is computed and whether it honours Retry-After; the client is in http.py") instead of a short label like "Reading config file"

### Fixed

- Fixed repeated status commands such as `/goal show` showing nothing after the first few times in a native terminal when the text had not changed
- Fixed browser relay tabs that a browser already had open when its extension connected staying invisible to omp until they changed; opening such a tab by `app.target` could fail with "Selected tab did not become available before omp could attach"
- Fixed Ollama Cloud sessions compacting too early on stripped thinking or too late after switching from another model ([#16164](https://github.com/can1357/oh-my-pi/issues/16164))
- Fixed Google sign-in rejecting the `/login perplexity` SSO browser window with "This browser or app may not be secure"; the sign-in browser no longer runs in automation mode ([#16141](https://github.com/can1357/oh-my-pi/issues/16141))
- Fixed `task.softRequestBudget` never stopping Cursor subagents ([#16182](https://github.com/can1357/oh-my-pi/pull/16182) by [@joseotaviorf](https://github.com/joseotaviorf))
- Fixed image judgments (`judge()`/`judge_batch()` with images) leaving TypeSafe Jev for the local `tiny` model whenever an image fell outside Jev's 280–1568 px bounds, which most screenshots do: images are now resized into the bounds, and strips padded, before Jev sees them
- Fixed a Codex turn stopping on "Request failed … unsupported_native_inflight_message" when you sent a message while the response was writing text; the session now keeps the partial reply and continues with your message
- Fixed the `bash` tool dropping variables, functions, and shell options between calls whenever auto-background was on (the default): a call that starts in the foreground now runs in the session's persistent shell, a failing command under `set -e` or an `exit` no longer resets that shell, and a call that overlaps a still-running one says it ran in a temporary shell ([#16153](https://github.com/can1357/oh-my-pi/pull/16153) by [@alphastorm](https://github.com/alphastorm))
- Fixed the macOS `computer` tool's `StaleRef` for an element the app rebuilt in place, such as an Automator rule popup after its neighbour changed, leaving the agent to re-read the window: it now names the one element of the window with the fields the ref was read with, for the agent to check before acting on it ([#15574](https://github.com/can1357/oh-my-pi/pull/15574) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed an eval cell's `timeout` aborting an awaited `tool.task(...)` or `tool.wait(...)` and losing its subagents' results: time spent waiting on them no longer counts against the cell, as with `agent()` handles, while a turn cancel still stops them ([#16154](https://github.com/can1357/oh-my-pi/pull/16154) by [@alphastorm](https://github.com/alphastorm))
- Fixed the Up arrow crashing omp with `text.replace is not a function` when `history.db` was damaged; recall skips unreadable rows, and a damaged store is moved aside to `history.db.corrupt-*` with every readable prompt, session title, and recap copied into its replacement ([#15751](https://github.com/can1357/oh-my-pi/pull/15751) by [@Shadorain](https://github.com/Shadorain))
- Fixed browser `tab.screenshot()` raising Chrome over the app you were typing in and switching its visible tab; background tabs and windows behind other apps are now captured in place, including ones idle long enough that Chrome stopped drawing them, as is a relay or `app.cdp_url` tab the user switched away from ([#15174](https://github.com/can1357/oh-my-pi/pull/15174) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed tabs omp opens through a relay shared by two browsers landing in whichever browser reconnected last; they open in the browser of the tab omp used last, else the one showing the first selected tab ([#16119](https://github.com/can1357/oh-my-pi/pull/16119) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a relay `browser.close` after a browser restart closing a tab the user had opened since, when Chrome reused the old tab's id; a tab omp opens while its browser's relay extension reconnects now waits for it instead of opening in another browser, and one Chrome finishes creating after the extension's connection dropped is closed ([#16119](https://github.com/can1357/oh-my-pi/pull/16119))
- Fixed `computer.run` and browser `tab.run` silently dropping `args` that were not an array (such as `{ args: { path } }`) or were given with a code string, so the function ran without them after its first steps had already acted; both now throw before the run starts, while omitted or `null` `args` still pass none ([#16149](https://github.com/can1357/oh-my-pi/pull/16149) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `computer` helpers or browser tab calls started together (such as `Promise.all` over `computer.window`) failing with a bare "Computer worker is busy" or "Tab … is busy"; the error now says to await each call before starting the next, or group the steps in one `computer.run` or `tab.run` ([#16149](https://github.com/can1357/oh-my-pi/pull/16149) by [@will-bogusz](https://github.com/will-bogusz))
- Commands in `bash` can hand `skill://`, `local://`, and other file-backed URLs to external programs again (`python skill://example-skill/tool.py "query"`), and can run them from a `cd`'d writable URL directory such as `local://`; a URL the provider rejects, such as an unknown skill, now fails the command with the provider's error ([#14838](https://github.com/can1357/oh-my-pi/pull/14838) by [@koyzdev](https://github.com/koyzdev))
- Fixed `computer.apps.open` returning before the app had a window, or never giving a hidden running app one; it now returns the app's frontmost window as `window`, waiting up to 3 s on macOS ([#15184](https://github.com/can1357/oh-my-pi/pull/15184) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a key you were typing on macOS arriving twice or more when omp exited after computer use ([#15562](https://github.com/can1357/oh-my-pi/pull/15562) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp --restore` and `/retry` reporting nothing to retry for a turn cut off by a process exit in a session that had used `eval`; the interrupted turn now continues ([#16195](https://github.com/can1357/oh-my-pi/issues/16195))
- Fixed session loading on Windows treating a session path with a regular-file component as a missing session (an empty session) instead of rejecting it with `ENOTDIR` like POSIX does ([#16145](https://github.com/can1357/oh-my-pi/pull/16145) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed models from extension providers listed in `enabledModels` or `--models` missing from `/model`, the Ctrl+P cycle and the startup model scope notice until the background catalog refresh finished ([#16096](https://github.com/can1357/oh-my-pi/pull/16096) by [@skipper019](https://github.com/skipper019))

## [18.12.1] - 2026-10-17

### Breaking Changes

- Removed `display()` from eval in both Python and JavaScript; `print` (and `console.log` in JavaScript) covers it

### Added

- Added `advisor.continueSeverity` (`nit`, `concern`, `blocker`) to choose the minimum advisor note severity that wakes the agent after it finished with a final answer; lower-severity notes stay as a card at the end of the transcript
- Printed DataFrames/Series render as tables, large dicts/lists and objects as JSON trees, and Markdown objects as Markdown for the user, while the model sees the printed text
- Printing a figure or image in eval attaches the image to the result

### Changed

- An advisor `concern` raised after the agent's final answer now continues the run by default instead of waiting at the end of the transcript; set `advisor.continueSeverity` to `blocker` for the previous behavior

### Fixed

- Fixed context-file `@` imports failing to load paths containing backslash-escaped spaces ([#16090](https://github.com/can1357/oh-my-pi/issues/16090))

Older entries are archived in [packages/coding-agent/CHANGELOG.md@1aace5f8634d](https://github.com/can1357/oh-my-pi/blob/1aace5f8634d376633d7b19035ef5f1ad30f02b0/packages/coding-agent/CHANGELOG.md).
## [18.12.0] - 2026-10-17

### Added

- Added `statusLine.segmentOptions.pi.showProfile`: set it to `false` to hide the profile name next to the `π` brand, for example when each profile already has its own theme ([#16063](https://github.com/can1357/oh-my-pi/pull/16063) by [@shgew](https://github.com/shgew))
- Added `sharpshooter.minPromptLength` (default 16, minimum 2) to control the shortest prompt Sharpshooter extracts decisions from ([#16043](https://github.com/can1357/oh-my-pi/pull/16043) by [@bigHippoZz](https://github.com/bigHippoZz))

### Changed

- With a first-party Anthropic model on the official API selected, the interactive UI opens the API connection at startup, on model switch, and when you start typing, so the next turn skips connection setup; third-party gateways and custom endpoints are never probed ([#16044](https://github.com/can1357/oh-my-pi/pull/16044) by [@H4vC](https://github.com/H4vC))
- The API connection warm-up now covers every built-in provider (Copilot, OpenAI, Gemini, OpenRouter, …), not only Anthropic: between turns it keeps the connection your last request used open, through the configured proxy and CA settings, so the next turn skips connection setup; custom `models.yml` providers, built-in providers pointed at a gateway, and local servers are never probed ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Snapcompact now shows an imaged `read` result's indentation as count brackets (`[»2]` two tabs, `[·4]` four spaces) and keeps its `[path#TAG]` header as text, so edits from imaged reads keep the right indentation and tag ([#15899](https://github.com/can1357/oh-my-pi/pull/15899) by [@apoc](https://github.com/apoc))
- A custom model's explicit `contextWindow` or `maxTokens` in `models.yml` now wins over the catalog's limit rules for that model id, which previously overwrote it ([#16094](https://github.com/can1357/oh-my-pi/pull/16094) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed Claude Opus 5.5 replies sent between tool calls (for example an answer to a question asked mid-task) being folded into the "Thought" block; they now show as normal reply text in the transcript, print mode, ACP clients, and HTML exports
- Fixed the shell's `du --time=ctime` (also `status`) printing `???` on Windows; it now shows the last write time, as `stat` already does for the status-change time
- Fixed the shell's `rmdir dir/.` on Windows removing `dir` (and `rmdir x/..` the parent); like POSIX it now fails with `Invalid argument` / `Directory not empty`
- Fixed the shell's `dd if=DIR` on Windows failing with `failed to open ...: Permission denied`; like POSIX it now opens the directory and reports `error reading ...: Is a directory` with the transfer statistics
- Fixed the LSP mux returning from shutdown before its language-server children exited, and spawning a duplicate language server when a session reconnected while the previous one was still closing its documents
- Fixed the startup connection warm-up silently doing nothing on Windows, where Bun's `fetch.preconnect` throws ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Fixed the RPC frame codec (`modes/rpc/rpc-frame`) failing to bundle for Node because it pulled in Bun-only modules and the native addon ([#16072](https://github.com/can1357/oh-my-pi/pull/16072) by [@oyty](https://github.com/oyty))
- Fixed `auth-gateway` strict probes sending a raw token instead of the structured credential blob for Alibaba Coding Plan and Snowflake logins ([#16092](https://github.com/can1357/oh-my-pi/pull/16092) by [@H4vC](https://github.com/H4vC))
- Fixed a prompt sent while Esc was still interrupting the previous turn never settling, so a message steered in as it ended stayed queued instead of running ([#16038](https://github.com/can1357/oh-my-pi/pull/16038) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed isolated tasks freezing the host when the checkout holds linked worktrees of the same repository (e.g. gitignored `.claude/worktrees/`); those worktrees are no longer snapshotted as nested repos ([#16068](https://github.com/can1357/oh-my-pi/issues/16068))
- Fixed `edit` moves dropping executable permissions in hashline, patch, and apply_patch modes ([#16042](https://github.com/can1357/oh-my-pi/pull/16042) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed leaving a subagent view before its transcript finished replaying leaving rows of both sessions on screen, dropping the start of one, and clearing native scrollback twice; transcript rebuilds now run one at a time and a superseded rebuild is discarded without painting ([#16066](https://github.com/can1357/oh-my-pi/pull/16066) by [@cagedbird043](https://github.com/cagedbird043))
- Fixed Cursor task subagents losing their final report when it follows tool calls in the same turn ([#16059](https://github.com/can1357/oh-my-pi/issues/16059)).
- Fixed SQLite read continuation hints dropping filters and sort order or truncating the next-page selector ([#16040](https://github.com/can1357/oh-my-pi/pull/16040) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed SQLite table reads omitting generated columns from sample rows and query results, and rejecting sort orders on those columns ([#16041](https://github.com/can1357/oh-my-pi/pull/16041) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed video timestamp selectors (`clip.mp4:2s`, `clip.mp4:0:05`) failing for files outside the session cwd, which also reported a colon-mangled path when the video was missing. ([#16056](https://github.com/can1357/oh-my-pi/pull/16056) by [@adi-IL](https://github.com/adi-IL))
- Fixed recovery of hashed session directories for projects under a temporary directory inside home, including the default Windows temp directory ([#15929](https://github.com/can1357/oh-my-pi/pull/15929) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed approval prompts for `xd://` device dispatches and direct MCP tools to show readable, indented arguments with multiline content expanded into blocks ([#15589](https://github.com/can1357/oh-my-pi/issues/15589), [#16048](https://github.com/can1357/oh-my-pi/pull/16048) by [@KunoLu](https://github.com/KunoLu)).
- Fixed `retry.fallbackChains` warning "references unknown model" at startup for models a discovery provider loads once its background refresh finishes (e.g. Copilot and Cursor `-1m` variants); a model still missing after discovery is warned about once ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed GitHub Copilot models that only discovery lists (e.g. `-1m` variants) going missing at startup when two Copilot accounts are signed in ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed Cursor models that only discovery lists (e.g. `-1m` variants) staying unavailable at startup until a background refresh whenever the stored Cursor access token had expired; the startup cache read now uses the same account key as the discovery write ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed `var` declared inside a top-level control block disappearing after an awaited JavaScript Eval cell ([#15859](https://github.com/can1357/oh-my-pi/issues/15859)).
- Fixed the eval runtime-state reminder omitting live Python kernels, so retained Python state no longer reads as dead or absent; Python kernels are listed with their generation, alive/dead status, and `%load` scripts like JavaScript kernels ([#16032](https://github.com/can1357/oh-my-pi/issues/16032)).
- Fixed a browser call hanging for about 21 s, and its tab staying listed but dead, when the tab's worker crashed (such as on an error inside Puppeteer): the call fails at once with the cause and the next call continues on the same page ([#16037](https://github.com/can1357/oh-my-pi/pull/16037) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/restart` losing explicitly opened session files outside the default session directories by resuming the persisted file directly ([#16030](https://github.com/can1357/oh-my-pi/pull/16030) by [@appboypov](https://github.com/appboypov))
- Fixed a failed `todo` call's hidden reminder resurfacing on the next prompt with an outdated list after the agent had already retried successfully ([#16001](https://github.com/can1357/oh-my-pi/issues/16001))
- Fixed TypeSafe image-cache reuse when only ignored image detail changes ([#16002](https://github.com/can1357/oh-my-pi/pull/16002) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed `ssh://` ignoring a `ControlPath` from `~/.ssh/config`, so it now reuses an already-authenticated master (e.g. on MFA/keyboard-interactive hosts) instead of failing with `Permission denied` ([#15974](https://github.com/can1357/oh-my-pi/issues/15974))
- Fixed `--session-dir <dir> --resume <id>` not finding a transcript that is a symlink in that directory, the session lists and id-prefix lookups skipping symlinked transcripts the same way, and a resume that must rewrite such a transcript replacing the link instead of updating the file it points at; a project bucket that is itself a symlink is no longer traversed, so a scan cannot leave the sessions root and no session is listed twice ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15882](https://github.com/can1357/oh-my-pi/pull/15882) by [@AnxForever](https://github.com/AnxForever))
- Fixed restarting an interactive session with SIGTERM disabling a rotating Anthropic OAuth login and requiring `/login` again ([#15845](https://github.com/can1357/oh-my-pi/issues/15845)).
- Fixed URL `read` dropping everything past 500,000 characters: tail selectors, URL `grep`, and the linked full-output artifact now reach the whole response body ([#15768](https://github.com/can1357/oh-my-pi/issues/15768)).
- Fixed `find` (tool and `omp find`) reporting "no hits" when every judge request failed; it now reports `find unavailable` with a hint to use grep, flags partial runs with how many judge requests failed, and exposes the status as `coverage` in its details and `--json` output ([#15744](https://github.com/can1357/oh-my-pi/issues/15744))
- Fixed resumed sessions with `eval` history (`--continue`, `--resume`) missing the prompt cache after the previous process's first request ([#15736](https://github.com/can1357/oh-my-pi/issues/15736))
- Fixed a failed streamed edit preview ending the whole run without retry: the harness now re-drives the turn with the preview diagnostic so the model can read the file again and correct the patch, and gives up with a notice only after two recoveries
- Fixed MCP OAuth login requesting every scope in an authorization server's catalogue when the protected resource advertises no scopes; `/mcp reauth` now falls back to configured scopes or authorization-server defaults ([#15996](https://github.com/can1357/oh-my-pi/pull/15996) by [@unclesamwk](https://github.com/unclesamwk)).
- Fixed the incomplete-todo stop reminder firing (and resuming work) when the agent's final message asks for permission or a decision before a closing status line, through "If you confirm, I'll…"/"Separately, tell me…"-style requests, or with a non-English question followed by another sentence ([#15986](https://github.com/can1357/oh-my-pi/issues/15986))

## [18.11.3] - 2026-10-16

### Breaking Changes

- Extension `ui.approve()` hosts receive an optional `session` choice label and answer `"once"`, `"session"`, or `"deny"` instead of a boolean

### Added

- Added `imageCountBudget` to custom models and `modelOverrides` in models.yml, so a custom gateway can state its host's image limit instead of the default of 5; past that limit the oldest images were dropped on every new image, which rewrote the provider's prompt cache ([#15002](https://github.com/can1357/oh-my-pi/issues/15002), [#15969](https://github.com/can1357/oh-my-pi/pull/15969) by [@aramalipoor](https://github.com/aramalipoor))
- The status line names the active profile next to the `π` brand (`π-work`), so sessions from different profiles are distinguishable at a glance; the default profile is unchanged ([#15622](https://github.com/can1357/oh-my-pi/pull/15622) by [@matthewrball](https://github.com/matthewrball))
- Added opt-in `prewalk.auto` (`off`, `suggest`, or `on`): the native judge decides per task whether to arm a prewalk handoff to `prewalk.autoTarget`, and the next task starts back on the planning model ([#16026](https://github.com/can1357/oh-my-pi/pull/16026) by [@taibenvenuti](https://github.com/taibenvenuti))
- Added `/seance` and the task `seance` agent: consult a saved session read-only, in place, without resuming it or copying its artifacts; pick the source and an optional model from pickers, and send follow-ups to the consultant ([#15036](https://github.com/can1357/oh-my-pi/pull/15036) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))

### Changed

- Tool approval prompts list Approve, Approve `<tool>` for this session, and Deny again: with an empty composer, pick with the arrow keys and Enter; typing in the composer denies and steers instead, and the Deny row reads "Deny and send message" while you do

### Fixed

- Fixed the Isolate Subagents setting description implying that all tasks run isolated; each task must opt in with `isolated: true` ([#15987](https://github.com/can1357/oh-my-pi/issues/15987)).
- Fixed `read` labeling re-encoded images with the display format instead of the source file's format; it now identifies both when they differ ([#15890](https://github.com/can1357/oh-my-pi/issues/15890)).
- Fixed `omp -p` and `task` subagents reporting a clean finish with an earlier answer when a context overflow could not be compacted enough to retry; the overflow error is now the run's outcome ([#15897](https://github.com/can1357/oh-my-pi/pull/15897) by [@nhthung](https://github.com/nhthung))
- Fixed Cursor's Shell tool killing commands once its `block_until_ms` wait elapsed; the wait no longer sets the kill deadline, which comes from Cursor's `hard_timeout` or the bash default ([#15898](https://github.com/can1357/oh-my-pi/pull/15898) by [@nhthung](https://github.com/nhthung))
- Fixed an interrupted prompt's late setup cleanup marking the next prompt idle early, allowing overlapping submissions and releasing sleep prevention mid-turn ([#15946](https://github.com/can1357/oh-my-pi/issues/15946))
- Fixed hashline `REM` hiding the path-recovery warning when a nonexistent path matched an earlier-read file ([#15957](https://github.com/can1357/oh-my-pi/issues/15957)).
- Fixed tool downloads (`sd`, `sg`, `yt-dlp`, `trafilatura`) failing with `GitHub API error: 403` on a machine whose egress IP has spent GitHub's anonymous 60/hour budget; the release lookup now sends `GITHUB_TOKEN`/`GH_TOKEN` like omp's other GitHub API call sites ([#15981](https://github.com/can1357/oh-my-pi/pull/15981) by [@iacore](https://github.com/iacore))
- Background local memory extraction now stops after one bounded retry budget on repeated OpenAI-compatible 429 responses instead of multiplying transport, provider, and completion retries ([#15826](https://github.com/can1357/oh-my-pi/issues/15826)).
- Fixed a message-result subagent resumed by typing into its focused session leaving `agent://<id>` empty and never reporting its final reply to the parent ([#15948](https://github.com/can1357/oh-my-pi/issues/15948))
- Fixed `read` of an RSS or Atom feed showing `Untitled` for every item and dropping feed titles, descriptions, dates, and RSS item links ([#15954](https://github.com/can1357/oh-my-pi/issues/15954))
- Fixed `read` showing a binary notice instead of an HTML page when a server sends unlabeled gzip to the first request but decodable HTML to the second ([#15956](https://github.com/can1357/oh-my-pi/issues/15956))
- Fixed `read` returning a homepage's site-wide feed or a page's site-wide `llms.txt` alternate instead of the requested page ([#15955](https://github.com/can1357/oh-my-pi/issues/15955)).
- Fixed `ast_grep` reporting a clean "No matches found" for a pattern that does not parse in the target language (e.g. a bare C# identifier); it now lists the pattern's ERROR node as a parse issue ([#15950](https://github.com/can1357/oh-my-pi/issues/15950))
- Fixed `--resume <id>` and session listings skipping transcripts placed in the session directory as symlinks ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15884](https://github.com/can1357/oh-my-pi/pull/15884) by [@peda-cos](https://github.com/peda-cos))
- Fixed sessions with a deferred-connecting MCP server listing every routed MCP tool twice, once as a mount notice and once in route guidance ([#15982](https://github.com/can1357/oh-my-pi/pull/15982) by [@zcyoung2000](https://github.com/zcyoung2000))

### Removed

- Removed the built-in `rs-parking-lot` rule; Rust edits using `std::sync::{Mutex, RwLock}` with `.lock().unwrap()` are no longer steered to `parking_lot`

Older entries are archived in [packages/coding-agent/CHANGELOG.md@241e6b4d725c](https://github.com/can1357/oh-my-pi/blob/241e6b4d725c8801dd2dcd48c98cdb6886f7ed9e/packages/coding-agent/CHANGELOG.md).
