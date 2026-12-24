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
- Retained optional React Bits GradientText component (not used in the new minimal UI): https://reactbits.dev/text-animations/gradient-text and https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/TextAnimations/GradientText/GradientText.tsx ; same included React Bits license.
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
