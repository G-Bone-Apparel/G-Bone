import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { currentUser, userRole, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Debug: Log what's in the auth context
  useEffect(() => {
    console.log('Auth Context Values:', {
      currentUser,
      userRole,
      logoutUser: typeof logoutUser,
      hasLogout: !!logoutUser
    });
  }, [currentUser, userRole, logoutUser]);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [navigate]);

  const handleLogout = async () => {
    console.log('Logout clicked, logoutUser type:', typeof logoutUser);
    
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    try {
      if (typeof logoutUser === 'function') {
        await logoutUser();
        navigate('/');
      } else {
        console.log('Using direct Firebase logout');
        const { auth } = await import('../../firebase');
        const { signOut } = await import('firebase/auth');
        await signOut(auth);
        navigate('/');
        window.location.reload();
      }
    } catch (error) {
      console.error('Logout error:', error);
      alert('Error logging out. Please try again.');
    } finally {
      setIsLoggingOut(false);
      setIsMobileMenuOpen(false);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const getDashboardPath = () => {
    switch (userRole) {
      case 'admin': return '/admin/dashboard';
      case 'employee': return '/employee/dashboard';
      default: return '/user/dashboard';
    }
  };

  return (
    <header className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Main Header */}
        <div className="flex justify-between items-center py-3">
          {/* Logo */}
<Link to="/" className="flex items-center">
  <img 
    src="/download.png"   // replace with your actual image file name
    alt="E-Commerce Store Logo" 
    className="h-20 w-auto" // adjust size as needed
  />
</Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-8">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              Home
            </Link>
            <Link 
              to="/products" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              Products
            </Link>
            <Link 
              to="/blog" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              Blog
            </Link>
            <Link 
              to="/about" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              About
            </Link>
            <Link 
              to="/contact" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              Contact
            </Link>
            {currentUser && (
              <Link 
                to="/cart" 
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
              >
                Cart
              </Link>
            )}
          </nav>

          {/* Desktop User Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {currentUser ? (
              <>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600 max-w-xs truncate">
                    Welcome, {currentUser.email}
                  </span>
                  <Link 
                    to={getDashboardPath()}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium"
                  >
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 disabled:opacity-50 transition-colors duration-200 font-medium"
                  >
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100 transition-colors duration-200"
            aria-label="Toggle menu"
          >
            <svg 
              className="w-6 h-6" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4 bg-white">
            {/* Mobile Navigation Links */}
            <nav className="flex flex-col space-y-4 mb-4">
              <Link 
                to="/" 
                className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
              >
                Home
              </Link>
              <Link 
                to="/products" 
                className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
              >
                Products
              </Link>
              <Link 
                to="/blog" 
                className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
              >
                Blog
              </Link>
              <Link 
                to="/about" 
                className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
              >
                About
              </Link>
              <Link 
                to="/contact" 
                className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
              >
                Contact
              </Link>
              {currentUser && (
                <Link 
                  to="/cart" 
                  className="text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors duration-200"
                >
                  Cart
                </Link>
              )}
            </nav>

            {/* Mobile User Actions */}
            <div className="border-t border-gray-200 pt-4">
              {currentUser ? (
                <div className="space-y-4">
                  <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    Welcome, {currentUser.email}
                  </div>
                  <div className="flex flex-col space-y-3">
                    <Link 
                      to={getDashboardPath()}
                      className="bg-blue-500 text-white text-center py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium"
                    >
                      Dashboard
                    </Link>
                    <button 
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 disabled:opacity-50 transition-colors duration-200 font-medium"
                    >
                      {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col space-y-3">
                  <Link 
                    to="/login" 
                    className="text-gray-700 hover:text-blue-600 text-center font-medium py-2 transition-colors duration-200"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/signup" 
                    className="bg-green-500 text-white text-center py-2 rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;