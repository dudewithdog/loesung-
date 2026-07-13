# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This repository contains a single static HTML file, `aufloesung` (note: no `.html` extension), and nothing else — no build system, package manager, linter, test suite, or CI configuration. There is no application code to compile or run; the file is meant to be opened directly in a browser or served as-is.

The page is a minimal, self-contained "reveal" page (German: *Auflösung*) making a short point about loan repayment: a small monthly installment does not mean a cheaper loan — a longer term increases the total amount paid. All content, including CSS, is inlined in the single file.

## Working in this repository

- There are no build, lint, or test commands — none exist in this repo. Do not invent tooling (e.g. package.json, npm scripts) unless the user explicitly asks for it.
- To preview the page, open `aufloesung` directly in a browser (rename/copy to `.html` locally if a tool requires the extension — do not rename the tracked file itself without being asked).
- Keep changes to `aufloesung` self-contained: styles stay in the inline `<style>` block, there is no external CSS/JS to wire up.
- The page content is in German; preserve the existing tone and language when editing copy unless asked otherwise.
