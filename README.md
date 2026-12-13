# SmartOrganizer — Android Automate Flow

**Stable v3.7.0**, packaged from the user-tested v3.6.11 native Automate flow without modifying its bytes.

## Features

1. Organize files in a selected source folder.
2. Move and organize into a selected destination.
3. Undo previous sorting or duplicate moves using journal records.
4. View sorting and duplicate history.
5. Tools and safety menu.
6. Find SHA-256 verified duplicate copies.

Preset locations: `SmartOrganizer/Settings/01`, `/02`, `/06`. History journals: `SmartOrganizer/History/01`, `/02`, `/06`, with legacy folder support.

## Installation

Download [`release/SmartOrganizer-v3_7_0-FINAL.flo`](release/SmartOrganizer-v3_7_0-FINAL.flo) or the ZIP attached to GitHub Releases. Import the native `.flo` into Android [Automate](https://llamalab.com/automate/).

**Do not import** `development/experimental` as the recommended release — those are historical test versions.

## Provenance

- v3.7.0 `.flo` SHA-256: `8241f6856f576bbbe3fac03fe2cec5c1b380fae8d787d7596dd62292b6d20dd2`.
- Final binary is byte-identical to the v3.6.11 flow provided and tested by the user.
- `CHANGELOG.md` documents the release. The separate `smartorganizer-flo-builder` repository has full development-stage history.

## Safety

Start with disposable sample files. Preserve backups of important files and of `SmartOrganizer/Settings` and `SmartOrganizer/History`. Interrupted moves, corrupted Undo journals, same-size externally changed files, and all Android storage/permission edge cases have **not** been independently proven safe. A full new native lint and Android regression run was not performed in this public packaging step.

Public visibility does not automatically grant a software license; one must be chosen by the owner if redistribution/reuse permissions are desired.
