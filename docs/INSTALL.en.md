# Install, update and roll back

**Public prerelease `1.19.0-beta.6` supports DSH `0.2.2-rc.5` and `0.3.0-rc.2`.** Desktop verification of the beta.2 baseline covers Apple silicon Macs and the x64 client under emulation in a single-display Windows 11 ARM64 VM. Linux has automated coverage only.

## Install from Discover

In Plugins, enable Custom plugin indexes and add the [project index](https://shanzhubibi.github.io/Dairy-dsh-theme/market/index.json) in Discover. Search for `Dairy-DSH-Theme`, install it, and enable the theme.

## Install from a GitHub ZIP

1. Download `dairy-dsh-theme-1.19.0-beta.6.zip` and `SHA256SUMS.txt` from the [GitHub prerelease](https://github.com/shanzhubibi/Dairy-dsh-theme/releases/tag/v1.19.0-beta.6). The automatically generated **Source code** archives are not installable builds.
2. Extract the ZIP to a permanent folder. The plugin root contains `package.json`, `client.js`, `index.js` and `cordis.patch.yml`. End users do not need Node.js or npm.
3. In DSH, open Plugins → Add plugin and select the extracted plugin root. If your DSH version asks for an installation source, enter the full folder path. Follow DSH's confirmation screen and enable the theme.
4. If the UI does not refresh, completely quit DSH and reopen it. Enable only one full UI theme at a time. Keep the extracted folder; a linked installation still uses it.

## Verify the download (optional)

On macOS, run `shasum -a 256 dairy-dsh-theme-1.19.0-beta.6.zip`. On Windows PowerShell, run `Get-FileHash .\dairy-dsh-theme-1.19.0-beta.6.zip -Algorithm SHA256`. Compare the full value with `SHA256SUMS.txt`.

## Update and roll back

Finish layout editing and save first. Keep the old plugin folder and a private backup of the DSH profile before switching versions. Extract the new build into a new permanent folder and replace the plugin through DSH. Directory installation does not provide automatic updates. If upgrading from the earlier local candidate, finish editing and save, uninstall the old theme through Plugins, and install `@local/dairy-dsh-theme` in the same DSH profile. Theme data stays in that profile.

To roll back, disable the new build and reinstall the preserved old directory. If the older build cannot read new data, restore your private pre-update profile backup. Uninstalling does not automatically erase theme settings. Never clear all DSH data simply to uninstall the theme, and never upload a profile or credentials to GitHub.

## Check after installation

Check the welcome screen, sticker library (40 items), six sticky-note styles, double-click editing, saving and reopening. Opening the right tool pane should hide the two side decorations and closing it should restore them without changing saved sizes. If DSH behaves incorrectly, disable the theme and check whether the problem persists. Report versions, minimal steps and a sanitized screenshot only.

The beta.4 border fixes passed local regression and Chromium checks in both color modes. For beta.6, installation, activation, restart, and note persistence were checked on macOS with DSH 0.3.0-rc.2. Native Windows acceptance refers to the beta.2 baseline.
