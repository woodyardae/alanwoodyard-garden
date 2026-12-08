---
blog: "alanwoodyard"
title: "Rust for AI-Native Tools: Safe File Edits, MCP Boundaries, and Local-First Architecture"
author: "Alan Woodyard"
status: "draft"
date: "2026-12-07"
---

# Rust for AI-Native Tools: Safe File Edits, MCP Boundaries, and Local-First Architecture

Alan Woodyard

A coding agent that can call tools is still a writer of bytes. The safe shape in Rust is a small edit on a concrete syntax tree, a scope check before the tool runs, and a vault that still parses after the process exits. The longer treatment of that workflow is [Building Reliable AI Coding Workflows: Rust Syntax Trees, Markdown Vaults, and Tool Boundaries](https://alanwoodyard.com).

## Edit the tree, then check the bytes

A Markdown library that drops trivia will parse a note and print a different file. The diff then touches lines the task did not name. Marlinspike refuses that path. `index_note` parses the source once and returns an error when `parsed.to_source()` differs from the buffer it was given. Bosun Garden Compiler maps that error to `CompileError::LossyCst` and stops the tenant build.

[Charthouse](https://github.com/Bosun-PKM-Tools/charthouse) applies the same gate to one frontmatter scalar. `edit_markdown_frontmatter` splices the YAML value on the Rowan tree. The patched buffer must round-trip, and the typed `$pkm` and `$lore` fields must still match the schema. `$lore.tension` outside the closed range 1-10 is a fatal finding. The SQLite file under `.bosun/` is derived. Rebuild it from the notes after the file is saved. The edit function does not write the database.

The patch function returns the new buffer. A second parse must reprint that buffer exactly. Only then does the tool replace the file on disk.

## MCP calls stay inside a scope

A tool that accepts a path is a second write channel. The model can ask a server to read or write a file the task manifest never listed. [outrigger-protocol](https://github.com/woodyardae/outrigger-protocol) v0.3.0 ships `outrigger proxy`, a stdlib stdio wrapper. It intercepts MCP `tools/call` frames, rejects path traversal and out-of-scope targets with JSON-RPC error `-32602`, and scans selected payload fields for credential signatures before it forwards the frame.

The invocation is `outrigger proxy --scope /workspace -- python -m mcp_server_filesystem /workspace`. A request whose path leaves the configured roots is not rewritten into a nearer path. The proxy returns `-32602` and leaves the file untouched. The tool process decides which paths exist. The prompt does not.

`outrigger check` is the gate after the run. A manifest whose `writable_scope` is `["src/"]`, and a diff that includes `SPEC.md`, exits `2` with status `BLOCKED` and the violation `outside writable scope: SPEC.md`. The proxy stops the call. The check stops the merge when some other client wrote the file anyway.

## The compiler stays on the machine

`bosun-garden build` publishes one tenant. The flags are `--vault`, `--output`, `--tenant`, `--domain`, and `--origin`. The domain key defaults to `blog`. The origin is the https prefix written into permalinks. The command reads the vault from disk and writes HTML to the output directory. Progress is a JSON line on stdout: `build_started`, one line per emitted page, then `build_finished`.

Each page inlines a baseline stylesheet and the same rules are copied to `assets/stylesheets/main.css`. The sheet declares `--color-paper` as `#F5F3EC`, `--color-ink` as `#080B0E`, `--color-blueprint` as `#0A3D5C` for links, `--color-teal` as `#26788E`, `--color-rust` as `#E2480C`, `--font-serif` as Newsreader, `--font-display` as Martian Grotesk, and `--font-mono` as JetBrains Mono. Those names and hex values are the Alan Woodyard brand tokens. The HTML footer, outside the public cut, is the text `Alan Woodyard`.

## When the log names a symptom and not a file

A proxy trap, a `LossyCst` path, or a `BLOCKED` diff is enough to repair the edit. When the process will not start, or the message does not name a path, open [https://fixdiyai.com/diagnostic/](https://fixdiyai.com/diagnostic/) and run that checklist before changing the tool. The diagnostic page does not take the vault and it does not replace the manifest.

The boundary to keep is the one the proxy already returns. JSON-RPC `-32602` means the path left the configured roots. The file on disk is unchanged. Correct the path argument, then run `outrigger check` and require exit code `0`.
