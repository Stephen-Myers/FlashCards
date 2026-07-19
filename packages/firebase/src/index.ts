import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCURCaXSrm2PRRf-1CRuF1Ryhkq33xac_k",
  authDomain: "flashcards-1ff87.firebaseapp.com",
  projectId: "flashcards-1ff87",
  storageBucket: "flashcards-1ff87.firebasestorage.app",
  messagingSenderId: "645120853935",
  appId: "1:645120853935:web:415068cfc5d22b1dec515a"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

export { getAuthErrorMessage } from "./authErrors";
export {
  signInWithEmail,
  signUpWithEmail,
  signOutUser
} from "./authApi";
