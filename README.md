# H1 Media Player

H1 Media Player is an Electron desktop application for organizing and playing local audio and video, with optional Google Drive audio access and YouTube video embedding.

## Features

- Play audio files or select a local folder of audio tracks.
- Build playlists with playback controls, shuffle, repeat, search, favorites, and listening history.
- View audio track metadata, including title, artist, album, duration, and bitrate when available.
- Play local video files or select a folder of videos.
- Browse video playlist and watch history, and inspect basic video metadata.
- Load a YouTube video by entering its URL.
- List audio files visible to a Google Drive service account and play them through the app's local streaming endpoint.

## Requirements

- Node.js and npm.
- A Google Cloud service account with the Google Drive API enabled, if using Google Drive audio.
- Windows is the configured packaging target. Source-mode development may work on other platforms, but the current audio cache path is Windows-specific.

## Run From Source

From the project directory:

```sh
npm install
npm start
```

The app starts an Electron window and a local Express server on port `3000` for Google Drive audio requests. Make sure that port is available.

## Google Drive Audio Setup

1. Enable the Google Drive API in the Google Cloud project associated with the service account.
2. Place the service account JSON key at the project root as `credentials.json`.
3. Share the Drive folder containing your audio with the service account's email address, with at least Viewer access. For Shared Drives, add the service account as a member with access to the audio.
4. Start the app and choose **Stream** from the Audio Player menu.

The current Drive query filters for audio MIME types and does **not** target a particular folder. It can only list files the service account can access, and the current implementation does not paginate through additional Drive result pages. To scope playback to a specific folder, the Drive query in `googleDrive.js` must be updated with that folder's ID.

The first request for a Drive track downloads it to the local cache; later requests use the cached file. The cache path is currently set in `main.js` to `C:/Users/Public/My Music/H1/cache`. On non-Windows systems, this Windows-style path may resolve as a relative path under the app's working directory.

## Project Layout

```text
.
├── main.js                 Electron startup, IPC, and local audio server
├── googleDrive.js          Google Drive listing and file download
├── extractMetadata.js      Audio metadata extraction
├── index.html              App launcher
├── Audio Player/           Audio player UI, styles, and behavior
└── Video Player/           Video player UI, styles, and behavior
```

## Build

The existing build script is configured to package a Windows x64 app:

```sh
npm run build
```

It uses Electron Packager and writes output to `dist/`. The project has no automated test suite configured; `npm test` currently exits with a placeholder error.

## Credential Handling

`credentials.json` contains a private service-account key. Do not commit it to source control, publish it with releases, or share it publicly. The current build command includes the key as an extra resource, so review the packaging and credential-loading setup before distributing the app. If a key has been exposed, revoke it and create a replacement in Google Cloud.# H1-MediaPlayer
# H1-MediaPlayer
# H1-MediaPlayer
