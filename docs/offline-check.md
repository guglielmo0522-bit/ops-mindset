# Offline check (Phase 2)

Goal: the app works with no connection (locker rooms, fields, planes) and catches up when it's back.
Run this in the Simulator; repeat on the iPhone before beta.

## How to go offline
- **Simulator:** turn off the Mac's Wi-Fi (and unplug Ethernet). The Simulator shares the Mac's connection.
- **iPhone:** Control Center → Airplane Mode.
- Open the app **before** going offline. While offline, don't reload the app from Metro (it can't reach Metro either).

## What should work offline
Everything stored on the device: the profile, the Commitment, reminders, the tabs and tools.
Changes are saved on the device straight away and sent to the server when the connection returns.

| # | Step (offline) | Expected |
|---|---|---|
| 1 | Open each tab: Home, Train, Tools, Progress, More | All load; no errors or spinners that never end |
| 2 | More → My Mental Game Commitment | Shows the signed Commitment and the date |
| 3 | More → Reminders: turn one on, change its days and time | Saves instantly; the notification still fires at the new time |
| 4 | Parent: More → Switch profile → pick another athlete (Face ID or passcode) | Switches; that athlete's screens load |
| 5 | New adult account, onboarding finished offline (sign up online, then go offline before onboarding) | After signing the Commitment the app moves on to Home, not back to onboarding |
| 6 | Close the app completely (swipe it away) and reopen it, still offline | Opens signed in, on the same profile, with the same data |

## What needs a connection (should explain, not break)
Each should show: "You need an internet connection for this. Try again when you're back online."

| # | Step (offline) | Expected |
|---|---|---|
| 7 | More → Export my data (or Parent area → Export all data) | The connection message |
| 8 | Parent area → Add a child | The connection message; nothing half-created |
| 9 | Parent area → Enter a code (teen link) | The connection message |
| 10 | More → Admin → Give admin access (owner) | The connection message |
| 11 | Delete account | The connection message; the account still exists |

## Back online
| # | Step | Expected |
|---|---|---|
| 12 | Turn Wi-Fi back on, wait ~10 seconds | Nothing to do; changes from steps 3 and 5 sync on their own |
| 13 | Firebase console → Firestore → the athlete's `reminders` and the athlete record | Shows the changes made offline, with the real save times |
| 14 | Sign in to the same account on another device | Shows the reminder changes from step 3 |

## Known limits (by design)
- A device that has never been online with an account can't open it offline (nothing is stored there yet).
- Sign-in, sign-up and email verification need a connection.
- Consent, teen linking, export, roles and deletion run on the server, so they need a connection.
