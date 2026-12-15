# SmartOrganizer — Android Automate Flow

## Download from Automate Community

**[Download SmartOrganizer v3 from the Automate Community](https://llamalab.com/automate/community/flows/54166)**

Open this link on your Android device to download the flow through LlamaLab Automate. GitHub downloads are also available below.

**Latest stable version (project-designated): v3.7.9 — 14 December 2026**

SmartOrganizer is a native LlamaLab [Automate](https://llamalab.com/automate/) flow for organizing files, moving files, journaling/Undo, and SHA-256-verified duplicate detection. All project code and flows now live in this repository.

## Main menu

1. **01 — Organize Files** — categorize files in a selected source folder.
2. **02 — Move & Organize** — categorize files into a separately selected destination.
3. **03 — Undo Previous Sorting** — attempt to reverse recorded moves.
4. **04 — View Sorting History** — inspect previous operations.
5. **05 — Find Duplicates** — size-candidate filtering and SHA-256 verification with move confirmation.

## Highlights of v3.7.9

- Default **50,000-file** limit in menus 01, 02 and 05, with manual adjustments only when exceeded.
- Android progress notifications for scanning, organizing, hashing, and moving; percentages when totals are known.
- Full-storage **Proceed with Caution** path with exclusion review. `Android` and `SmartOrganizer` are protected defaults.
- Early full-root warnings for menus 01 and 02 before filename/destination configuration.
- Descriptive Settings/History folders and renumbered duplicates menu (05).

## Download

- [GitHub Releases](https://github.com/iamthelara/smartorganizer-automate/releases) — recommended versioned downloads.
- [Latest native flow: SmartOrganizer-v3.7.9.flo](release/SmartOrganizer-v3.7.9.flo) — import this file into Automate.
- [SHA-256 checksums](release/SmartOrganizer-v3.7.9-SHA256SUMS.txt)
- [v3.7.9 release notes](release/SmartOrganizer-v3.7.9-RELEASE-NOTES.md)

**v3.7.9 SHA-256:** `42fec78580c045cae13d2d2b3f050a872e6356a3099ce7cc6010552661fcfd63`; file size: 45,775 bytes. Its Git object was verified against the exact file supplied by the project owner.

## Versioning and source layout

- `release/` — named stable FLO binaries and release manifests.
- `development/flows/` — previous experimental FLO binaries, where available; **do not use for important files**.
- `source-archive/` — original SmartOrganizer patch scripts, historical launchers, documentation and builder-stage code, preserved from the former development repository, with local-toolkit path updates.
- `CHANGELOG.md` — project changes.
- `DEVELOPMENT-VERSIONS.md` — information about previous development builds.

The separate [Automate Builder](https://github.com/iamthelara/automate-builder) repository contains the complete local native codec, CLI toolkit and Windows desktop viewer. It does not host SmartOrganizer project files.

## Safety and validation

The v3.7.9 binary has been checked for the native `LAFl` signature, exact size, SHA-256 and Git object identity. **A new comprehensive Android runtime and cross-device regression run has not been independently verified.** Start with disposable files, keep backups, and test the root-storage warning, exclusions, preview, Undo and duplicate detection before processing important files.

## Credits

Native FLO tooling: [iamthelara/automate-builder](https://github.com/iamthelara/automate-builder). Original toolchain attribution is in its credits and license.

Public source visibility does not automatically grant a reuse license.
