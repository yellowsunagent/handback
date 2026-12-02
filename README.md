# HandBack

An iOS-first, local tool-loan tracker. Record what you lent or borrowed without an account or another person's participation. Each phone maintains its own records; QR codes transfer an initial copy, and later changes never synchronize.

## Development

```bash
cd app
npm ci
npm run typecheck
npm test
npm run check:config
npm start
```

Use Node 22.18+ (or Node 24+) for the built-in TypeScript test runner. The app uses Expo SDK 54 and React Native 0.81. The native minimum is iOS 15.1. Check on physical iPhones before relying on real data.

To compile and install the native app on an iPhone simulator, install full Xcode, a compatible iOS simulator runtime, and CocoaPods. From `app/`, run `npm run ios -- --device` and select the simulator. If the Mac uses Command Line Tools as its default developer directory, prefix the command with `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`. For a standalone build with bundled JavaScript, add `--configuration Release`. The `ios` script sets the app’s iOS 15.1 minimum for simulator builds so Xcode 27 can also compile the AsyncStorage and SVG resource bundles. Physical iPhones require local signing.

A current Expo Go installation is not a verified distribution method for this SDK and dependency set. No hosted build, paid developer account, external upload, TestFlight distribution, or App Store publication has been performed or authorized by this implementation.

## Manual-first walkthrough

1. Enter your display name on first launch.
2. Under **I lent**, tap **Lend a tool**. Choose one from your inventory or tap **Add a new tool**. You can add a photo or notes to help identify what needs to come back. Saving the tool returns you to the loan form with that tool selected.
3. Select or add a borrower, optionally enter a due date, and tap **Save loan**. The loan is outstanding immediately, even if the borrower has no app.
4. Under **I borrowed**, tap **Borrow a tool**. Choose someone else’s tool or add one and select its owner. Tap **Save loan** to record the borrow.
5. Return home. **I lent** and **I borrowed** each show a total count and up to two outstanding loans above the inventory. Each row names the tool and the other person. The earliest overdue date comes first, followed by the remaining due dates in order, then loans without a due date. Tap **All outstanding loans** to see every row.
6. Open a row to see that loan. **Edit loan** lets you correct it. For an outstanding loan you lent, **Show QR copy** lets the borrower use **Scan QR** and **Save a copy** on their phone. If they already entered the loan, they can tap **I already recorded this** and choose their outstanding entry using the owner, notes, and dates. Future scans open the same record, including any local edits or return.
7. When the tool comes back, check the photo or notes under **Return details** if available. Tap **Mark returned** and confirm. From home, **History** lists completed loans by return date, newest first. Open an entry and tap **Undo return** if you marked it by mistake. Another active loan for the tool prevents undo.
8. In Settings, export a backup through the share sheet. Choose a destination such as Files. Restore validates and previews a chosen backup, offers export of current data, then requires explicit replacement confirmation.

People with the same name remain distinct. Use their distinguishing notes to tell them apart. Changing your name does not change identity. Archiving hides records from future selection while retaining readable history. The app never imports contacts.

## Data and recovery

State format 2 stores a local profile ID, people, tools, and loans. Active tool status is derived from loans. Writes are serialized and replace one validated JSON snapshot, so a loan and its tool do not require separate writes. Failed reads show an error rather than resetting data.

Legacy timestamp dates become calendar days in the device’s local time zone at migration. Legacy name-based data is migrated conservatively: the original version 1 storage is retained, and ambiguous ownership, repeated nonlocal names across independent records, or inconsistent records block migration instead of guessing. Preserve the installation when migration fails; do not delete app storage to work around an error.

Backups are versioned, self-contained JSON containing state and embedded base64 photo assets. Photos support JPEG, PNG, and WebP, up to 10 MiB each and 50 MiB total; the picker enforces the total so new records remain exportable. No remote service or ZIP dependency is required. Import validates the format, identities, relationships, dates, active-loan constraints, and asset references before staging photos. Replacement is a single state write after confirmation. Photos copied during staging do not overwrite current photos. Backup merging and automatic recovery are outside scope. Export may contain private notes and photos; choose its destination yourself. Canceling the system share sheet does not mean a backup was saved.

## Dates and reminders

Loan dates are calendar days (`YYYY-MM-DD`), displayed without converting them to UTC timestamps. Due day is still “due”; overdue begins the next local calendar day. Undated loans have neither overdue status nor a due reminder.

Optional local reminders are scheduled at 9 a.m. on the due day. If that time has passed, no catch-up notification is sent. iOS uses a calendar trigger without a fixed time-zone override; schedules are also reconciled when the app returns to the foreground, after changes, and after restore. Returning or deleting cancels reminders, and undo rebuilds the applicable schedule. Permission denial leaves tracking available. Notification failures are reported separately from committed records and can be retried. Device delivery and time-zone changes still require physical-iPhone verification.

## Verification and pilot gates

See [PRD.md](PRD.md) for the acceptance criteria and [IMPLEMENTATION.md](IMPLEMENTATION.md) for the implementation record and actual check results. Automated tests exercise public state, persistence, transfer, date, reminder, and backup boundaries. They do not establish successful native device behavior.

Before the real-data pilot, complete every physical-iPhone scenario in PRD section 10, including two-device QR, denied permissions, restart/update preservation, share cancellation, and photo backup restoration. The 30-day friends pilot and public release preparation remain separate milestones. Collect pilot counts and feedback manually; there is no analytics service.

## Running the 30-day friends pilot

Use a private working copy of the [Excel pilot scorecard](<docs/pilot/HandBack Pilot Scorecard.xlsx>). Keep the template blank. If you save a working copy inside this checkout, use `outputs/local/friends-pilot/`, which Git ignores. Use participant codes such as `P01` and handoff codes such as `H01`. The scorecard only needs codes and short observations. Names, contacts, photos and phone backups can stay with their owners.

**Kickoff.** Once the [physical-iPhone checks](PRD.md#10-verification-plan) pass and friends have an install that can receive updates throughout the pilot, record the actual start date. Day 30 is 29 calendar days later. Jason can use this invitation when the build is ready.

> I’m trying HandBack with friends for 30 days. The next time you actually lend or borrow a tool, try recording it. Only one of you needs the app. I’d like to check in briefly about what you recorded and anything you skipped. Want to try it?

**At each check-in.** A short check-in after the first week, around the midpoint and on day 30 is a practical starting cadence. Include people who have logged nothing.

1. Ask which real handoffs they saved since the last check-in. Count exchanges that took place during the pilot and credit the people who saved them during those 30 days. Use one code for the same physical loan across both phones. A lender and borrower who each save it are two recorders and one handoff. A rescan, edit, return or undo adds no handoff. Lending the same tool again after its return is a new handoff. Set an uncertain match aside until you can resolve it.
2. Before offering a hint, ask **“Using HandBack, which of your tools are still out, and who has them? Which borrowed tools do you still need to return?”** Let the tester navigate. Compare the answer with what they know is actually outstanding. An accurate “none” counts. Record where they needed help or where an unlogged loan made the app’s answer incomplete. If you didn’t observe a task, leave it unassessed.
3. Ask **“What was the last tool you lent or borrowed that you didn’t put in HandBack, and why?”** Capture the reason in their words. Distinguish having no occasion to exchange tools from choosing to skip an actual handoff.

**On day 30.** Compare the counts with the [agreed targets](PRD.md#3-success-criteria) of five people recording, ten distinct handoffs and three people recording a second distinct loan. For comprehension, the scorecard uses each tester’s first assessed answer in each direction and shows how many testers were assessed. Later attempts stay in the check-in log.

Use one observed example to choose the next step. If people repeatedly start and abandon entry, retest the step where they stopped. If people can log a loan but lose track of returns, retest finding and returning a tool. If few real exchanges took place, record that limitation before choosing a feature. Record the decision, its evidence, and what would show an improvement.
