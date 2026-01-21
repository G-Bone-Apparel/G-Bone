// src/authService.js
import { auth, provider, db } from "./firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup,
  sendPasswordResetEmail // Add this import
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

// Sign Up (Email + Password + Save Name)
export const signUpUser = async (firstName, lastName, email, password) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Save extra user data in Firestore
  await setDoc(doc(db, "users", user.uid), {
    firstName,
    lastName,
    email,
  });

  return user;
};

// Sign In (Email + Password)
export const signInUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

// Google Sign-In
export const googleSignIn = async () => {
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  // Save user in Firestore if new
  await setDoc(doc(db, "users", user.uid), {
    firstName: user.displayName?.split(" ")[0] || "",
    lastName: user.displayName?.split(" ")[1] || "",
    email: user.email,
  }, { merge: true });

  return user;
};

// Password Reset
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, message: 'Password reset email sent successfully' };
  } catch (error) {
    let errorMessage = 'Failed to send password reset email. ';
    
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage += 'No user found with this email address.';
        break;
      case 'auth/invalid-email':
        errorMessage += 'The email address is not valid.';
        break;
      case 'auth/too-many-requests':
        errorMessage += 'Too many attempts. Please try again later.';
        break;
      default:
        errorMessage += error.message;
    }
    
    throw new Error(errorMessage);
  }
};