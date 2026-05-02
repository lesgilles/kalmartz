import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getFunctions, provideFunctions } from '@angular/fire/functions';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';
import { getStorage, provideStorage } from '@angular/fire/storage';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes), 
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch()), 
    provideFirebaseApp(() => initializeApp({ 
      projectId: "kalmartz", 
      appId: "1:1051118340002:web:9726e17706895b87c9d4fb", 
      storageBucket: "kalmartz.firebasestorage.app", 
      apiKey: "AIzaSyAWm3JpZ6jJ0uADKF-b2xujh9Im-Ak9nl0", 
      authDomain: "kalmartz.firebaseapp.com", 
      messagingSenderId: "1051118340002", 
      measurementId: "G-JN4WY34GP3", 
       })), 
       provideAuth(() => getAuth()), 
       provideFirestore(() => getFirestore()), 
       provideFunctions(() => getFunctions()), 
       provideMessaging(() => getMessaging()), 
       provideStorage(() => getStorage())
  ]
};
