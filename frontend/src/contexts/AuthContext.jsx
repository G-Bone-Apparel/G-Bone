// D:\ecommerence ashia\project1\frontend\src\contexts\AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getCurrentUserRole } from '../services/authService';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Logout function
  const logoutUser = async () => {
    try {
      console.log('Logging out user...');
      await signOut(auth);
      // The onAuthStateChanged listener will handle the state update
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user);
      
      if (user) {
        setCurrentUser(user);
        try {
          const role = await getCurrentUserRole(user);
          setUserRole(role);
          console.log('User role set to:', role);
        } catch (error) {
          console.error('Error getting user role:', error);
          setUserRole('user');
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
        console.log('User logged out, state cleared');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    loading,
    logoutUser // Make sure this is included
  };

  console.log('AuthProvider value:', value);

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};