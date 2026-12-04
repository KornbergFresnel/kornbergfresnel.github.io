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

## Why I built it

I write notes all day. Most are short: a sentence about a paper, a decision I need to make, something a student said. By evening they are scattered across files and apps. The diary I want is the one that connects them, and writing it by hand takes an hour I rarely have.

Grainline is a desktop journal that does the connecting. You leave thoughts as they arrive. In the evening, DeepSeek reads the day and writes a first-person entry. The notes stay, and every paragraph of the entry links back to the notes it came from.

## The notes are the source of truth

The diary is derived data. If a model update changes the prose, or an API call fails, the notes are still there and the entry can be generated again. Generated text never becomes the only copy of anything.

Provenance follows from the same rule. Each paragraph carries links to its source thoughts. The links let me check a claim, recover a detail the model dropped, and see what it chose to leave out. For a system that summarizes someone's day, an audit trail is a requirement.

## Local first, sync second

The journal is a plain JSON file on disk. There is no account and no telemetry. The app works offline, and the data stays readable if the app disappears.

Sync is optional and uses the user's own WebDAV storage. Two devices editing the same day need more than last-write-wins, so the app keeps enough history for a three-way merge and surfaces conflicts instead of overwriting them. Sync is the hardest part of Grainline, and the part I handle most carefully.

## Scheduled writing that can miss

The evening write is scheduled, but a laptop is not a server. It sleeps, closes, and runs out of battery. Grainline catches up on the next launch. The design treats the write as a job that can run late, not an event that must fire on time. A day's notes should produce one entry whether the job runs at nine in the evening or the next morning.

The same rule covers failures. If the API is down at the scheduled time, the job retries later. The target is one entry per day, not one attempt per evening.

## Small decisions that matter

Voice notes are transcribed locally with Whisper, so audio never leaves the machine. API keys are stored apart from the journal and excluded from backups. Everything is TypeScript in one Electron codebase that builds for macOS, Windows, and Linux. That choice costs bundle size and some native polish. It buys consistent behavior across three platforms, which for a one-person project is the right trade.

## Screenshots

![Grainline diary view with the source thoughts in the right pane](/images/projects/grainline/diary.png)

## Status

Grainline is under active development. It builds for macOS, Windows, and Linux, and the repository is private for now.
