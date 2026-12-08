---
blog: "alanwoodyard"
title: "Local-First AI Tooling in Rust: Parsers, File Contracts, and Agent Guardrails"
author: "Alan Woodyard"
status: "draft"
date: "2026-12-07"
---

# Local-First AI Tooling in Rust: Parsers, File Contracts, and Agent Guardrails

Alan Woodyard

A local-first coding tool keeps the Markdown file as the record. The parser, the index, and the agent all sit downstream of that file. If the tool cannot read the same bytes back after a write, the write is rejected.

This note sits beside [Building Reliable AI Coding Workflows: Rust Syntax Trees, Markdown Vaults, and Tool Boundaries](https://alanwoodyard.com). That note treats the vault, the syntax tree, and the tool boundary as one workflow. This one stays on the Rust side of the same boundary: what the parser must preserve, which fields an agent may change, and which checks refuse the edit.

## The file is the record

Bosun Garden Compiler walks a folder of Markdown notes. Each note opens with a YAML 1.2 mapping. The tenant key is a top-level string, written `blog: "alanwoodyard"`. `yaml-rust2` follows YAML 1.2, so the token `yes` stays a string and a leading-zero decimal stays a decimal. A note with no opening fence is reported as a warning and left out of the page set. A note whose `blog` value does not match the tenant under compile is left out of that site.

The public page is the Markdown above the last `---` line in the body. That line is the cut. Text under it is backlink metadata and is omitted from the public HTML stream. An agent that inserts a row of three hyphens as a section break will hide every paragraph after it. Leave the cut alone unless the edit is intentionally moving text into the backlink region.

Raw `[[wikilinks]]` in the public region fail the build. The emitter encodes brackets inside code fences. It turns an ordinary Markdown link into an anchor only when the target starts with `https://` or `http://`. An Obsidian wikilink in the public section stops the compile.

## Parsers that can reprint the bytes

The note body is parsed once with Marlinspike. Indexing succeeds only when the concrete syntax tree reprints the source bytes. A lossy tree is `LossyRoundTrip`, and the tenant build stops. That rule is the guardrail for automated edits. If a patch changes a line ending, a comment, or a run of whitespace the tree cannot store, the compiler will not accept the note.

[Charthouse](https://github.com/Bosun-PKM-Tools/charthouse) uses the same rule on manuscript notes. Notes on disk are UTF-8 CommonMark with YAML frontmatter. The SQLite file under the workspace is an index, and it can be rebuilt from those notes. `charthouse doctor` reports vault problems and does not rewrite notes. A frontmatter field edit goes through `charthouse_index::edit_markdown_frontmatter`, which splices one YAML scalar on the Rowan tree and requires the patched buffer to round-trip. The desktop card inspector calls that function. It does not update the SQLite file, and it does not rewrite a note with a regular expression. After a save, rebuild the index from the notes on disk.

## What an agent is allowed to change

The file contract is small enough to check by reading the diff.

The agent may change body text and the scalar fields the note already names: `title`, `author`, `status`, `date`, and the tenant key `blog`. The author string on these notes is `Alan Woodyard`.

The agent leaves ignored directories where they are. The walk skips `.git`, `.obsidian`, `.trash`, `.bosun`, `target`, `node_modules`, inbox folders, imported archives, quarantine directories, and any directory whose name ends in `~`. A draft in `drafts~` is invisible to the compiler. Publishing it means moving the file into a walked folder after the cut line, the wikilinks, and the round-trip check are clean.

The garden compiler reads a local vault and writes a static tree. The harvested import set has no HTTP client. An edit that adds a fetch so a page can "fill itself in" from the network is outside this contract.

## A failed check stops the write

[outrigger-protocol](https://github.com/woodyardae/outrigger-protocol) is the scope gate in front of that write. `outrigger check --manifest manifest.json --json` compares the Git diff with the manifest `writable_scope`. Exit code `0` is `PASS`. Exit code `1` is `FAIL`, for structural errors, secret leaks, and unsafe `..` paths. Exit code `2` is `BLOCKED`, for a changed path outside `writable_scope`. Both non-zero codes stop the merge.

When the failure is a local tool that will not start, or a log that does not name the file, use the diagnostic page at [https://fixdiyai.com/diagnostic/](https://fixdiyai.com/diagnostic/). That page is the public checklist. It is not a second store for the note.

Keep this check in the task manifest. After the edit, the Marlinspike tree must reprint the file, the public region must contain no raw `[[`, and `outrigger check` must exit `0` for the paths the manifest listed.
