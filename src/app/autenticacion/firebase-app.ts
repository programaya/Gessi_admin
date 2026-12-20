/** Inicializa una única aplicación Firebase compartida por autenticación y Firestore. */
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from './firebase.config';

export const firebaseApp = initializeApp(firebaseConfig);
