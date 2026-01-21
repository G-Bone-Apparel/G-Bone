import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInUser, googleSignIn } from "../../authService";
import { useAuth } from "../../hooks/useAuth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { currentUser, userRole, loading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && currentUser) {
      if (userRole === "admin") {
        navigate("/admin/dashboard");
      } else if (userRole === "employee") {
        navigate("/employee/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    }
  }, [currentUser, userRole, loading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const user = await signInUser(email, password);
      console.log("User logged in:", user);
      // Navigation will happen automatically via useEffect when auth state updates
    } catch (error) {
      console.error("Login error:", error.message);
      alert(error.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const user = await googleSignIn();
      console.log("Google login successful:", user);
      // Navigation will happen automatically via useEffect when auth state updates
    } catch (error) {
      console.error("Google login error:", error.message);
      alert(error.message);
    }
  };

  return (
    <div className="p-4 flex flex-col gap-2 max-w-sm mx-auto">
      <form onSubmit={handleLogin} className="flex flex-col gap-2">
        <input type="email" placeholder="Email" className="border p-2"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" className="border p-2"
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="bg-green-500 text-white p-2 rounded">Login</button>
      </form>

      <button onClick={handleGoogleLogin} className="bg-red-500 text-white p-2 rounded mt-2">
        Sign in with Google
      </button>
    </div>
  );
}

export default Login;
