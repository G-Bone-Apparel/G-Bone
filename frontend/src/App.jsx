import React, { useState, useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./utils/ProtectedRoute";
import Header from "./components/common/Header";
// Add this import
import AdminBlogManagement from './components/admin/AdminBlogManagement';

// Add this route in your admin routes section
// Loading spinner
const LoadingSpinner = () => (
  <div className="min-h-screen bg-white flex items-center justify-center">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#1a1a1a]"></div>
  </div>
);

// Lazy loaded pages/components
const Home = lazy(() => import("./pages/Home"));
const ProductCatalog = lazy(() => import("./pages/ProductCatalog"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Login = lazy(() => import("./components/auth/Login"));
const SignUp = lazy(() => import("./components/auth/SignUp"));
const UserDashboard = lazy(() => import("./components/user/Dashboard"));
const Profile = lazy(() => import("./components/user/Profile"));
const OrderTracking = lazy(() => import("./components/user/OrderTracking"));
const EmployeeDashboard = lazy(() => import("./components/employee/Dashboard"));
const OrderManagement = lazy(() => import("./components/employee/OrderManagement"));
const SupportTickets = lazy(() => import("./components/employee/SupportTickets"));
const Attendance = lazy(() => import("./components/employee/Attendance"));
const Performance = lazy(() => import("./components/employee/Performance"));
const BlogManagement = lazy(() => import("./components/employee/BlogManagement"));
const TaskManagement = lazy(() => import("./components/employee/TaskManagement"));
const AdminDashboard = lazy(() => import("./components/admin/Dashboard"));
const ProductManagement = lazy(() => import("./components/admin/ProductManagement"));
const EmployeeManagement = lazy(() => import("./components/admin/EmployeeManagement"));
const OrderManagementAdmin = lazy(() => import("./components/admin/OrderManagement"));
const Accounting = lazy(() => import("./components/admin/Accounting"));
const Settings = lazy(() => import("./components/admin/Settings"));
const AttendanceTaskManagement = lazy(() =>
  import("./components/admin/AttendanceTaskManagement")
);
const PerformanceReports = lazy(() => import("./components/admin/PerformanceReports"));

// ---------------------------
// Background music globals
// ---------------------------
let globalAudio = null;
let audioInitialized = false;

// Initialize audio once
const initializeAudio = () => {
  if (audioInitialized && globalAudio) return globalAudio;

  globalAudio = new Audio("/audio.mp3"); // ensure file is in public/
  globalAudio.loop = true;
  globalAudio.volume = 0.4;
  globalAudio.preload = "auto";

  audioInitialized = true;
  console.log("🎵 Audio initialized");
  return globalAudio;
};

// Play audio safely (called from a user gesture handler)
const playAudio = () => {
  if (!audioInitialized) initializeAudio();
  if (!globalAudio) return;

  globalAudio
    .play()
    .then(() => console.log("🎶 Music playing"))
    .catch((err) => {
      console.warn("⚠️ Play blocked, will retry:", err.message);
      setTimeout(() => {
        globalAudio.play().catch(() => {});
      }, 1200);
    });
};

// Smooth fade-out pause
const pauseAudio = () => {
  if (globalAudio && !globalAudio.paused) {
    const fadeInterval = setInterval(() => {
      if (globalAudio.volume > 0.05) {
        globalAudio.volume = Math.max(0, globalAudio.volume - 0.05);
      } else {
        clearInterval(fadeInterval);
        globalAudio.pause();
        globalAudio.volume = 0.4; // reset
        console.log("⏸️ Music paused smoothly");
      }
    }, 80);
  }
};

// ---------------------------
// Improved AudioButton (starts on scroll reliably)
// ---------------------------
const AudioButton = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = initializeAudio();

    // update visual state
    const updatePlayState = () => {
      setIsPlaying(!audio.paused && !audio.muted);
      setIsMuted(audio.muted);
    };

    audio.addEventListener("play", updatePlayState);
    audio.addEventListener("pause", updatePlayState);
    audio.addEventListener("volumechange", updatePlayState);

    // Handler that starts audio — used for many event types
    const startHandler = (ev) => {
      // Debug log (remove or comment out in production)
      console.log("Audio start triggered by:", ev.type);

      try {
        // init if not initialized
        initializeAudio();
        playAudio();
      } catch (e) {
        console.warn("Start handler error:", e);
      }
    };

    // Add strong set of listeners — scroll-like + pointer/fallbacks
    const windowEvents = [
      ["scroll", { passive: true }],
      ["wheel", { passive: true }],
      ["touchmove", { passive: true }],
    ];

    const docEvents = [
      ["pointerdown", {}],
      ["touchstart", { passive: true }],
      ["click", {}],
      ["keydown", {}],
    ];

    // attach with once:true so they auto-remove on first trigger
    windowEvents.forEach(([name, opts]) =>
      window.addEventListener(name, startHandler, { once: true, ...opts })
    );
    docEvents.forEach(([name, opts]) =>
      document.addEventListener(name, startHandler, { once: true, ...opts })
    );

    // If audio already playing (rare), update state
    updatePlayState();

    // cleanup
    return () => {
      audio.removeEventListener("play", updatePlayState);
      audio.removeEventListener("pause", updatePlayState);
      audio.removeEventListener("volumechange", updatePlayState);
      // removing event listeners that may still be attached (safe no-op)
      windowEvents.forEach(([name]) => window.removeEventListener(name, startHandler));
      docEvents.forEach(([name]) => document.removeEventListener(name, startHandler));
    };
  }, []);

  const toggleMute = () => {
    if (!globalAudio) initializeAudio();
    if (globalAudio) {
      globalAudio.muted = !globalAudio.muted;
      setIsMuted(globalAudio.muted);
      if (!globalAudio.muted && globalAudio.paused) {
        // try to resume when unmuting
        playAudio();
      }
    }
  };

  return (
    <button
      onClick={toggleMute}
      className="fixed bottom-4 right-4 z-50 bg-[#8B4513] hover:bg-[#654321] text-white rounded-full p-3 shadow-lg transition-all duration-300 transform hover:scale-110 group"
      title={isMuted ? "Unmute Music" : "Mute Music"}
      aria-label={isMuted ? "Unmute Music" : "Mute Music"}
    >
      {isMuted ? (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      ) : (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m-7.072 0a5 5 0 010-7.072M12 18.364a9 9 0 000-12.728M6.343 6.343a13 13 0 000 18.364" />
        </svg>
      )}

      <span className="absolute bottom-full mb-2 right-0 bg-black text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
        {isMuted ? "Unmute Music" : "Mute Music"}
      </span>

      {isPlaying && !isMuted && (
        <span className="absolute top-0 right-0 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
      )}
    </button>
  );
};

// ---------------------------
// Main App
// ---------------------------
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-100">
          <AudioButton />
          <Header />
          <main>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ProductCatalog />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />

                {/* User Routes */}
                <Route
                  path="/user/dashboard"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/user/profile"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/user/orders"
                  element={
                    <ProtectedRoute requiredRole="user">
                      <OrderTracking />
                    </ProtectedRoute>
                  }
                />

                {/* Employee Routes */}
                <Route
                  path="/employee/dashboard"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <EmployeeDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/orders"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <OrderManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/tickets"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <SupportTickets />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/attendance"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <Attendance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/performance"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <Performance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/blogs"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <BlogManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/tasks"
                  element={
                    <ProtectedRoute requiredRole="employee">
                      <TaskManagement />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin/blogs" element={<AdminBlogManagement />} />
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <ProductManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/employees"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <EmployeeManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <OrderManagementAdmin />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/accounting"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <Accounting />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <Settings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/attendance-tasks"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AttendanceTaskManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/performance"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <PerformanceReports />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
