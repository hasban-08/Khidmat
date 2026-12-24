# Khidmat Connect

A React + TypeScript + Vite community welfare application using Firebase Authentication and Cloud Firestore. The ZIP contains the complete source. Redesigned in compact white, charcoal and blue with a split navigation rail, line-separated feed, activity sidebar and consistent landing/auth screens. Authentication, email verification, and profile completion are separate steps. Live Firebase still needs your actual project config and has not been end-to-end tested.

## Quick start
1. Install Node.js 20.19+ or 22.12+.
2. Extract this project. In its folder:
   ```bash
   npm ci
   npm run dev
   ```
3. Open the URL printed by Vite (usually http://localhost:5173). Use **Explore the demo** on the public home or visit /demo to test the application without Firebase. Demo data is fictional, stored in your browser's localStorage, and never written to Firebase. Demo role includes administrator controls deliberately.
4. To use real accounts, copy .env.example to .env, copy your Firebase Web app configuration, enable Email/Password and Google in Authentication, and use your project's default Cloud Firestore database. Publish the included firestore.rules in the Firestore Rules tab. Add localhost and your deployment host to Authorized domains. Restart Vite after changing .env.
5. Sign up with a real email. Firebase sends a verification link. Open it, return to the app, then click **I have verified my email** (the app also rechecks on window focus). If needed, resend the email. Google accounts whose Firebase email is verified can skip this screen. After verification, complete /complete-profile with name, role, neighbourhood, phone, CNIC and address. A batch writes the public and private records atomically. The dashboard is accessible only when both records exist. Existing users without a private profile must complete this step too.
   - Public profile: display name, community role, neighbourhood, bio, status. Visible to verified members with completed profiles.
   - Private profile: phone, formatted 13-digit CNIC and full address in communityPrivateProfiles/{uid}, owner-only reads/writes via Firestore rules. It is not displayed in directories or admin tables. Firebase project operators with privileged console access can still access database data. This is format validation, not NADRA identity verification. For real public deployment, collect CNIC only if truly necessary, obtain informed consent, implement retention/deletion and review Pakistan privacy obligations. Do not enter real sensitive information in demos.
   - If a verification email fails to send, resend from /verify-email. If Firestore is unavailable or refuses access, verification/auth remains independent and profile setup can retry after configuration is fixed. Never change Firestore to open read/write rules.
   - A 400 from signInWithPassword may indicate invalid credentials or a disabled/misconfigured provider; check the actual Firebase error code. A 404 on Firestore calls can indicate a missing database or incorrect project config. Use the same project's Web App values, default database, and published rules.
6. For a trusted administrator, use Firebase Console > Firestore > Start collection: communityAdmins. Create a document with ID equal to that user's Firebase Authentication UID and add Boolean field enabled = true. Reload the app. Never let a client write this collection. Admin can change community roles and suspend/restore community profiles, and hide/restore posts. Suspension disables posting and initiating connections; it does not disable the Firebase Auth account. Admin management is limited to loaded community profiles (not the Firebase Auth directory).
7. Run `npm run build` to compile and bundle. Vercel: use Vite preset, output dist, configure VITE_FIREBASE_* variables, authorize domain; included vercel.json handles SPA routes.

## Included pages and features
- /dashboard community feed: filter requests/donations/updates; category, status and text search; recent loaded activity and volunteer suggestions.
- /dashboard/matches: transparent, rule-based donation matching. Same category = 60, same neighbourhood = 30, urgent offer = 10. No paid AI service. Only open requests from current user and open donation offers qualify.
- /dashboard/members and /dashboard/volunteers: directory with name/area/bio search and connection requests.
- /dashboard/connections: accept/decline requests, cancel pending requests, disconnect.
- /dashboard/my-posts and /dashboard/saved: edit own post, complete/reopen, locally bookmark per account.
- /dashboard/profile: community identity and preferences (role selected at registration and changed only by administrators).
- /dashboard/admin: authorized profile status/role management and post visibility moderation.
- Create posts and reply, optional HTTPS image URLs; actual image uploads are intentionally not included. No Firebase Storage or paid APIs.
- / is the public landing page. /demo routes mirror dashboard routes with independent fictional data and no authentication requirement; /login, /signup, /forgot-password use Firebase auth. /verify-email and /complete-profile enforce the onboarding sequence. Profile includes private fields and password reset controls.

## Source files
- src/community/CommunityApp.tsx — layout, nav, routes, dashboard, dialogs
- src/community/Feed.tsx — posts, filters, replies, smart suggestions
- src/community/People.tsx — directory, networking, admin tables
- src/community/Forms.tsx — validated post/profile forms
- src/community/store.ts — realtime Firestore subscriptions and writes; independent local demo
- src/community/types.ts / demo.ts — types and demo data
- src/community/ui.tsx / community.css — accessible components and responsive styles
- src/components/BlurText.tsx — original React Bits component (license included); src/components/Brand.tsx — auth branding
- src/lib/firebase.ts / auth.ts / context/AuthContext.tsx — original Firebase auth integration
- firestore.rules — database permissions
- package-lock.json — reproducible dependencies

## Important production considerations
This is a polished, working foundation, not a fully audited production release. The app bounds live reads to 100 posts, 250 profiles and replies, and 100 connection records per user to reduce quota consumption. There is no pagination, so results/statistics reflect loaded records rather than total records. Bookmarks are device-local; they do not sync. Hidden posts are restricted to their author and administrators; replies remain readable by signed-in users, so never post sensitive information. A trusted backend should implement full content removal and abuse handling. Admin cannot disable Firebase Authentication accounts; this needs an Admin SDK with trusted authorization. Rule validation, quota/rate limiting, content abuse controls, image moderation, accessibility review and Firebase emulator/integration tests are recommended before a public release. Firebase Spark free plan subject to applicable limits. No paid services are required by the code. No real Firebase credentials included.

## References
Original auth flow adapted from https://github.com/hasban-08/firebaseproject/blob/master/src/pages/Login.jsx. The authentication interface is now redesigned. React Bits BlurText component from https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/TextAnimations/BlurText/BlurText.tsx; see REACT-BITS-LICENSE.md.

## Design assets
- Retained optional React Bits GradientText component (not used in the new minimal UI; BlurText is active on the landing page): https://reactbits.dev/text-animations/gradient-text and https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/TextAnimations/GradientText/GradientText.tsx ; same included React Bits license.
- Local stock photograph: Julia M Cameron, [People Preparing Food Packs](https://www.pexels.com/photo/people-preparing-food-packs-6995247/), Pexels license. Illustrative stock photography, not actual Khidmat participants.
- Self-hosted Manrope and DM Sans variable fonts (SIL Open Font License; see public/fonts/).

## QA
Build and browser demo checks are performed independently of live Firebase. Firebase login, email delivery, Google popup, private profile writes and Firestore rules need testing with your configured project (no credentials included). The sign-in page intentionally disables actions when required config is missing.

### Firebase acceptance checklist (run on a test project)
1. Enable Email/Password, create the default Firestore database, publish the rules, and set .env.
2. Register with a new email. Confirm the verification page appears, and entering /dashboard or /complete-profile directly redirects to verification.
3. Open the Firebase email link, return, and click the verification button. The profile form must appear, not the feed.
4. Try an invalid phone/CNIC/address; saving should be blocked. With approved test values, finish the profile; the feed should load, even after refresh.
5. Sign out, sign in again; confirmed complete users should go directly to dashboard.
6. Check that a separate verified member cannot read another user's communityPrivateProfiles document; non-admins cannot change role/status.
7. Test reset password and, if enabled, Google sign-in. Test both a new and existing account. The app checks Firebase's email_verified flag; it does not perform CNIC identity verification.

## Giving and Rescue (hackathon edition)
The original compact white, black and blue UI is preserved; the duplicate icon-only navigation rail has been removed. New labelled-sidebar routes:
- /dashboard/giving: Sadqa, Zakat and ration offers/anonymous needs.
- /dashboard/food-rescue: safe, untouched prepared meals with a conservative one-hour pickup deadline from preparation. Donor attests handling, but a timer is not evidence that food is safe. Volunteers check storage, packaging and allergens and reject unsafe food. Guidance reference: https://www.foodsafety.gov/keep-food-safe/foodkeeper-app and https://ask.fsis.usda.gov/article/What-do-I-do-with-hot-take-out-food-if-I-dont-plan-to-eat-right-away
- /dashboard/reuse: reusable clothes, books, equipment and household resources.
- /dashboard/rescue-matches: deterministic exact-category/quantity matching (60 points plus 30 same area plus 10 urgent); split larger offers into separate listings to meet different quantities. No AI API.
- /dashboard/my-assistance: offers, needs and volunteer assignments.
- /dashboard/review: admin review and independent confirmation. Zakat approval requires appropriate eligibility review by a qualified reviewer; the app does not determine religious eligibility.
- /dashboard/impact: independently confirmed offers summed once (meal count, items, ration packs, pledged PKR confirmed as delivered); unique-family counts are not inferred. Statistics are limited to the 200 loaded listings.
- /demo/... mirrors the live routes with fictional local data. Use the **Preview as** selector to switch between demo admin, volunteer and member; these demo identities do not affect Firebase.
- React Bits BlurText is actively used on the home heading with reduced-motion fallback; theme remains flat and simple.

### Workflow and limitations
1. A member or volunteer can create an anonymous request on behalf of an offline family with consent. Never include beneficiary name, phone, CNIC, exact address, photos or sensitive circumstances in listing text. Contact and delivery coordination happen independently via the existing community network, not by publishing private addresses.
2. An independent admin reviews needs before they go public. Donors publish offers; money amounts are pledges, not payments or bank transfers handled by Khidmat.
3. Compatible open listings trigger in-app suggestions. Either donor or request reporter sends an invitation; the other accepts or declines. Acceptance atomically reserves both records and opens private chat. Optional: an active volunteer can take the match or admin can assign one. The donor may also deliver directly.
4. The direct donor or assigned volunteer reports real delivery; request reporter or independent admin confirms, excluding assigned volunteer and donor. A connected or reserved assignment can be released by participants/admin. Food offer expires before reservation/delivery reporting if its deadline passes.
5. Only independently confirmed offers contribute to impact. Confirmation is a human attestation, not independently audited physical proof. No payment gateway, automatic bank transfers, live GPS, or formal identity verification.
6. Public listings are anonymous; pending and declined listings are visible to the author and authorized admin in live Firestore. Free Spark plan quotas apply. Live Firebase testing requires your project credentials and must be completed before public release.

### Deploy to Firebase Hosting (Spark, not App Hosting)
Copy your project .env into this project before building. Keep it out of Git. Enable Email/Password (and Google if needed), create the default Firestore database, and use the Firebase CLI:
```sh
npm ci
npm run build
firebase login
firebase deploy --only hosting,firestore:rules --project khidmat-ce66a
```
firebase.json already points to dist and includes SPA rewrites. Do not initialize App Hosting. Ensure the Firebase project ID matches your own project, and review rules before deploying to an existing database.

### Local automated check
```sh
node --test tests/rescue.test.mjs
npm run build
```
Browser demo test: choose Preview as Bilal, open My activity → Suggested matches, invite the ration donor, switch to Sana and accept via Notifications, exchange private messages, report delivery as Sana, then confirm as Bilal; impact should increase once. Repeat with the meals listing and volunteer pickup as Mariam. Refresh and check persistence. Test expired food, duplicate reservation, restricted review, and direct route guard. Live rules need Firebase Emulator Suite or a real test project with multiple independent accounts; the demo does not prove Firebase rules.

Matched donor, request reporter and assigned volunteer can coordinate privately via **My activity → Assistance & chat → Open chat**. The handoff messages are restricted by both current assignment and per-message participant IDs. Released assignments close their chat. Displayed messages are limited to 100 loaded records. Do not share CNIC or bank credentials; disclose precise handoff location only when necessary and with consent.

Optional reproducible browser QA: from this project, after building, run `npm install --no-save --package-lock=false playwright`, `npx playwright install chromium` then `node tests/browser.cjs`. Browser QA passed in the demo using a standalone Chromium runtime. Six model tests pass with `npm test`.

### Simplified navigation and live notifications

Community feed now includes reviewed needs, donation offers, food and regular community posts. Use the feed filters, or Give & request to create an offer or anonymous request. My activity includes suggestions, invitations, private coordination and status tracking. How it works explains each step. Admin tools are still separate. The working auth flow and existing Firebase collections remain unchanged; deploy the included updated Firestore rules for the additional rescueProposals collection and connected status.

Notifications are derived from live Firestore data: compatible matches, incoming invitations, invitation responses, review and delivery status, connection requests and the latest inbound message in each of up to 12 active conversations. Read markers are local to the device/browser. No email or offline push service is integrated; when users return to the authenticated app they can see outstanding updates. The UI loads up to 200 resource/proposal records and 100 messages per conversation; this is a bounded hackathon implementation, not a large-scale notification backend. Messages sent before adding a volunteer remain visible only to the original participants. For live deployment, test with two separate accounts and the Firebase Emulator Suite or a test Firebase project; demo data are not a substitute for testing deployed rules.
