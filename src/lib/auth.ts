import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signOut, updateProfile, sendEmailVerification, setPersistence, browserLocalPersistence, browserSessionPersistence, type User } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db, requireAuth } from './firebase'

export type Role = 'member' | 'volunteer'
export type Profile = { uid: string; name: string; email: string; role: Role }
export async function getProfile(user: User): Promise<Profile | null> {
  if (!db) throw new Error('Firestore is not configured.')
  const snapshot = await getDoc(doc(db,'users',user.uid))
  return snapshot.exists() ? snapshot.data() as Profile : null
}
export async function saveProfile(user: User, name: string, role: Role = 'member') {
  if (!db) throw new Error('Firestore is not configured.')
  const existing = await getProfile(user)
  if (existing) return existing
  const profile: Profile = { uid:user.uid, name:name.trim().slice(0,100) || 'Community member', email:user.email ?? '', role }
  await setDoc(doc(db,'users',user.uid),{...profile,createdAt:serverTimestamp()})
  return profile
}
// Email login and reset flow adapted from hasban-08/firebaseproject/src/pages/Login.jsx.
export async function login(email: string, password: string, remember: boolean) {
  const auth = requireAuth()
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
  return (await signInWithEmailAndPassword(auth,email.trim(),password)).user
}
export async function signup(name: string, email: string, password: string, role: Role) {
  const auth = requireAuth()
  await setPersistence(auth,browserLocalPersistence)
  const { user } = await createUserWithEmailAndPassword(auth,email.trim(),password)
  // Authentication and Firestore onboarding are independent. Never fail signup after the account exists.
  try { await updateProfile(user,{displayName:name.trim()}) } catch { /* profile can be completed later */ }
  try { localStorage.setItem('khidmat-onboarding-'+user.uid, JSON.stringify({name:name.trim(),role})) } catch { /* optional onboarding defaults */ }
  try { await sendEmailVerification(user) } catch { /* verification page can resend */ }
  return user
}
export async function googleLogin(remember: boolean) {
  const auth = requireAuth()
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
  const { user } = await signInWithPopup(auth,new GoogleAuthProvider())
  // Community profile is completed separately from Google authentication.
  return user
}
export const resetPassword = (email: string) => sendPasswordResetEmail(requireAuth(),email.trim())
export const logout = () => signOut(requireAuth())
export const verifyEmail = (user: User) => sendEmailVerification(user)
export function authError(error: unknown) {
  const code = (error as { code?: string })?.code
  const messages: Record<string,string> = {
    'auth/invalid-api-key':'The Firebase API key is invalid. Check the Web App configuration in .env.',
    'auth/configuration-not-found':'Authentication is not configured for this Firebase project. Enable a sign-in provider.',
    'auth/project-not-found':'Check that the Firebase project ID and API key belong to the same project.',
    'auth/account-exists-with-different-credential':'This email already uses another sign-in method. Sign in using that method first.',
    'auth/user-disabled':'This account is disabled. Contact the administrator.',
    'auth/invalid-credential':'Incorrect email or password.',
    'auth/user-not-found':'Incorrect email or password.',
    'auth/wrong-password':'Incorrect email or password.',
    'auth/email-already-in-use':'An account already exists with this email. Please sign in.',
    'auth/weak-password':'Use at least six characters for your password.',
    'auth/invalid-email':'Enter a valid email address.',
    'auth/popup-closed-by-user':'Google sign-in was cancelled.',
    'auth/popup-blocked':'Your browser blocked the sign-in popup.',
    'auth/network-request-failed':'Network error. Check your connection and try again.',
    'auth/too-many-requests':'Too many attempts. Please try again later.',
    'auth/operation-not-allowed':'Enable this sign-in provider in Firebase Authentication.',
    'auth/unauthorized-domain':'Add this domain in Firebase Authentication settings.',
    'unavailable':'Firestore is temporarily unavailable. Check your connection and retry.',
    'not-found':'Firestore database not found. Create the (default) database in the same Firebase project.',
    'failed-precondition':'Firestore setup is incomplete. Check the database, query indexes and project configuration.',
    'permission-denied':'Firestore access was denied. Check the included security rules.',
  }
  return (code && messages[code]) || (!code && error instanceof Error ? error.message : (code?'Request failed ('+code+'). Check your Firebase settings or retry.':'Something went wrong. Please try again.'))
}
