import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e293b]">
      {/* Glowing moving background orbs */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-cyan-500/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-fuchsia-500/30 rounded-full blur-3xl animate-pulse" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/10 shadow-[0_0_30px_rgba(168,85,247,0.15)]"
      >
        {/* Holographic ring animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8, rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-cyan-400 bg-[length:400%_400%] animate-gradientMove opacity-50"
        ></motion.div>

        <div className="relative z-20 text-center mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-extrabold bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent"
          >
            Invenza Portal
          </motion.h1>
          <p className="text-gray-400 text-sm mt-2">
            Sign in to access your intelligent dashboard
          </p>
        </div>

        {error && (
          <p className="text-red-400 text-center text-sm mb-3">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-20">
          {/* Email */}
          <div className="relative">
            <FiMail className="absolute left-3 top-3 text-cyan-400" />
            <Input
              id="email"
              type="email"
              className="pl-10 bg-transparent border border-white/20 focus:border-cyan-400 focus:ring-0 text-white placeholder-gray-400"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="relative">
            <FiLock className="absolute left-3 top-3 text-cyan-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              className="pl-10 pr-10 bg-transparent border border-white/20 focus:border-cyan-400 focus:ring-0 text-white placeholder-gray-400"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-gray-400 hover:text-cyan-300 cursor-pointer"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </span>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:shadow-[0_0_15px_rgba(236,72,153,0.4)] text-white font-semibold py-2 rounded-md transition-all"
          >
            {loading ? "Authenticating..." : "Access Dashboard"}
          </Button>
        </form>

        {/* FIX: Added 'relative z-20' to lift this above the animated overlay 
        */}
        <p className="text-center text-sm mt-6 text-gray-400 relative z-20">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-cyan-400 hover:text-fuchsia-400 transition-colors"
          >
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Login;