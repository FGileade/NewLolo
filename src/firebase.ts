import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';

export const firebaseApp = initializeApp({
  apiKey: 'AIzaSyC6SMspgxrR9dgH0JjctdH0NDLzb0Ig-Ig',
  authDomain: 'gileadegameshub.firebaseapp.com',
  projectId: 'gileadegameshub',
  storageBucket: 'gileadegameshub.firebasestorage.app',
  messagingSenderId: '1046949586668',
  appId: '1:1046949586668:web:4a3e408160a7a66fa9a7c9',
  measurementId: 'G-J4NL2HSEE9',
});

export async function initializeAnalytics() {
  try {
    if (await isSupported()) getAnalytics(firebaseApp);
  } catch (error) {
    console.warn('Firebase Analytics indisponível.', error);
  }
}
