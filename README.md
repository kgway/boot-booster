# Boot Booster

**Less waiting. Faster access to your notes.**

Boot Booster starts loading note metadata early on Windows and Android. On Android it can also open large vaults before the file scan finishes.

## Features

- Load metadata while other plugins start.
- Open the selected note ahead of queued reads on Windows and Android 1.16.2.
- Reuse the file list and speed up tab restoration and large plugin reads on Android.
- Compare startup times on your device.

## How it works

Boot Booster moves itself to the front of the plugin list for the next launch, preserving the order of other plugins. It starts Obsidian’s own metadata read early. The benefit depends on how much work can overlap. Windows support starts with Obsidian 1.16.2 and uses the standard file scan.

On Android, the first startup records a file inventory. Later startups can use it provisionally while checking real files in the background. Notes are checked before opening; writes require fresh checks. Workspace display hints reuse Obsidian's deferred views. Large plugin files use Android's local file-reading route without changing other plugins' execution order.

The plugin uses internal Obsidian APIs. Note contents are not cached. Inventories and startup records stay on this device; file reading contacts only localhost. No external data transmission or self-updates.

Search and query results may be incomplete during verification. If verification fails, set **File list optimization** to **Off** and restart. External apps' writes are not locked. Startup timings are observations, not predictions. See [compatibility and testing](docs/testing.md#compatibility).

## Install

In **Settings → Community plugins → Browse**, search for **Boot Booster**, install and enable it. [Community listing](https://community.obsidian.md/plugins/boot-booster).

For manual installation, download `main.js`, `manifest.json` and `styles.css` from [Releases](https://github.com/kgway/boot-booster/releases) into `.obsidian/plugins/boot-booster/`. Keep `data.json` when updating.

[Issues](https://github.com/kgway/boot-booster/issues) · [Text editing](docs/editing-text.md) · [Release builds](docs/releasing.md)

[MIT](LICENSE) © 2026 kgway. The license is included in the bundle. [Third-party components](THIRD_PARTY_NOTICES.md).
