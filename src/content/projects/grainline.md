---
title: Grainline
description: 'A quiet desktop journal that weaves daily notes into a diary.'
img: /images/projects/grainline/timeline.png
img_alt: 'Grainline day view with thought cards'
github: KornbergFresnel/Grainline
private: true
category: Desktop app
tech: [Electron, TypeScript, DeepSeek, Whisper, Local-first]
importance: 4
---

## Overview

Grainline is a quiet desktop journal for the loose threads of a day. You leave short thoughts as they arrive, then let DeepSeek weave them into a diary entry that you can read alongside the notes that made it.

It is an Electron app with the same codebase for macOS, Windows, and Linux. Everything lives on your machine: there is no account and no telemetry.

## Highlights

- **A day's timeline.** Thoughts become cards with their time, input method, and word count.
- **Write or speak.** Type with any input method, or record a voice note transcribed locally by Whisper.
- **Weave a diary.** DeepSeek writes a first-person entry; every paragraph keeps links to the source thoughts.
- **Automatic evening writing.** The diary can be written at a chosen time, and missed days are caught up later.
- **Local-first data.** The journal is a plain JSON file; API keys never enter the journal or its backups.
- **Your own cloud.** Optional WebDAV sync with a three-way merge across devices.

## Screenshots

![Grainline diary view with the source thoughts in the right pane](/images/projects/grainline/diary.png)

## Status

Grainline is under active development. It builds for macOS, Windows, and Linux; the repository is currently private.
