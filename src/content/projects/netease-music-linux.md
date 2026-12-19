---
title: NetEase Music Linux
description: 'A native NetEase Cloud Music desktop client for Ubuntu, built with Tauri and Rust.'
img: /images/projects/netease-music-linux/discover.png
img_alt: 'Discover page with daily recommendations and charts'
github: KornbergFresnel/netease-music-linux
github_stars: KornbergFresnel/netease-music-linux
category: Desktop app
tech: [Tauri, Rust, React, TypeScript, Linux]
importance: 5
---

## Why I built it

I listen to music while I work, and the service I use is NetEase Cloud Music. It has no official Linux client. The third-party options that exist are mostly web players in an Electron shell. They play music, but a browser wrapper does not know about the rest of the desktop: no tray icon, no media card in the GNOME top bar, no media keys, and no lyrics on screen when the window sits behind an editor.

NetEase Music Linux is my answer to that. The backend is Rust and the interface is React, joined by Tauri v2. The goal was not to wrap a website. It was to build an application that behaves like it belongs on Ubuntu.

## The protocol is the first real problem

The NetEase client API is not public. Requests have to be encrypted and signed the way the official clients do, and the session is a set of cookies tied to a scanned QR login. The Rust backend implements the weapi, eapi, and linuxapi layers directly: AES, RSA, and MD5, cookie handling, and a client built on reqwest.

That layer is also where the unglamorous work lives. Some endpoints return old and new JSON shapes for the same track. One playlist update endpoint turns out not to exist, so the app calls the two that do. The login session goes into the GNOME Keyring rather than a plain file. Keeping these details in one typed Rust module means the interface never has to know about them.

## Audio without a browser

Playback is native too. A track is resolved to a URL, downloaded into a cache, decoded with Symphonia, and sent to ALSA through rodio and cpal. MP3, FLAC, AAC, Vorbis, and WAV all take the same path, which is what makes the quality selector possible: standard through lossless, with automatic fallback when a track is unavailable or requires a membership.

The cache is bounded and evicts oldest-first, so replaying a song is instant and a month of listening does not fill the disk. Local music uses the same engine. Point the app at a folder and it scans tags and embedded cover art with lofty, then plays the files directly without a network connection.

## Desktop integration is the point

Most of the effort went into the pieces that make an app part of the desktop:

- MPRIS2 over D-Bus, so the GNOME media card, lock screen, and tools like `playerctl` can show and control playback.
- A system tray and global shortcuts for the media keys and a few `Ctrl+Alt` bindings.
- An always-on-top translucent lyrics window that follows playback line by line with translation, alongside an immersive full-window lyrics view where clicking a line seeks to it.
- Track-change notifications, a single-instance guard, and a light/dark mode that follows the GNOME appearance.
- File associations for common audio formats and `netease://` links for songs, playlists, and private FM, registered by the `.deb` package.

The main window and the desktop lyrics window are separate webview entry points in one Vite build, sharing state through the Rust side. This is where Tauri earns its place: the bundle is a few megabytes on top of the system webkit, and the heavy lifting runs in Rust.

## Themes and small details

The interface ships with six color palettes, each with light and dark variants, plus a mode that follows the system. The theme is applied before React mounts so startup does not flash the wrong colors.

![Immersive lyrics view](/images/projects/netease-music-linux/lyrics.png)

![Appearance settings with palettes](/images/projects/netease-music-linux/theme.png)

## What it does not do

It is an unofficial client, not affiliated with NetEase. It does not bypass membership or copyright: tracks that require VIP or are unavailable fail with a clear message, and there is no grey-track unlocking or shared accounts. The project is intended for personal study and use, and users are expected to follow the service's terms.

There are platform limits as well. On GNOME the tray icon needs the AppIndicator extension. On Wayland some global shortcuts may be claimed by the desktop, and the desktop lyrics window cannot click through. In those cases the app falls back to media keys and MPRIS.

## Status

Version 0.1.0, released as open source. It targets Ubuntu 22.04 through 26.04 on x86_64, X11 or Wayland, and builds as `.deb` and AppImage.

## Links

- [GitHub](https://github.com/KornbergFresnel/netease-music-linux)
