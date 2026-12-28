# JR OS · Business Compliance

## Owner workflow

Open **Business Compliance** from the owner/admin desktop sidebar or the mobile Home / More menu. The new workspace links to canonical Jobs, Certificates, Test Equipment, RAMS and Completion Packs; it does not duplicate the main job or certificate databases. The signed business forms are separate internal documents, not official electrical certificates.

1. Open **My paperwork**. The six pre-written policies and standard management drafts are presented as direct links at the top. The owner/account settings can supply existing business name and owner name, where configured. Enter any missing contact details once and choose **Apply details to all drafts**; a proposed annual policy review date is filled automatically. Import the private prepared JSON pack on this screen to add original evidence and prefilled drafts without overwriting edited or signed records. Open **Signature & backup** and draw or upload your own cropped PNG/JPEG. This reusable image never ships in source or a remote database.
2. Review and update the supplied policy drafts before adoption. Select an existing job and choose **Prepare job paperwork** for RAMS, isolation and completion drafts; actual recorded client, job and site details are reused. Attach supporting evidence. Draft or proposed review dates may be filled automatically; event, test, training and actual insurance/registration renewal dates must be entered from real evidence.
3. After review, explicitly confirm the declaration and click **Sign & date**. The signer, handwritten image, current local date, UTC timestamp, canonical job label and attached evidence references are captured. This is a local electronic confirmation, not a cryptographically verified digital signature. The version is locked in the application; the next revision retains the signed snapshot. Use Print / Save PDF and preserve the file securely.
4. Use the assessment checklist to organise evidence, not to determine scheme approval or legal compliance. Confirm current requirements with the scheme provider. Keep original qualifications, insurance, calibration evidence, and official certificates.
5. Export a backup regularly. Files and signed versions are sensitive. Backups omit the active reusable signature but include signed snapshots and attached documents. Transfer a backup manually to another browser, restore it, and re-enrol your own signature.
6. To move from JR Business Desk, import its JSON backup. Import creates working drafts with completion checks and signatures reset, retains the original source backup as an evidence attachment, and requires re-linking jobs; original credentials and signed evidence may also be attached individually.

## Security and limitations

Owner/admin records use device-local IndexedDB scoped to organisation and user. Unauthenticated migration mode is denied; local-only mode is a separate device workspace. No records, signature image, or attachments are synced to Supabase. Storage is not application-encrypted and is accessible to the browser profile and same-origin application code. Clear browser data only after securing an export. Sign-out or a different account does not open another account's workspace through the UI. This is not a replacement for hardened server-side access controls, immutable audit logs, or legally compliant document retention. A compare-and-set revision protects against silent multi-tab overwrite; save errors are visible and working copies can be exported. Attachments up to 25 MB per file; storage quota depends on browser and device. Use normal browser Print / Save PDF for PDF output.

Company and personal evidence from the source pack have **not** been included in the public repository. Only generic form structures and policy drafts are bundled. Existing electrical certificate signing remains unchanged. No scheme approval, test results, adoption dates, insurance coverage or legal notification is inferred.

## Verification
Run `node --test tests/business-compliance.test.mjs` for deterministic record lifecycle tests. Run the repository's lint, typecheck, and production build in its usual configured development / CI environment. Test owner/admin and denied-role navigation, native file picker or drop, autosave, multi-tab conflict, backup/restore, signature enrollment and browser printing before a production release.

## Dependency maintenance
The existing security audit blocker was addressed with targeted updates to Next.js, minimatch compatibility, cross-spawn and semver, without disabling audit checks. The regenerated lockfile was installed and audited locally; full repository CI and Netlify build must still pass before production release.
