# HandBack implementation plan

Spec: PRD.md. Review baseline: 87aa583859f0184282a3710f06552bf77606ef4d.

1. Implement version 2 data with stable person identities, validated domain commands, serialized whole-dataset persistence, and conservative legacy migration. Derive active tool status from loans rather than duplicating a pointer.
2. Build initial setup, people and inventory editing/archives, independent manual loan creation, corrections, return/undo/delete, outstanding and history views.
3. Add validated optional QR copies, calendar dates, local reminders, optional photos and user-initiated outreach.
4. Add versioned self-contained JSON backup with embedded photo assets, validation before replacement, export-first restore confirmation, and notification reconciliation.
5. Run focused checks throughout; finish full suite, TypeScript, bundle validation and separate standards/spec reviews. Commit locally on current branch. No push or publication.

Test boundaries are those specified by PRD section 10: identity and loan transitions through public domain/store operations; QR parsing/import; calendar-day and reminder scheduling; backup validation/export/restore. Use Node's built-in test runner and the existing TypeScript compiler, without adding a test framework.

The owner approved the native dependencies listed below. Physical iPhone checks, distribution and the real-data pilot are not implied by successful automated checks. Preserve unrelated untracked AGENTS.md and .DS_Store.

## Native implementation decisions

- Approved in this task: add SDK 54-compatible expo-camera, expo-image-picker, expo-file-system, expo-document-picker, expo-sharing and expo-notifications; remove expo-barcode-scanner.
- Keep AsyncStorage and one validated dataset per write. No account, backend, remote push registration or analytics.
- Photo references use `handback-photo:<filename>` under the app documents directory, resolved at runtime so a changed iOS container path does not invalidate new photos. Supported imports are JPEG, PNG and WebP; decoding is checked before accepting a restored asset.
- Native validation target: iOS 15.1+ (React Native 0.81 native minimum). Local native development builds are the initial verification/distribution route; signing/device provisioning and actual friends distribution remain unexecuted. No cloud build or new spending is authorized.
- Reminder past-time policy: omit a reminder if 9 a.m. has passed, retaining in-app due/overdue status. iOS calendar triggers use local calendar components; foreground reconciliation refreshes scheduling after device changes.
- Native API references: [Expo notifications](https://docs.expo.dev/versions/v54.0.0/sdk/notifications/), [file storage](https://docs.expo.dev/versions/v54.0.0/sdk/filesystem-legacy/), and [photo picker](https://docs.expo.dev/versions/v54.0.0/sdk/imagepicker/).

## Environment checks

- Locked dependency restore initially failed inside the restricted network sandbox; retry with approved network access succeeded.
- Expo public configuration resolves after replacing the scanner plugin.
- This Mac currently points to Command Line Tools, and `xcrun simctl` is unavailable. Native simulator and physical-iPhone execution cannot be claimed here.
- Installation audit: 34 advisories (2 critical, 16 high, 15 moderate, 1 low), including transitive shell-quote and tar. No broad upgrade or `npm audit fix` was performed. Dependency remediation is a separate approval/release gate.
- Native introspection verified camera usage copy and the absence of microphone usage and APNs entitlements. Expo's notification plugin adds APNs by default; the local-only plugin removes it. Its first position is intentional because Expo executes this entitlement mod after the later registered mod.

- Native app identifier: `com.jasoncjordan.handback`, configured locally only; no Apple identifier registration or signing changes have been made.
- Portable backup schema: `{version: 1, kind: "handback-backup", state: <v2 state>, assets: {<tool ID>: {base64, mimeType}}}`. In the backup, tool photos use `asset:<tool ID>`; staged local photos use generated app-relative filenames. Limits: 10 MiB per photo, 50 MiB total photos, 100 MiB JSON. New photo selections enforce the total export budget.

## Acceptance coverage

| PRD area | Implementation boundary | Remaining native verification |
| --- | --- | --- |
| FR-01–FR-04 | Stable profile/people/tool IDs; domain commands; serialized repository; manual forms, active/history screens, corrections and archive/return/undo/delete | Real-device restart, same-name comprehension, return conflicts and updates |
| FR-05 | Strict v2 QR codec and atomic import; owner sharing and borrower review | Two-iPhone scanning, denied camera access, repeat scans after local edits/returns |
| FR-06–FR-07 | Calendar-day helpers, desired reminder plan, queued notification reconciliation, native share sheet | Permission paths, local 9 a.m. delivery/time-zone changes, share cancellation |
| FR-08 | Self-contained JSON backup, asset validation/staging, single replacement after confirmation, reminder reconciliation | Files export/restore with real photos, cancellation, invalid file and interrupted write paths |

Expo's offline compatibility check flags the baseline AsyncStorage 3.0.2 against SDK 54's recommended 2.2.0. The existing major version was retained; no storage downgrade was authorized. Verify the native development build before selecting any dependency migration. This is one reason the README does not promise Expo Go compatibility.

The implementation covers the source work for M1–M3. Those milestones are not signed off for real data until physical-device checks pass. M4's 30-day pilot and M5 public-release preparation have not been performed.

## Verification and review

- Final automated suite: 28 tests passed across domain/persistence, QR/backup/calendar dates, notification scheduling and restore orchestration.
- TypeScript (`npm run typecheck`), native entitlement assertions (`npm run check:config`) and `git diff --check` passed.
- iOS production Hermes export succeeded with 1,317 modules. This validates bundling, not a signed native app or device behavior.
- Calendar/migration and transfer tests also passed under Pacific/Kiritimati and America/Los_Angeles. Legacy timestamps are interpreted as local calendar dates; raw legacy data is retained.
- Independent standards review identified read-error handling, duplicate due-date text and repeated restore orchestration. All three were fixed and the reviewer confirmed resolution. Restore tests distinguish successful data replacement from notification failure and preserve previous records after write failure.
- Additional review fixes preserve form drafts when creating people, use one people-picker modal with keyboard avoidance, explain ownership conflicts when undoing a return, and avoid implying remote availability for other people's tools.
- Implementation is committed locally on `main`; no push, publication, device provisioning or pilot invitation was performed. At implementation closeout, the unrelated root `AGENTS.md` was still untracked.

Independent spec review found three source issues: completed loans could generate active QR copies, new borrowed tools could default to the local owner, and repeated legacy names could merge unrelated people. Completed-loan QR encoding now rejects and the sharing action is hidden; the borrowed-tool form requires an explicitly selected other owner; and migration rejects repeated independent nonlocal names while retaining the original data. QR and legacy migration regression tests were observed failing before their fixes and passing afterward. The conservative migration can require manual recovery even when repeated names happen to represent one person, because v1 has no evidence to distinguish that case.

Review closeout: standards 3 findings resolved; spec 3 findings resolved. Each reviewer rechecked the corresponding fixes and reported no residual source issue in those changes. Device and release gates above remain open.

2026-10-05 skills setup: Commit `4c62ff3` added root `AGENTS.md` to version control and created the engineering skills configuration under `docs/agents/`.

## 2026-12-01 native simulator build

Built HandBack for the iOS 27.2 iPhone Duo simulator with Xcode 27.2 and CocoaPods 1.17.0. Xcode initially rejected the deployment targets of the AsyncStorage and RNSVG resource bundles. `app/simulator.xcconfig` applies the app’s existing iOS 15.1 minimum to simulator builds. Xcode reported 15.1 for both resource targets.

The first Release build quit on launch because UIKit requires apps linked against the iOS 27 SDK to use the scene lifecycle. The `withWindowScene` Expo config plugin registers a single window scene and starts React Native in its window. Build 2 opened the welcome screen and initialized local storage on a fresh simulator profile.

On build 2, selected a striped test image from iOS Photos and saved an outstanding loan of **Upgrade Test Drill** from **Test Owner** to **Test Neighbor**. Installed build 3 directly over build 2 with `simctl install` and relaunched. Both were arm64 Release builds of `com.jasoncjordan.handback` version `1.0.0`, with identical embedded JavaScript. The update changed the native build number and gave the app a new data-container path.

Read `handback.state.v2` and the photo referenced by the tool from the installed app’s data container before and after the update. The full serialized state matched byte for byte, including the loan, tool, owner and borrower IDs. The app-relative photo path resolved in the new container, and the 3,378-byte PNG retained SHA-256 `76f64f0c304b9f43e724a7b1b50d0881f3801137b5068d4969c266d13b60acf1`. This exercise covers simulator update persistence with the current v2 schema. Physical-device testing and future schema migrations remain separate checks.

The post-update XCTest detected the three fixture colors on the tool detail screen, opened the active loan, and verified the outstanding status and both names. A separate tap on the top-right Edit action opened Control Center on the folded iPhone Duo simulator. Check the header’s safe-area layout on that display before a device pilot.

## 2026-12-01 one-pass loan entry and QR review

Saving a tool from a lend or borrow draft returns its ID to the same loan form. That form keeps its borrower, due date, and reminder. On the iPhone Duo simulator, the lending form selected the new socket set and the borrowing form selected the new level with its owner. The initial XCTest typing step stopped after the first character, so both entries were completed through the simulator UI. A second XCTest reopened both outstanding loans in the final Release build and verified their lending and borrowing roles.

The scan review offers **I already recorded this** when an outstanding borrowed entry is eligible. The borrower chooses the specific record. An optional `qrSource` on that loan stores the lender’s loan, tool, and owner IDs. Repeat scans resolve to the local loan after edits, return, or backup restore. Existing v2 snapshots and the public QR format remain compatible.

All 35 project tests, TypeScript, and the native configuration check passed. A separate screen test fed an encoded lender QR into the camera callback, selected between two same-name records, and reopened the chosen loan after a return. Live camera acquisition between two iPhones remains a pilot check.

## 2026-12-01 outstanding loans and returns

The home screen groups outstanding loans under **I lent** and **I borrowed** before the tool inventory. Each group displays its full count, previews up to two records, and offers the corresponding **Lend a tool** or **Borrow a tool** action. **All outstanding loans**, **History**, and **Scan QR** are accessible above the inventory.

Home and Loans share the same list rows and ordering. A row identifies the tool and the borrower or lender and opens the loan by its local ID. Outstanding loans sort by earliest due date, with undated loans last. History shows the return date and sorts the most recent returns first.

An outstanding loan has a return card with **Mark returned** and the tool’s saved photo or notes when available. Confirming the return records the local calendar day, moves the loan to history, and reconciles its reminder. The completed loan shows the return date and offers **Undo return**.

The shared screen layouts now respect the system’s left and right safe-area insets. The folded iPhone Duo uses the right inset for its vertical status bar, which had covered the home screen’s Settings and Lend a tool actions.

All 36 project tests, TypeScript and the native configuration check passed. The loan-list test covers due-date ordering in both roles, each tool’s borrower or lender, and return-date ordering in history. A separate screen check exercised overdue, on-time and undated loans, duplicate names, empty groups, and all combinations of saved photo and notes.

On the folded iPhone Duo simulator, two UI tests passed on Release build 6. One opened the drill from **I lent**, detected the saved photo, confirmed the return, read its date in **History**, and undid it. The home counts returned to two lent and one borrowed. The complete stored loan data and photo bytes matched the pre-update snapshot. The other test tapped **Settings** and **Lend a tool** from home and verified both destinations opened.

## 2026-12-01 friends pilot preparation

Jason chose to prepare the [friends pilot kit](README.md#running-the-30-day-friends-pilot) for a future start. Xcode listed only simulators on the Mac mini. Physical-iPhone verification and a distribution route for the full 30 days are still open. The pilot start date and real-world results are unrecorded. The three simulator loans above are test fixtures and contribute nothing to the pilot counts.
