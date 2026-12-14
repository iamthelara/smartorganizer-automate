# SmartOrganizer v3.7.9 — Release Notes

Released as stable at the project owner's request on 14 December 2026.

## What's new
- Five numbered menu actions (01–05).
- Support for default 50,000-file scans in 01, 02 and 05 with overflow-only user limit editor.
- Progress notifications during scanning, hashing, planning, moving and duplicate processing.
- Full-root Proceed with Caution workflow with protected Android and SmartOrganizer exclusions.
- Immediate warning on full-root source selection in 01 and 02.
- Existing SHA-256 duplicate verification, move preview, Undo and history preserved by the patch design.

## Install
1. Download `SmartOrganizer-v3.7.9.flo`.
2. Import it in LlamaLab Automate.
3. Allow required storage/notification permissions.
4. Test with disposable files first.

## Verification
- Exact owner-supplied native binary: **45,775 bytes**.
- SHA-256: `42fec78580c045cae13d2d2b3f050a872e6356a3099ce7cc6010552661fcfd63`.
- Native file header: `LAFl`.
- Git blob SHA-1: `5a3eea8b3276705150b929d2e867877aa7095c89`.

**Caution:** A full on-device regression, interruption-safe Undo audit, and cross-device storage/permission verification have not been independently completed. Project-owner stable designation is not a certification of those tests.
