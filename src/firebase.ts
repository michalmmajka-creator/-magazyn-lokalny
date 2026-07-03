import { initializeApp } from "firebase/app"

import { getFirestore } from "firebase/firestore"

const firebaseConfig = {

  apiKey: "AIzaSyDKTUCW1MVYf8q5r6Z6JL8pNbPMis3x7aM",

  authDomain: "rzeczownik-636ba.firebaseapp.com",

  projectId: "rzeczownik-636ba",

  storageBucket: "rzeczownik-636ba.firebasestorage.app",

  messagingSenderId: "389852416159",

  appId: "1:389852416159:web:19b724a1c2e672d80d3aaa",

}

const app = initializeApp(firebaseConfig)

export const db = getFirestore(app)