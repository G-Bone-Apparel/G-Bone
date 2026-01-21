import React, { useState } from "react";
import { signUpUser } from "./authService";

function SignUp() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      const user = await signUpUser(firstName, lastName, email, password);
      console.log("User signed up:", user);
      alert("Signup successful!");
    } catch (error) {
      console.error("Signup error:", error.message);
      alert(error.message);
    }
  };

  return (
    <form onSubmit={handleSignUp} className="p-4 flex flex-col gap-2 max-w-sm mx-auto">
      <input type="text" placeholder="First Name" className="border p-2"
        value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
      <input type="text" placeholder="Last Name" className="border p-2"
        value={lastName} onChange={(e) => setLastName(e.target.value)} required />
      <input type="email" placeholder="Email" className="border p-2"
        value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" className="border p-2"
        value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit" className="bg-blue-500 text-white p-2 rounded">Sign Up</button>
    </form>
  );
}

export default SignUp;
