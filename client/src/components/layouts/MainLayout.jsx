import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import { motion } from "framer-motion";

export default function MainLayout() {
  return (
    <div className="relative min-h-screen flex bg-[#050510] text-gray-100 overflow-hidden transition-colors duration-500">
      {/* 🔮 Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 opacity-70 animate-gradient-x" />

      {/* 🌌 Floating glow elements */}
      <div className="absolute top-10 left-1/3 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full animate-pulse-slow" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-fuchsia-600/20 blur-3xl rounded-full animate-pulse-slow delay-1000" />

      {/* 🧭 Sidebar / Navbar */}
      <motion.div
        initial={{ x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10"
      >
        <Navbar />
      </motion.div>

      {/* 🚀 Main Content Area */}
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 flex-1 p-6 md:p-8 backdrop-blur-sm overflow-y-auto" 
        // Added overflow-y-auto from your second file
      >
        <Outlet />
      </motion.main>
    </div>
  );
}