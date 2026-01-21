// src/hooks/useAuth.js
import { useContext } from 'react';
import {AuthContext} from '../contexts/AuthContext'
/**
 * Custom hook to access authentication context
 * @returns {Object} Authentication context with currentUser, userRole, and loading state
 * @throws {Error} If used outside of AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default useAuth;