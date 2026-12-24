import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const config = {
 apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
 authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
 projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
 appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
 messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
}
const missing = ['apiKey','authDomain','projectId','appId'].filter(k=>!config[k as keyof typeof config] || String(config[k as keyof typeof config]).startsWith('your_'))
let authInstance:Auth|null=null, dbInstance:Firestore|null=null, reason=''
if(missing.length){reason='Add the missing Firebase Web App values in .env: '+missing.join(', ')+'.'}
else {
 try {const app=getApps().length?getApp():initializeApp(config);authInstance=getAuth(app);dbInstance=getFirestore(app)}
 catch {reason='Firebase could not initialize. Verify that all configuration values come from the same Web App.'}
}
export const auth=authInstance
export const db=dbInstance
export const configured=Boolean(authInstance)
export const configError=reason
export function requireAuth(){if(!auth)throw new Error(configError||'Firebase Authentication is not configured.');return auth}
