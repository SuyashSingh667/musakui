import { Capacitor } from '@capacitor/core';
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'musakui-ae7bd',
  appId: '1:227344092151:web:09ffd7cd5c60de4dd53cf2',
  storageBucket: 'musakui-ae7bd.firebasestorage.app',
  apiKey: 'AIzaSyBA7QXi_A0iwq6M1WX61ywmJfk5mkttBmU',
  authDomain: 'musakui-ae7bd.firebaseapp.com',
  messagingSenderId: '227344092151',
  measurementId: 'G-4Q8Y6XY5XT',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = Capacitor.isNativePlatform()
  ? initializeAuth(firebaseApp, { persistence: browserLocalPersistence })
  : getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
