# SquadLink for PS3 Web Browser

This directory contains a PS3-oriented web build of the existing Firebase application.

## GitHub Pages

The repository includes an automated GitHub Actions workflow that builds and
publishes `ps3/` to GitHub Pages whenever `main` is updated.

In the repository settings, open **Pages** and set **Source** to
**GitHub Actions**. The published URL will be shown by the workflow.

## Build

```bash
npm install
npm run build:ps3
```

## Run

Serve the repository:

```bash
python3 -m http.server 8080 --directory ps3
```

Open `http://<computer-ip>:8080/` from the PS3 browser.

The build:

- Transforms modern JavaScript into ES5-compatible syntax.
- Replaces `dvh` CSS units with `vh`.
- Adds Promise and clipboard fallbacks.
- Uses simpler absolute/floating layout for older NetFront browsers.

Notification, microphone, file-picker, and clipboard behavior depends on the
features exposed by the PS3 firmware browser. This is a web build, not a native
PS3 `.pkg` application.