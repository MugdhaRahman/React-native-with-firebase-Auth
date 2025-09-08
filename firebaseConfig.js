import { Platform } from "react-native";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyDXSvJK-mKJL7f0-hJij9IsXD22BJ-c0sY",
  authDomain: "todoapp-7256f.firebaseapp.com",
  projectId: "todoapp-7256f",
  storageBucket: "todoapp-7256f.firebasestorage.app",
  messagingSenderId: "611488280009",
  appId: "1:611488280009:web:a5a8833a69660c9b5dcc18",
  measurementId: "G-35KF2ZHS8G",
};

const app = initializeApp(firebaseConfig);

// Auth initialization
let auth;
if (Platform.OS === "web") {
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

// Firestore
const db = getFirestore(app);

export { app, auth, db };