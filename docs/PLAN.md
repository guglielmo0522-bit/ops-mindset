# OPS Mindset — Application Plan

## Application: OPS Mindset
Sports mental-performance app for athletes, coaches, parents, teams and organizations (Optimal Performance Solutions).

## Confirmed Stack: Option 1 — Expo + Firebase + RevenueCat + Stripe
- **App:** Expo (React Native) with Expo Router, TypeScript, EAS Build + EAS Submit, development builds (not Expo Go)
- **Backend:** Firebase Auth, Cloud Firestore, Cloud Functions (TypeScript), Cloud Storage (audio), Firebase Hosting (web), App Check, Crashlytics (native)
- **Firebase SDKs:** React Native Firebase (`@react-native-firebase/*`) on iOS/Android for on-disk offline persistence; Firebase JS SDK on web (selected via `.web.ts` platform files)
- **Push:** Expo Notifications (Expo push service), sent from Cloud Functions
- **Payments:** RevenueCat (`react-native-purchases`) for individual monthly/yearly subscriptions via Apple/Google in-app purchase; Stripe for organization licenses (web checkout + invoices)
- **Source control:** Git + private GitHub repo `ops-mindset` on the owner's personal account

## Date: 2026-12-05 (cost and regulatory figures checked on this date)

## Identifiers
| Item | Value | Note |
|------|-------|------|
| Display name | OPS Mindset | Can change later |
| iOS bundle ID | `com.optimalperformancesolutions.opsmindset` | **Permanent once published.** Lowercase confirmed 2026-12-05 (matches Android). |
| Android package | `com.optimalperformancesolutions.opsmindset` | Permanent once published |
| Firebase projects | `ops-mindset-dev`, `ops-mindset-prod` | Separate dev/prod so testing never touches real users' data |

---

## Architecture Overview

```
 iOS / Android app (Expo, RN Firebase)      Web app (Expo Router web, Firebase JS SDK)
        │  offline cache on disk                   │  coach/org dashboard + org checkout
        ▼                                          ▼
 ┌──────────────────────────── Firebase ─────────────────────────────┐
 │ Auth (email, Apple, Google, custom tokens for child logins)       │
 │ Firestore (users, orgs, teams, memberships, content, progress)    │
 │ Storage (audio files)        Hosting (web build)                  │
 │ Cloud Functions: invites, seat counting, consent, claims, push,   │
 │   Stripe webhooks, RevenueCat webhooks, child-login tokens        │
 └───────────────────────────────────────────────────────────────────┘
        ▲                         ▲                        ▲
   RevenueCat ── Apple/Google IAP │                   Stripe (org licenses)
   (individual subs, Firebase extension writes entitlements + custom claims)
```

- **Frontend (Expo):** All UI. Reads/writes Firestore directly, protected by security rules. Audio is downloaded to the device (`expo-file-system`) for offline playback and played with `expo-audio` (background playback enabled).
- **Backend (Cloud Functions):** Anything that must be trusted: granting roles, counting org seats, recording parental consent, issuing child login tokens, handling payment webhooks, sending push notifications.
- **Access control:** Firebase Auth **custom claims** (small trusted labels on the login token) carry `role`, `accountType` (adult/teen/child), org memberships, and `premium`. Security rules check these.
- **Premium access** = active RevenueCat entitlement **OR** membership in an organization with an active license. A Cloud Function computes this and sets the `premium` claim.
- **Offline:** Firestore native persistence caches data on disk; writes queue and sync when signal returns. Downloaded audio is tracked in a local index.

### External services and why
| Service | Why |
|---------|-----|
| Firebase | Auth, database, server code, file storage, hosting, crash reports in one vendor with a large free tier |
| Expo EAS | Cloud builds for iOS/Android and store submission without maintaining Xcode/Gradle pipelines |
| RevenueCat | Handles Apple/Google receipts, renewals, trials, grace periods; syncs to Firebase |
| Stripe | Organization licenses (per-seat/season), invoices, web checkout — avoids 15–30% store fees on B2B |
| Expo push service | Single API for iOS/Android notifications |

---

## Core Features

> **Launch features are TBD — the owner will provide 3–5 must-have features.** They will be added here, then the data model and phases will be extended. The features below are the **foundation** every feature depends on, and are fully specified now.

### Feature: Accounts, roles and age-appropriate sign-up
- **What:** Sign up / sign in with email, Apple, Google. Neutral age screen (birth month/year) routes users: 18+ adult, 13–17 teen, under 13 child.
- **Layer:** Frontend screens + Auth + Cloud Functions (claims) + Firestore.
- **Rules:**
  - Roles: `athlete`, `parent`, `coach`, `orgAdmin` (a user may hold several via memberships).
  - Under-13 users **cannot self-register.** A parent account creates the child profile (or approves an org invite for the child). Child signs in with a parent-managed username + PIN via a Cloud Function that issues a custom token — no child email collected.
  - Store `birthYear` and `ageBand`, not full date of birth (data minimization).
  - On iOS, use Apple's **Declared Age Range API** where available (required for Texas accounts; see Security).
- **Services:** Firebase Auth, Sign in with Apple (required by Apple if Google sign-in is offered).

### Feature: Parental consent (COPPA)
- **What:** Before any child data is collected, the parent gives verifiable consent; parent can review, export and delete the child's data, and revoke consent.
- **Layer:** Parent screens + Cloud Function `recordConsent` + `consents` collection.
- **Rules:** Store method, notice version, timestamp, and IP/device for each consent. Separate consent is required before any disclosure to third parties not integral to the service. Consent method (e.g. "text plus", knowledge-based questions, or card verification via Stripe) to be **confirmed with a lawyer** before launch.

### Feature: Organizations, teams and invites
- **What:** Org admins create an organization and teams, invite coaches/athletes/parents by link or code. Coaches see their teams' athletes.
- **Layer:** Web dashboard + app screens + Cloud Functions (`acceptInvite`, seat counting).
- **Rules:** Seats consumed only by athletes. Invite for an under-13 athlete goes to the parent, who must consent before the child joins. Coaches never see child data a parent hasn't approved sharing with the team.

### Feature: Subscriptions and licenses (paywall)
- **Individuals:** Monthly and yearly subscriptions with a free trial via RevenueCat; paywall screen; restore purchases. Children's purchases are made by the parent (Apple "Ask to Buy" / Google Family Link also apply).
- **Organizations:** Stripe Checkout (per seat, annual/seasonal) from the web dashboard; Stripe webhook → Cloud Function sets `licenseStatus`, `seatLimit`, `licenseExpiresAt`.
- **Unlock logic:** Cloud Function recomputes `premium` claim on RevenueCat events, Stripe events and membership changes.
- **Web:** Individuals on web subscribe through RevenueCat Web Billing (Stripe-backed) so one entitlement works everywhere.

### Feature: Audio content delivery (offline-capable)
- **What:** Content catalog in Firestore, audio in Storage; free vs premium items; download for offline; background playback.
- **Rules:** Storage rules allow premium files only when the `premium` claim is true. Downloads are deleted on sign-out.

### Feature: Push notifications
- **What:** Reminders and coach/team announcements via Expo Notifications.
- **Rules:** No marketing pushes to child accounts. Tokens stored per device under the user.

---

## Data Model (Firestore)

### users/{uid}
| Field | Type | Description |
|-------|------|-------------|
| displayName | string | Shown in app (children: first name or nickname only) |
| accountType | `'adult' \| 'teen' \| 'child'` | From age band |
| birthYear | number | Not full DOB |
| roles | string[] | `athlete`, `parent`, `coach`, `orgAdmin` |
| parentUids | string[] | For child/teen accounts linked to parents |
| consentStatus | `'not_required' \| 'pending' \| 'granted' \| 'revoked'` | Children only need `granted` to use the app |
| analyticsAllowed | boolean | Always false for children |
| createdAt | timestamp | |

### users/{uid}/devices/{deviceId}
| Field | Type | Description |
|-------|------|-------------|
| expoPushToken | string | Push token |
| platform | string | ios / android / web |
| updatedAt | timestamp | |

### consents/{consentId}
| Field | Type | Description |
|-------|------|-------------|
| parentUid | string | Consenting parent |
| childUid | string | Child account |
| method | string | Verification method used |
| noticeVersion | string | Version of privacy notice shown |
| scopes | string[] | e.g. `core`, `shareWithTeam:{teamId}` |
| grantedAt / revokedAt | timestamp | |

### organizations/{orgId}
| Field | Type | Description |
|-------|------|-------------|
| name | string | |
| type | string | club, school, academy, pro team |
| licenseStatus | `'none' \| 'active' \| 'past_due' \| 'expired'` | Set by Stripe webhook only |
| seatLimit / seatsUsed | number | Athlete seats |
| licenseExpiresAt | timestamp | |
| stripeCustomerId | string | Server-only field |

### organizations/{orgId}/teams/{teamId}
| Field | Type | Description |
|-------|------|-------------|
| name, sport, season | string | |
| coachUids | string[] | |

### memberships/{orgId}_{uid}
| Field | Type | Description |
|-------|------|-------------|
| orgId, uid | string | |
| role | string | orgAdmin, coach, athlete, parent |
| teamIds | string[] | |
| status | `'invited' \| 'pending_consent' \| 'active' \| 'removed'` | |

### invites/{code}
| Field | Type | Description |
|-------|------|-------------|
| orgId, teamId, role | string | |
| email | string? | Optional target (parent email for child athletes) |
| expiresAt | timestamp | |
| usedBy | string? | |

### content/{contentId}
| Field | Type | Description |
|-------|------|-------------|
| title, description | string | |
| type | `'audio'` (+ more later) | |
| storagePath | string | Path in Storage |
| durationSec | number | |
| premium | boolean | |
| minAgeBand | string | Lets content be hidden from children |
| tags | string[] | sport, skill (focus, confidence, pre-game…) |

### customers/{uid} (written by RevenueCat Firebase extension)
Subscription events and entitlements; not written by the app.

**Relationships:** a user has many memberships; an organization has many teams and memberships; a parent links to many children via `parentUids` + `consents`; content is shared by all users.

*(Feature-specific collections such as progress, journals or check-ins will be added once launch features are defined. Any child mental-health journaling will be treated as highly sensitive.)*

---

## User Flows

### Adult athlete signs up and subscribes
1. Opens app, chooses sign-up, enters birth month/year (18+).
2. App creates account; Cloud Function sets claims (`accountType: adult`, `role: athlete`).
3. User browses free content; taps premium item → paywall.
4. Purchases via Apple/Google through RevenueCat → extension writes entitlement → `premium` claim set → content unlocks.

### Parent adds an under-13 athlete
1. Parent signs up (adult), chooses "Add my child".
2. App shows the children's privacy notice; parent completes the verifiable consent step.
3. Cloud Function records consent, creates child account (no email), returns a username + PIN.
4. Child signs in on their device with username + PIN; sees age-appropriate content; analytics off.

### Organization buys a license and invites a team
1. Org admin signs up on web, creates organization and team.
2. Chooses seats and pays with Stripe Checkout.
3. Stripe webhook → Cloud Function activates license.
4. Admin shares invite link; athletes join (child athletes: parent receives invite and consents first); each active athlete gets `premium`.

### Offline session in a locker room
1. Athlete downloads a session earlier with signal.
2. In the locker room with no signal, opens app; Firestore serves cached data, audio plays from the device.
3. Progress written offline is queued and syncs automatically later.

---

## Recommended File and Folder Structure

```
ops-mindset/
├── app/                         # Expo Router screens (file = route)
│   ├── _layout.tsx              # Root layout: providers, auth gate
│   ├── (auth)/                  # Sign-in, sign-up, age screen, child login
│   ├── (app)/(tabs)/            # Main tabs for signed-in users
│   ├── (parent)/                # Child management, consent, data review
│   ├── (org)/                   # Org/team admin (primarily web)
│   └── paywall.tsx              # Subscription screen
├── src/
│   ├── lib/firebase/            # index.ts (RN Firebase) + index.web.ts (JS SDK)
│   ├── services/                # auth, users, orgs, content, purchases, audio, push
│   ├── hooks/                   # useAuth, useEntitlement, useDownloads…
│   ├── components/              # Shared UI
│   ├── types/                   # Data model types (shared with functions)
│   ├── constants/               # Theme, config
│   └── utils/                   # Errors, logging, formatting
├── functions/                   # Cloud Functions (TypeScript)
│   └── src/                     # claims, invites, consent, stripe, revenuecat, push
├── firestore.rules              # Database security rules
├── storage.rules                # File security rules
├── firestore.indexes.json
├── firebase.json / .firebaserc  # Firebase config, dev/prod aliases
├── app.config.ts                # Expo config (reads env vars)
├── eas.json                     # Build profiles: development, preview, production
├── .env.example                 # Placeholder env vars (no secrets)
├── docs/PLAN.md                 # This plan
└── __tests__/ + functions tests # Jest + Firebase emulator rule tests
```

---

## Development Phases

### Phase 1: Foundation (can start now, independent of launch features)
- Scaffold Expo app (TypeScript, Expo Router); Git init; private GitHub repo `ops-mindset`
- Create Firebase dev project; add iOS/Android/web apps; install RN Firebase + JS SDK split
- EAS setup and first iOS/Android development builds
- `.env.example`, config, ESLint/Prettier, Jest
- Data model types; Firestore and Storage security rules with emulator tests
- Auth: email, Apple, Google; age screen; claims function; child custom-token login
- Parent consent flow (method finalized with legal review)
- Orgs, teams, memberships, invites (Cloud Functions)
- RevenueCat + paywall skeleton; Stripe org checkout + webhook; `premium` claim logic
- Navigation shell with role-based routing

### Phase 2: Core Features
- **To be defined once launch features are provided.** Likely includes audio library with offline downloads and background playback.

### Phase 3: Polish
- Expo push notifications (reminders, team announcements; none marketing to children)
- Error handling, loading/empty/offline states, retry on reconnect
- Crashlytics (native) with children's identifiers excluded; accessibility pass
- Crisis-resources screen (e.g. 988 in the US) and "not medical advice" notices

### Phase 4: Launch Preparation
- Production Firebase project, App Check, budget alerts
- Privacy policy, children's privacy notice, terms; legal review (COPPA, state laws)
- App Store / Play Store listings, age ratings, data-safety forms, privacy nutrition labels
- RevenueCat products in App Store Connect and Play Console; sandbox purchase testing
- TestFlight / Play internal testing; EAS Submit

---

## Third-Party Services
| Service | Purpose | Free tier (checked 2026-12-05) | Paid cost |
|---------|---------|-----------|-----------|
| Firebase (Blaze) | Auth, Firestore, Functions, Storage, Hosting | Firestore 50K reads / 20K writes per day, 1 GiB; Functions 2M calls/mo; Storage 5 GB + 50K downloads/day | Pay as you go; est. $0–10/mo at 1K users, $30–80/mo at 10K (mostly audio egress) |
| Expo EAS | Builds and store submission | Free plan with limited low-priority builds/month | Starter $19/mo |
| RevenueCat | Individual subscriptions | Free up to $2,500 monthly tracked revenue | 1% of tracked revenue above that |
| Stripe | Org licenses, web billing | No monthly fee | 2.9% + $0.30 per US card charge |
| Apple Developer Program | iOS publishing | — | $99/year |
| Google Play Console | Android publishing | — | $25 one time |
| GitHub | Private repo | Free private repos | — |
| Expo push service | Notifications | Free | — |

---

## Security Considerations
- **Authentication:** Firebase Auth (email, Apple, Google); child accounts via server-issued custom tokens only after parental consent. Roles and premium status live in custom claims set only by Cloud Functions.
- **Authorization:** Firestore and Storage rules deny by default; every rule tested in the Firebase emulator. Org billing fields (`licenseStatus`, `stripeCustomerId`) are server-write-only.
- **Secrets:** Stripe secret key, webhook secrets and RevenueCat secret key are stored in Firebase Secret Manager (`firebase functions:secrets:set`), never in the app. Firebase client config and RevenueCat public SDK keys are public by design and go in `EXPO_PUBLIC_*` variables. `.env` is git-ignored. App Check blocks requests from non-genuine apps.
- **Children (COPPA, amended rule in force since April 22, 2026):** verifiable parental consent before collecting child data; separate consent before any non-integral third-party disclosure; no ads or third-party analytics on child accounts; data minimization (no child email, birth year only); parent can review/delete; written data-retention policy. **Legal review required before launch.**
- **State app-store age laws:** Texas's App Store Accountability Act is in effect (injunction stayed June 2026); Apple provides the Declared Age Range API and PermissionKit Significant Change API. Plan to integrate on iOS; monitor other states (e.g. Utah, Louisiana).
- **Store placement:** Ship as a general-audience app (not in Apple's Kids Category), with child accounts handled under parent control. Revisit if marketing targets primarily under-13s.
- **Mental-health data:** Not covered by HIPAA unless working with covered entities, but treat as sensitive: encrypted in transit and at rest (Firebase default), minimal access for coaches, clear disclaimers, crisis resources, no diagnosis claims.
- **Payments:** Never trust the client; entitlements only from RevenueCat/Stripe webhooks verified by signature.

---

## Estimated Build Time
| Phase | Estimate |
|-------|----------|
| Phase 1 Foundation (incl. parental consent, orgs, payments plumbing) | 4–5 weeks |
| Phase 2 Core features | 4–6 weeks (depends on features) |
| Phase 3 Polish | 2 weeks |
| Phase 4 Launch prep (store review, legal, sandbox testing) | 2–3 weeks |
| **Total to MVP** | **12–16 weeks** |

Under-13 support adds about 2 weeks versus an adults-only app, plus legal review time. **Decision (2026-12-05): child accounts ship in the initial launch**, so the legal review of the consent method must start during Phase 1 to avoid blocking store submission.
