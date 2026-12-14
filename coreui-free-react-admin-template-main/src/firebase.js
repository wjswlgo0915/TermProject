
import { initializeApp, getApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyA06bjbpdn4aDxX8xQjpXY3S8FboapR4Tg',
  authDomain: 'term-project-b7f88.firebaseapp.com',
  projectId: 'term-project-b7f88',
  storageBucket: 'term-project-b7f88.firebasestorage.app',
  messagingSenderId: '101931554705',
  appId: '1:101931554705:web:7e7fc600e6af4c4da96c30',
}


const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
