import { getAuth } from "firebase/auth";
import { app } from "@flashcards/firebase";

export const auth = getAuth(app);
