# OPS Mindset — Technical Plan (v1.0 Free)

> **Source of truth for product scope:** [OPS-Mindset-Development-Plan.pdf](OPS-Mindset-Development-Plan.pdf) (Optimal Performance Solutions). This file turns that plan into a technical build plan. Where they differ, the PDF wins on *what* to build; this file decides *how*.
> **Content source:** *Master Your Mind, Master Your Game* (ebook), kept in `private/` (git-ignored, never shipped in the app).

## Application: OPS Mindset
Mobile app that trains the **third pillar** (mental) alongside technical/tactical and physical training. Every exercise follows **Awareness → Action → Reaction (AAR)**. Core loop (Ch. 10): Keeps & Tweaks → Performance Goals → Training Mindset in practice → Game-Day Mindset in competition → repeat.

## Confirmed Stack: Expo + React Native Firebase (mobile only)
- **App:** Expo (React Native, TypeScript), Expo Router, EAS Build + EAS Submit, development builds
- **Platforms:** iPhone, iPad, Android phones, Android tablets. **No web app.**
- **Backend:** Firebase Auth (email and Google everywhere; Apple on iOS/iPadOS), Cloud Firestore (offline persistence on disk), Cloud Functions (TypeScript), Cloud Storage (private book source; audio in v1.1), App Check, Crashlytics (no user identifiers)
- **Reminders:** `expo-notifications` **local scheduled notifications** (no server push, no push tokens)
- **Email:** Firebase "Trigger Email" extension + Resend (SMTP) for parental-consent and teen-link emails only. The app has no email opt-in or opt-out and sends no newsletters or tip emails (decided 2026-12-06).
- **AI (admin only):** OpenAI API, called only from a Cloud Function, for drafting tips from the book
- **Device lock:** `expo-local-authentication` (Face ID / Touch ID / passcode) for profile switching and the parent area
- **Payments:** none in v1.0. RevenueCat subscriptions and club codes arrive with the OPS Pro release (v1.1).
- **Source control:** private GitHub repo `guglielmo0522-bit/ops-mindset`

## Date: 2026-12-05 (cost and policy figures checked on this date)

## Identifiers
| Item | Value |
|------|-------|
| Display name | OPS Mindset |
| iOS bundle ID / Android package | `com.optimalperformancesolutions.opsmindset` (permanent once published) |
| Firebase projects | `ops-mindset-dev`, `ops-mindset-prod` |
| Owner account | optimalperformance.info@gmail.com (confirmed 2026-12-18) |
| Business | Optimal Performance Solutions LLC, 36 Brookside Place, New Rochelle, NY 10801 · 914-733-5350 |

---

## Decisions log (2026-12-05)
| # | Decision |
|---|----------|
| 1 | Parental consent method: **email plus** (confirmation email + delayed follow-up email). Valid only because child data is used internally and never disclosed to third parties. Confirm with legal review before launch. |
| 2 | Switching profiles and opening the parent area require device Face ID / Touch ID / passcode. |
| 3 | ~~Teens (13–17) have their own login but can use the app only after a parent account approves the link.~~ Replaced by decision 16: teens use the app without approval. |
| 4 | ~~When an under-13 athlete turns 13, the parent is prompted to convert the profile to a linked teen login.~~ Replaced by decision 17: family profiles stay until 18, then move to the athlete's own account. |
| 5 | AI provider for tip drafting: **OpenAI**. Model chosen at build time. |
| 6 | Crashlytics enabled with no user identifiers attached. No analytics or advertising SDKs. |
| 7 | English only; not in Apple's Kids Category (general audience with child protections); streak = any completed mental-training activity that day; admin tools live in the app and use tablet layouts on iPad. |
| 8 | v1.0 is free with no in-app purchases. The code includes a `isPro()` entitlement check (always true in v1.0) so Pro gating in v1.1 is a configuration change, not a refactor. |
| 9 | Collect the full date of birth (day, month, year) so age changes happen on the actual birthday. (Changed 2026-12-05 from month and year only.) |
| 10 | Sign-in methods at launch: email + Apple + Google on iPhone and iPad; email + Google on Android. Apple sign-in on Android (web-based, needs an Apple Services ID) is deferred until users ask for it. |
| 11 | **No email subscriptions** (2026-12-06): the app does not ask users to opt in or out of emails and sends no tip or marketing emails. OPS reaches users through in-app admin messages. Tips are an OPS Pro (v1.1) feature **in the app only**. Tip digest emails and the email distribution list are on hold. |
| 12 | **Live monthly webinars (OPS Pro, v1.1, added 2026-12-07):** Pro users register in the app for a monthly live webinar with Q&A and discussion, run in **Zoom** and joined from the app. Open to Pro adults, parents and teens (13–17, linked parent notified); under-13 athletes don't join live. Recordings go to a Pro replay library. One-tap registration with on-device reminders. |
| 13 | **One Pro release (2026-12-07):** everything after v1.0 (the former v1.1, v1.2, v1.3 and v2.0 items) ships together as **OPS Pro (v1.1)** under one subscription price. Club licenses give a club's athletes Pro through club codes. |
| 14 | **Look and feel (2026-12-07):** always the dark navy "game day" look (no light mode), matching the OPS screen preview and website colors; tabs **Home · Train · Tools · Progress · More** (Tools = Confidence Bank, Refocus Center, Pre-Game Prep, Post-Game Analysis, Performance Goals; More = profile, Commitment, switch profile, parent area, account); brand-gradient placeholders until OPS supplies licensed photos; no 30-day program in v1.0. |
| 15 | **App Store account (2026-12-17):** the iOS app is published from the developer's **individual** Apple Developer account, so the App Store shows the developer's name as the seller. The privacy policy and support details still name Optimal Performance Solutions. |
| 16 | **Teen parent approval off (2026-12-24):** COPPA covers only under-13s, so teens 13–17 sign up and use the app without a parent's approval, and an under-13 profile that turns 13 needs no approval when it moves to the teen's own login (decision 4's conversion keeps the data). This replaces the lock in decision 3. Parent linking stays in the code, switched off by `TEEN_LINK.parentApprovalRequired` (`src/constants/policy.ts`) and `teenApprovalRequired()` (`firestore.rules`); if the legal review (legal package, open question 4) requires approval, turn both back on. No optional parent link for teens in v1.0 yet. |
| 17 | **Family profiles up to 17 (2026-12-24):** at sign-up, under-13s can't create an account and must be added by a parent; 13 and older can create their own account. A parent can also add any athlete under 18 as a profile in their account, with the same email-plus consent, notice and emails as under-13s, and full parent view. When a family profile turns 18, the parent and athlete are prompted to move it to the athlete's own account, keeping the data (not built yet). This replaces decision 4's turning-13 conversion: a family profile can stay in the parent's account until 18. |
| 18 | **Game layer (2026-12-24, Alex to approve the tone):** the app should feel like a game, rewarding effort and consistency, never results or feelings. Step 1 built: Mental Reps per training action, levels Rookie → Varsity → All-Star → Captain → Elite → Legend (cosmetic, nothing locked), streaks with one rest day a week, full-screen level-up and streak-milestone celebrations with an on/off switch in More. Next: haptics and SVG gauges (one app rebuild), Progress gauge and Athlete Card, Confidence Bank vault, goal rings, Challenges as 7-day tracks with badges. No leaderboards, social comparison, paid boosts or streak-loss pressure for minors. Artwork budget to decide. |

---

## Architecture Overview

```
 iPhone / iPad / Android (Expo app)
   ├─ Firestore SDK (native, on-disk cache) ── offline reads/writes, auto-sync
   ├─ Local notifications (reminders, scheduled on device)
   ├─ Bundled content (exercises, challenges, Commitment text, cues) ── works offline
   └─ Callable Cloud Functions (need signal): consent, teen link, roles, deletion, tip drafting
                │
 ┌──────────── Firebase ────────────────────────────────────────────┐
 │ Auth · Firestore · Functions · Storage (private book text)       │
 │ Trigger Email extension → Resend (consent + link emails)         │
 │ Functions → OpenAI API (admin tip drafts only, book text only)   │
 └──────────────────────────────────────────────────────────────────┘
```

- **Frontend:** All screens. Reads and writes athlete data directly in Firestore, which works offline and syncs later. Security rules enforce who can see what.
- **Bundled content:** The six guided exercises, six commitment challenges, Mental Game Commitment, mindset cues and multi-sport examples ship inside the app as typed content files. They work offline and Alex reviews them as normal code changes. Edits ship as over-the-air updates (EAS Update); a content admin screen is on hold.
- **Cloud Functions (trusted actions):** parental consent records and emails, teen link invites and approval, granting admin roles, account and profile deletion (recursive), and generating AI tip drafts.
- **Roles:** Firebase Auth **custom claims** (`owner`, `admin`) are set only by functions. Parent, teen and adult status lives on the user document and is enforced by rules.
- **No live AI reaches athletes.** AI runs only for admins, on the book's text, and its output is saved as drafts that need approval.

### External services
| Service | Why |
|---------|-----|
| Firebase | Login, offline-capable database, server code, private file storage, crash reports |
| Expo EAS | Cloud builds and store submission for iOS and Android |
| Resend (via Firebase Trigger Email) | Sends the consent and follow-up emails required for "email plus", plus teen-link invites |
| OpenAI | Drafts tips from the book on the admin side |
| Zoom (v1.1) | Hosts the live monthly Pro webinars (video, Q&A, chat) and their cloud recordings; the app links to it |
| Google Fonts (Oswald, Barlow) | Brand fonts, bundled into the app (no network fetch) |

---

## Brand and Design System
Defined once in `src/theme/` and used by every component.

| Token | Hex | Use |
|-------|-----|-----|
| orange (primary) | `#F7901E` | Main buttons (with **navy text**, 7.6:1), active tab, streaks, key icons |
| blue (secondary) | `#4378BC` | Secondary buttons, links, selected states, charts, **Practice mode** accent (white text on blue only for buttons and bold text, 4.5:1) |
| navy | `#0F172A` | Text on orange, headers, dark-mode background, **Game-Day mode** screens |
| deepNavy | `#011627` | Dark-mode cards, splash screen |
| slate | `#8893A8` | Labels, helper text, inactive icons, dividers |
| charcoal | `#2F2927` | Secondary text (light mode) |
| black / white / offWhite | `#000000` / `#FFFFFF` / `#FAFAFA` | Text and backgrounds |
| success / error | `#2E9E5B` / `#D64545` | Goal done or Keep logged / destructive actions (warning = orange) |

- **Fonts:** Oswald for headings, buttons and navigation; Barlow for body text.
- **Theme:** always dark navy (decision 14), with navy-to-blue gradients, raised navy cards, light list rows with navy text, orange icons and pill-shaped orange buttons. The light palette stays in the code but is unused.
- **Mode looks:** Practice uses blue accents; Game-Day uses navy with orange accents.
- **Layouts:** phone first. On tablets (iPad, Android tablets, width ≥ 768) list and detail appear side by side.
- **Logo:** app icon and splash screen made from OPS's high-resolution logo (6222×6251 PNG in `private/source/`, received 2026-12-05).

---

## Accounts and Family Model

| Athlete type | Login | Parent view | Data owner in Firestore |
|---|---|---|---|
| Under 13 (or any age under 18 if the parent adds them, decision 17) | No own login. Parent signs in and picks the profile. | **Full**: journal, Bank, reflections, goals, progress, settings, export, delete, withdraw consent | Parent's account (`managedBy`) |
| 13–17 | Own login (email, Apple, Google). No parent approval (decision 16). | None while approval is off. If it is turned back on: **progress only** (streaks, goals completed, activity, settings) | Teen's account |
| 18+ | Own login, no parent link | — | Own account |

- **Age check:** a neutral date-of-birth question (day, month, year) at sign-up routes the user: under 13 to "ask a parent to set up", 13–17 to teen sign-up and parent link, 18+ to an adult account. Date of birth is stored so the app can prompt on the 13th and 18th birthdays.
- **One parent account** can hold several under-13 profiles and linked teens. A parent who is also an athlete can add an adult athlete profile for themselves.
- **Profile picker:** on a signed-in device, athletes tap their profile. Switching profiles or opening the parent area needs Face ID, Touch ID or the device passcode.
- **Transparency:** under-13 profiles show a friendly note that a parent can see their entries. Teens see exactly what their parent can and can't see.

---

## Core Features (v1.0)

### A. Onboarding and Mental Game Commitment
- Profile: sport (choose from list or type), position or role, competitive level, age band
- Short intro to the three pillars and AAR
- Read and sign the Mental Game Commitment (typed name, timestamp)
- Educational disclaimer ("not psychological or medical services")
- **Layer:** frontend, plus the athlete document in Firestore

### B. Practice vs. Game Mode (Ch. 7)
- Choose Practice or Game when starting a session. **Training Mindset** screen (blue): today's performance goals; mistakes are part of learning. **Game-Day Mindset** screen (navy and orange): no technique analysis; cues like "Less thinking, more doing" and "You've put in the work. Now go play."
- A personal reminder for each mode
- After the session, a mindset check: Did I use the right mindset? Did I switch? What triggered it? What will I do next time?
- **Data:** `sessions`

### C. Performance Goals (Ch. 4)
- Guided flow from an outcome expectation to a controllable goal, with prompts to rewrite the goal in language the athlete controls
- One tap creates a goal from a Tweak
- Mark goals as worked on after practice
- **Data:** `goals`

### D. Confidence Bank and Drainers (Ch. 6)
- Deposits in four categories (strengths and abilities, accomplishments, positive feedback, challenges overcome), plus confidence statements
- A list of Drainers, each paired with a Bank entry or statement
- **Make a Withdrawal:** pick a drainer and its paired evidence appears instantly. Works offline.
- **Data:** `bank`, `drainers`

### E. Focus and Refocus Builder (Ch. 5)
- Lists of controllables and uncontrollables, and a distractions inventory
- Refocus technique: cue word, physical reset and/or reset breath
- Rehearsal drills and reminders, plus a usage log after sessions ("Did I use it? Did it work?")
- Works offline
- **Data:** `focus` (one document), `refocusLogs`

### F. Pre-Game Mental Warm-Up (Ch. 8)
- Pre-game thoughts check: sort thoughts into helpful and unhelpful
- Choose tools (statements, Bank review, breathing, music, process goals; visualization is a v1.1 placeholder)
- Routine builder in four phases: day before, on the way, 30 minutes before, immediately before
- Guided run-through steps through each phase. Works offline.
- **Data:** `routines`

### G. Keeps & Tweaks (Ch. 9)
- Quick post-game check-in about emotions only, with no analysis
- Full reflection later, prompted by the athlete's own reflection reminder (the book suggests the next day)
- Keeps and Tweaks prompts covering effort, decisions, execution, mindset and response to challenges
- Tweak → Goal in one tap
- Follow-up after the next practice: Did I work on my goals? What progress did I make?
- Full reflection history
- **Data:** `reflections`

### H. Commitment Challenges
- Each chapter's signed commitment (Ch. 4–9) becomes a one-week challenge with daily check-ins
- **Data:** `challenges`

### K. Reminders (user-configured)
- Types: Bank review, refocus practice, pre-game warm-up, Keeps & Tweaks reflection, challenge check-ins (daily tip in v1.1)
- Schedules: daily, weekly or specific days and times
- Settings sync in Firestore. Each device schedules local notifications for the profiles used on it, and reschedules on login, profile switch or settings change.
- **Data:** `reminders`

### L. Progress Tracking (basic)
- Streak, confidence and focus check-ins over time, goals created and worked on, reflections completed, tweaks turned into goals, mindset accuracy
- Each athlete has a `summary/progress` document, the **only** athlete data a teen's parent can read


### Parent area
- Manage under-13 profiles (full view), approve and view linked teens (progress only)
- Consent status, withdraw consent, export data, delete a profile or the whole account
- **Data export (built 2026-12-08):** a JSON file opened in the share sheet (save to Files, AirDrop, or email it yourself). Parents export one child's profile or the whole account; teens and adults export their own account from More. A linked teen's data is never in a parent's export. Emailing the file waits until app email is set up.

### Admin screen (owner and admins only)
- **Owner** (Alex) grants and removes admin access. **Admins** have full content tools but can't manage admins.
- **Roles (built 2026-12-09):** the owner role goes to the account whose verified email matches `OWNER_EMAIL` (Cloud Functions setting; Alex in production) the first time it signs in. The owner adds or removes admins by email in More → Admin; removing someone signs them out everywhere. Every role change is written to `adminAuditLog`. The dev project uses a test account as owner.
- **Generate drafts:** choose count and topic. A Cloud Function sends the book text to OpenAI and saves results as `draft` tips. Never uses athlete data.
- **Review queue:** filter by topic and status; approve one, selected or all; edit, reject, re-tag; write tips by hand
- **Library view:** approved count, how many remain before repeats, topic balance
- **Change history:** who approved, edited or rejected each tip, and when
- Tips are **not shown to users in v1.0**. The library is built up ahead of Pro (v1.1), when daily tips appear in the app.
- **Users (added 2026-12-06):** owner and admins see a searchable list of registered accounts: email, account type (parent, teen, adult), sign-up date, email verified, last active, teen link status, and the number of under-13 profiles under a parent. Totals by account type and new sign-ups this week.
  - Never shown: children's names or birth dates, or any training data (journal, reflections, Bank entries).
  - **Export to CSV is owner only**, and every export is recorded in an audit log (who, when, how many rows).
  - Read through a Cloud Function (Admin SDK) that checks the role claim, so security rules keep `users/{uid}` readable only by its owner.

### N. Live monthly webinars — **v1.1, OPS Pro only** (added 2026-12-07)
A monthly live session with Alex (or a guest coach): a short talk on a mental-performance topic, then live questions and discussion.
- **Webinars tab (Pro):** upcoming sessions with title, topic, host, date and time in the user's time zone, length, and seats left (if capped). Free users see the schedule with an "Available with OPS Pro" prompt.
- **Register:** one tap. Registered users get:
  - the **Join** button, which opens Zoom (app or browser) from 15 minutes before the start;
  - **Add to calendar**;
  - on-device reminders 1 day and 15 minutes before (local notifications, like the rest of the app);
  - **Cancel registration** at any time.
- **Live discussion:** in Zoom. Attendees' cameras and microphones are off by default; questions go through Zoom Q&A and the host chooses which to answer or invites someone to speak. Chat goes to the host and panelists only. The host can remove anyone.
- **Who can join:** Pro parents, adults and teens. When a teen registers, their linked parent sees it in the parent area. Under-13 athletes don't join live; a parent can register on their own account and watch with their child. Attendees join with their first name only, no Zoom account needed.
- **Replays (Pro):** after each session the recording is added to a **Replays** library in the app with the topic and date. Everyone is told at registration and at the start of the session that it is recorded; recordings show the host's video and the questions read out, not attendees' video.
- **Join link protection:** the Zoom link and passcode are never in a public document. The app gets them from a Cloud Function only for a registered Pro user, close to start time, so links can't be shared from the schedule.
- **If Pro lapses:** upcoming registrations are cancelled, with a message, and replays lock.
- **Admin screen (owner and admins):**
  - create and edit sessions (title, topic, description, host, start time, length, optional seat cap, Zoom link and passcode);
  - publish or cancel a session (registered users get an in-app message);
  - see the registration count and list (first name and account type), and add the replay link afterwards.
  - Every publish, cancel and replay change is recorded in `adminAuditLog`.
- **Code of conduct:** shown at registration; covers respectful questions, no personal medical issues in public Q&A (with a reminder that the app isn't medical advice), and no recording by attendees.
- **Data:** `webinars`, `webinars/{id}/registrations`
- **Native module:** `expo-calendar` for Add to calendar (needs a new build)

### Admin messages (in-app notifications, added 2026-12-06)
One-way messages from OPS to app users, written in the admin screen and shown inside the app. Replaces email marketing for v1.0.
- **Compose (owner and admins):** title (up to 60 characters), message (up to 500), optional link to a page on https://optimalperformancesolutions.com, audience (everyone, parents, teens, adults), optional start and end dates. Save as draft, preview, then send.
- **What users see:** a **Messages** inbox with an unread badge, and a banner on the next app open for new messages. Parents see messages in the parent area. Under-13 athlete profiles never see admin messages.
- **Delivery:** in the app only, when it is opened (no push notifications in v1.0, matching the local-only notifications decision). Push to the lock screen can be added later; it needs push tokens and an Apple push key.
- **Manage:** list of sent messages with audience, dates and sender; edit, end early or delete. Every send is recorded in `adminAuditLog`.
- **Content rules:** no advertising aimed at children; messages that reach teens must suit a teen audience. No replies in v1.0.
- **Data:** `announcements/{id}`; each user's last-read time on `users/{uid}`.
### Account deletion (store requirement)
- In-app deletion for athletes (adult or teen) and parents (removes all profiles). A Cloud Function deletes the Auth user and all Firestore data recursively.

---

## Data Model (Firestore)

### users/{uid}
| Field | Type | Description |
|-------|------|-------------|
| email | string | Login email |
| accountType | `'parent' \| 'teen' \| 'adult'` | Set at sign-up. `parent` is an adult who manages children. |
| birthDate | string? "YYYY-MM-DD" | Teens and adults (not stored for parents unless they add an athlete profile) |
| linkedParentUid | string? | Teen only |
| linkStatus | `'none' \| 'pending' \| 'approved'` | Teen only; the app is locked until `approved` |
| createdAt | timestamp | |

### athletes/{athleteId}
One per athlete (child profile, teen or adult). All training data lives under it.
| Field | Type | Description |
|-------|------|-------------|
| kind | `'child' \| 'teen' \| 'adult'` | |
| ownerUid | string | Who may read and write: the parent (child) or the athlete's own uid |
| parentUid | string? | Teen: the linked parent (progress read only). Child: same as ownerUid. |
| displayName | string | First name or nickname |
| birthDate | string "YYYY-MM-DD" | Used for the turning-13 and turning-18 prompts |
| sport, position, level | string | From onboarding |
| commitmentSignedAt | timestamp? | Mental Game Commitment |
| practiceReminderText, gameReminderText | string | Personal mode reminders |
| consentId | string? | Child only |

**Subcollections under athletes/{athleteId}** (private; owner only):
`sessions` (mode, mindsetCheck answers, date) · `goals` (outcome, goalText, fromTweakId?, status, workedOnDates[]) · `bank` (category, text, createdAt) · `drainers` (text, pairedBankIds[]) · `focus` (controllables[], uncontrollables[], distractions[], cueWord, physicalReset, resetBreath) · `refocusLogs` (used, worked, date) · `routines` (phases{dayBefore, onTheWay, thirtyMin, immediately}: tools[], thoughtsCheck) · `reflections` (quickCheckIn emotion, keeps[], tweaks[], followUp, gameDate) · `challenges` (chapter, startedAt, checkIns[]) · `checkins` (confidence 1–5, focus 1–5, date) · `reminders` (type, schedule, time, enabled)

**athletes/{athleteId}/summary/progress** (owner writes; the owner *and* a linked teen's parent can read): streakDays, lastActiveDate, goalsCreated, goalsWorkedOn, reflectionsCompleted, tweaksToGoals, mindsetAccuracy, challengesCompleted.

### consents/{consentId}
| Field | Type | Description |
|-------|------|-------------|
| parentUid, athleteId | string | |
| method | `'email_plus'` | |
| noticeVersion | string | Version of the children's privacy notice |
| confirmationSentAt, followUpSentAt | timestamp | The two emails required by "email plus" |
| grantedAt, revokedAt | timestamp? | |

### teenLinks/{linkId}
| Field | Type | Description |
|-------|------|-------------|
| teenUid | string | |
| parentEmail | string | Invite target |
| code | string | Single-use, expires |
| status | `'pending' \| 'approved' \| 'declined' \| 'expired'` | |
| expiresAt | timestamp | |

### tips/{tipId} and tips/{tipId}/history/{eventId}
| Field | Type | Description |
|-------|------|-------------|
| text | string | |
| topic | `'confidence' \| 'focus' \| 'pressure' \| 'mistakes' \| 'preparation' \| 'reflection'` | |
| status | `'draft' \| 'approved' \| 'rejected'` | |
| source | `'ai' \| 'manual'` | |
| createdBy, approvedBy | string | uid |
| createdAt, approvedAt | timestamp | |
| history | action (`created/edited/approved/rejected/retagged`), byUid, at, before/after | |

### announcements/{announcementId}
| Field | Type | Description |
|-------|------|-------------|
| title, body | string | Up to 60 and 500 characters |
| link | string? | A page on optimalperformancesolutions.com |
| audience | `('parent' \| 'teen' \| 'adult')[]` | Account types that see it |
| status | `'draft' \| 'sent' \| 'ended'` | Only `sent` messages inside their dates are shown |
| startsAt, endsAt | timestamp? | Optional display window |
| createdBy, sentBy | string | uid |
| createdAt, sentAt | timestamp | |

Readable by signed-in users whose account type is in `audience` and only when `sent`; written by admins. `users/{uid}.messagesReadAt` (timestamp) drives the unread badge.

### webinars/{webinarId} (v1.1)
| Field | Type | Description |
|-------|------|-------------|
| title, topic, description, hostName | string | Shown in the Webinars tab |
| startsAt | timestamp | |
| durationMinutes | number | |
| seatCap | number? | Optional limit |
| registeredCount | number | Kept by a Cloud Function |
| status | `'draft' \| 'published' \| 'cancelled' \| 'completed'` | Only published and completed sessions are listed |
| replayUrl | string? | Recording link, Pro only |
| createdBy, createdAt, updatedAt | | |

**webinars/{webinarId}/private/zoom** (Cloud Functions and admins only): `joinUrl`, `passcode`. Never readable by users; the app gets them through a function that checks Pro status and registration.

**webinars/{webinarId}/registrations/{uid}**: `accountType`, `firstName`, `registeredAt`, `status` (`registered` or `cancelled`). Written through a Cloud Function (checks Pro, seat cap and age rules); readable by the registrant, admins, and a linked teen's parent.

### adminAuditLog/{eventId}
Written only by Cloud Functions; readable by the owner. Records sensitive admin actions such as user-list exports: `action`, `byUid`, `at`, `rowCount`.

### admins/{uid}
Mirror of admin role for listing in the owner screen. The real permission is the custom claim.

### Storage
`private/book/master-your-mind.txt`: extracted ebook text, readable only by Cloud Functions (rules deny all clients).

**Relationships:** a parent user owns many child athletes and approves many teen links. A teen or adult user owns one athlete. Each athlete has many entries in its subcollections. Tips are global and visible only to admins in v1.0.

---

## User Flows

### Parent sets up a child (under 13)
1. Parent signs up (18+) and chooses "Add my athlete".
2. App shows the children's privacy notice and educational disclaimer; the parent agrees.
3. Function records consent and sends the confirmation email, with the follow-up email sent automatically about 48 hours later. The child profile is created.
4. Parent hands over the device. The child taps their profile and does onboarding and the Commitment. Switching profiles needs Face ID or the passcode.

### Teen signs up (13–17)
1. Teen signs up with email, Apple or Google and enters their date of birth.
2. App asks for a parent's email. Function creates a link invite and emails the parent.
3. Parent signs in or creates an account and approves. The teen's app unlocks, and the parent sees progress only.

### The core loop
1. After a game: quick emotion check-in, then the reflection reminder fires the next day.
2. Keeps & Tweaks; tap a Tweak to create a Performance Goal.
3. Practice: open Practice mode to see today's goals, then do the mindset check afterward and mark goals worked on.
4. Game day: run the pre-game routine and open Game mode. Use Make a Withdrawal or the refocus technique as needed, all offline.
5. Streak and progress update; the cycle repeats.

### Admin drafts and approves tips
1. Admin opens the hidden Admin tab and chooses "Generate 25 drafts, topic: focus".
2. Function reads the book text, calls OpenAI and saves 25 drafts.
3. Admin edits, approves or rejects tips; each action is logged in history.

---

## Recommended File and Folder Structure
```
ops-mindset/
├── src/app/                      # Expo Router screens (SDK 58 default location)
│   ├── _layout.tsx               # Providers, theme, auth + profile gate
│   ├── (auth)/                   # Welcome, age check, sign in/up, teen link pending
│   ├── (parent)/                 # Profiles, add child, consent, teen approvals, parent views, export/delete
│   ├── profile-picker.tsx        # "Who's training?" picker (device-auth to switch)
│   ├── (onboarding)/             # Sport profile, pillars + AAR intro, Commitment
│   ├── (athlete)/(tabs)/         # Home, Train, Tools, Progress, More
│   ├── (athlete)/…               # Goals, refocus builder, routine run-through, challenges, reminders
│   └── (admin)/                  # Tip queue, generate, library, history, manage admins (owner)
├── src/
│   ├── theme/                    # Colors, fonts, spacing, light/dark, Practice/Game variants
│   ├── components/               # Buttons, cards, inputs, split-view for tablets
│   ├── content/                  # Book-derived exercises, challenges, Commitment, cues (reviewed by Alex)
│   ├── lib/firebase.ts           # React Native Firebase setup (offline persistence)
│   ├── services/                 # auth, athletes, goals, bank, reflections, reminders, admin…
│   ├── hooks/                    # useAuth, useActiveAthlete, useIsPro, useDeviceAuth…
│   ├── types/                    # Data model types (shared with functions)
│   └── utils/                    # Errors, dates/streaks, logging
├── functions/src/                # consent, teenLinks, roles, deleteAccount, generateTips, email
├── firestore.rules / storage.rules / firestore.indexes.json
├── firebase.json / .firebaserc   # dev + prod aliases, emulator config
├── app.config.ts / eas.json      # Expo config; development / preview / production builds
├── assets/                       # Icon, splash, fonts
├── private/                      # Ebook + originals (git-ignored)
├── docs/                         # PLAN.md, OPS-Mindset-Development-Plan.pdf
└── tests: __tests__/ (app, Jest) · functions/test/ · rules tests (Firebase emulator)
```

---

## Development Phases (mirrors the PDF roadmap, 16 weeks)

### Phase 1: Planning, design and content (Weeks 1–2)
- Scaffold the Expo app; Git; set up the dev Firebase project; EAS; first development builds on iPhone and Android
- Design system (`src/theme`), fonts, core components, light and dark themes, Practice and Game looks
- App icon and splash screen from the OPS logo (done 2026-12-05)
- Draft the six exercises, six challenges, cues and multi-sport examples from the book into `src/content/`; **reviewed by Alex 2026-12-17 and approved with no changes**
- Draft the privacy policy and children's privacy notice (with legal review)
- **Owner tasks:** Google Play developer account, D-U-N-S number, OpenAI API key

### Phase 2: App foundation (Weeks 3–5)
- Sign-in (email, Apple, Google), age check, parent accounts, email-plus consent, multiple child profiles, profile picker with device authentication
- Teen accounts and parent linking (invite, approval, lock until approved)
- Onboarding and the Mental Game Commitment; Home dashboard
- Reminders engine (local notifications)
- Account and profile deletion; data export
- Roles: athlete, parent, admin, owner (custom claims; bootstrap the owner account)
- Firestore security rules with emulator tests; offline persistence verified

### Phase 3: Core loop (Weeks 6–10)
- **Status 2026-12-24:** first versions of B, C, D, E, F, G and L built (sessions, goals, Confidence Bank, Refocus Center, Pre-Game Prep, Keeps & Tweaks, streaks and progress, save confirmations). After a game the app asks for emotions only; the mindset check moves to the next-day reflection. Still to do: parent views of training data, UX review items (Home built around before / during / after, drafts, undo, first-run guidance), and testing on iPhone and tablets.
- Practice and Game mode with mindset check; Performance Goals; Confidence Bank, Drainers and Make a Withdrawal
- Focus and Refocus Builder; pre-game routine builder and run-through; Keeps & Tweaks with Tweak → Goal
- Streak and progress summary; parent views (full and progress-only)
- Test each feature on phones and tablets as it's built

### Phase 4: Content, admin screen and polish (Weeks 11–12)
- **Status 2026-12-24:** Commitment Challenges built (7-day tracks, badges). Admin built and on dev: Tips (write, review, approve, reject, edit, re-tag, history, library), Users (totals, search, owner CSV export with audit log), Messages (drafts, preview, send, end, delete, audited; inbox, unread count and Home banner; never on under-13 profiles). AI tip drafting is built and deployed but waits for: OPS's OpenAI key (secret `OPENAI_API_KEY`, now "not-set"), the model name (`OPENAI_MODEL` in functions/.env) and the book text uploaded to Storage at `private/book/master-your-mind.txt`.
- Commitment challenges; progress tracking
- Admin screen: roles, OpenAI draft generation, review queue, edit, reject, re-tag, hand-written tips, library view, history
- Admin Users screen: account list and totals; owner-only CSV export, audit-logged
- Admin messages: compose, audience, schedule, Messages inbox with unread badge
- Generate the first batch of drafts; refine tablet layouts

### Phase 5: Testing and launch (Weeks 13–16)
- Beta with 30–50 Da Fonte Pro Training athletes and families via TestFlight and Google Play testing tracks
- Accessibility (contrast, Dynamic Type, screen-reader labels), bug fixes on many device sizes
- Privacy, security and COPPA review; Apple privacy labels; Google Play data-safety form and Families declarations
- Set up the production Firebase project, App Check and budget alerts; store submission; public launch
- Production Firebase project checks (learned on dev, 2026-12-06):
  - Deploy Firebase Hosting before testing auth emails, so email links carry the Web API key (empty `apiKey=` gives "The selected page mode is invalid")
  - Send Firebase Auth emails (verification, password reset) from the OPS domain, not `firebaseapp.com`: AOL and Yahoo drop the default sender
  - Set a functions container-image cleanup policy (`firebase functions:artifacts:setpolicy`)
- Decide whether an adult athlete account can later add children (today only parent accounts can; account type is fixed at sign-up)

### On hold (decided 2026-12-06)
- **Tip digest emails:** subscribe to approved tips by email (daily, weekly or monthly) with one-click unsubscribe, for Pro subscribers. Needs Resend's paid tier, OPS's postal address in every email (CAN-SPAM), and an opt-in setting in the app.
- **Content admin (on hold 2026-12-07):** moving exercises, challenges, the Commitment, cues and sport examples into the database with admin editing, drafts, preview, version history and Free/Pro tagging. Content will rarely change, so edits are made in the content files and shipped as over-the-air updates (EAS Update, no store review). Revisit if Alex wants to edit content himself often or OPS hires a content person. Estimated 2–4 weeks to build.
- **Email distribution list:** a marketing opt-in at sign-up and in settings, an owner download of opted-in users (parents, adults and teens), and an automatic sync with Alex's email software (tags such as `OPS Mindset app`, unsubscribes synced both ways). Paused in favor of in-app admin messages. If revived: confirm Alex's email tool and API access, and get legal review for marketing email to teens and to parents whose email was used for consent.

### After v1.0: OPS Pro release (v1.1, everything below ships together, one price)
Decision 13: the PDF's v1.1, v1.2, v1.3 and v2.0 items are combined into one Pro release, priced together.
- **Subscriptions:** RevenueCat; $8.99/month or $69.99/year with a 7-day trial (confirm the price now that Pro includes everything below); Free/Pro gating with advance notice
- **Daily tips** in the app, then **personalized tips** based on the athlete's goals, Drainers and reflections
- **Live monthly webinars** with Q&A and a **replay library** (feature N)
- **Audio:** 3–5 visualization tracks plus more audio (video lessons removed 2026-12-07)
- **Advanced analytics**
- **AI Performance Coach** with safety guardrails. Needs its own design for minors: which ages can use it, what data it sees, and parent visibility for teens and under-13 profiles.
- **Club licenses and coach view:** clubs buy Pro for their athletes through club codes; coaches see team progress. Needs consent design: what a coach may see (progress only, like a teen's parent), and parent consent for under-13 athletes.
- **Scale:** this is a much larger release than v1.0. Plan it as its own phased project after launch, with internal milestones, while shipping to users together.
---

## Third-Party Services and Costs
| Service | Purpose | Free tier (checked 2026-12-05) | Expected v1.0 cost |
|---------|---------|-----------|-----------|
| Firebase (Blaze plan, needed for Functions) | Auth, Firestore, Functions, Storage, Crashlytics | Firestore 50K reads / 20K writes per day; Functions 2M calls/month; Storage 5 GB | ~$0 through beta and early launch |
| Expo EAS | Builds and submission | Free plan with limited monthly builds | $0 (Starter $19/month only if faster builds are needed) |
| Resend | Consent and link emails | 3,000/month, 100/day | $0 |
| OpenAI API | Admin tip drafting | Pay per use | A few dollars per few hundred tips |
| Zoom (v1.1) | Live Pro webinars, Q&A, cloud recordings | Free plan limits meetings to 40 minutes | A paid Zoom plan on Alex's account (Pro for up to 100 attendees, or the Webinars add-on for larger audiences); check current pricing when v1.1 starts |
| Apple Developer Program | iOS publishing | — | $99/year (developer's individual account, decision 15) |
| Google Play Console | Android publishing | — | $25 one time |
| GitHub | Private repo | Free | $0 |

---

## Security, Privacy and Store Compliance
- **Authentication:** Firebase Auth. Parents and adults must verify their email before adding children. Teens are locked until their parent approves the link.
- **Authorization (rules, deny by default):**
  - Athlete data: only `ownerUid` can read or write.
  - Progress summary: the owner, plus a linked teen's `parentUid`, can read.
  - Tips: admins only.
  - User list: admins and owner only, through a Cloud Function; no child names, birth dates or training data. CSV export is owner only and logged.
- **Admin messages:** shown only to the chosen account types; never to under-13 profiles; no advertising aimed at children.
- **Webinars (v1.1):** Zoom is a third-party processor that receives attendees' first names, so the privacy policy and the store privacy labels must cover it. Join links are given only to registered Pro users through a Cloud Function. Under-13 athletes never join live sessions; teens' registrations are visible to their linked parent. Sessions are recorded with notice, and attendees' video is not recorded.
  - Consents and links: written by functions only.
  - Book text: no client access.
  - Every rule is covered by emulator tests.
- **Children (COPPA, amended rule in force since April 22, 2026):**
  - Verifiable parental consent by email plus before any child data is collected.
  - No third-party disclosure, ads or analytics.
  - Data minimization: no child email; date of birth is collected only to apply the age rules and is never shown outside the family.
  - Parents can review, export and delete, and can withdraw consent at any time.
  - Written data-retention policy.
  - **Legal review required before launch.**
- **Stores:**
  - **Google Play Families policy** applies (under-13 audience); only Families-compliant SDKs are used.
  - **Apple:** general-audience listing with child protections; age ratings match in both stores; in-app account deletion.
  - **Texas age-assurance law:** use Apple's Declared Age Range API on iOS. Verify Google's equivalent at launch.
- **Secrets:** the OpenAI key and Resend SMTP credentials live in Firebase Secret Manager. Firebase client config is public by design. `.env` and `private/` are git-ignored. App Check blocks requests that don't come from the genuine app.
- **AI:** admin-side only, receives book text only, output is always reviewed before athletes could see it (v1.1+).
- **Content safety:** educational disclaimer in onboarding, in More and in the consent flow. No crisis-line screen or emergency message in the app (removed 2026-12-08).
- **Crashlytics:** no user IDs, emails or names attached.

---

## Owner Action Items (start now; some take weeks)
1. **Google Play developer account as an organization** (Optimal Performance Solutions). It needs a free **D-U-N-S number**, which can take up to 30 days. Personal accounts created after November 2023 must run a 14-day closed test with at least 12 testers before going to production.
2. ~~Apple Developer account as the organization~~ Not needed: the app is published from the developer's individual Apple account (decision 15).
3. ~~**Logo:** high-resolution OPS logo.~~ Received 2026-12-05; the app icon and splash screen are made from it.
4. **OpenAI API key** (organization account, with a spending limit set).
5. ~~**Resend account** and DNS access~~ Done 2026-12-24: domain verified in Resend (DNS on Cloudflare, DMARC added); Trigger Email extension installed on dev, sending as OPS Mindset <noreply@optimalperformancesolutions.com> with replies to optimalperformance.info@gmail.com; mail documents deleted after 30 days. The Resend key is the `RESEND_API_KEY` secret; set it in prod before deploying the extension there.
6. **Legal review:** privacy policy, children's privacy notice, data retention policy, terms of use and the email-plus consent flow. Drafts: [legal package](https://claude.ai/artifact/6SBFf9hywqtK2hJFgNSE8X) (2026-12-08). Business name, address, phone and New York law (the LLC is a New York LLC) filled in 2026-12-18; inactive under-13 profiles are deleted after 24 months. Still open: retention for inactive accounts and consent records, arbitration or courts, the effective date, and whether parent approval is legally required for teens 13–17 (decision 16). The privacy policy must say OPS staff can see account emails and account details for support.
7. ~~**Alex reviews** the drafted exercises, challenges and cues.~~ Done 2026-12-17: approved with no changes.
8. **Before v1.1:** a paid Zoom account for the webinars, a monthly schedule and topics, and a short code of conduct for live sessions.

---

## Estimated Build Time
| Phase | Weeks |
|-------|-------|
| 1 Planning, design, content | 1–2 |
| 2 Foundation (accounts, consent, linking, reminders, roles, offline) | 3–5 |
| 3 Core loop | 6–10 |
| 4 Content, admin, polish | 11–12 |
| 5 Beta, review, launch | 13–16 |
| **Total** | **~16 weeks**, plus store review (longer for apps used by children) |
