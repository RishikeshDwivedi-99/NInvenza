import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { Moon, Sun, LogOut, LayoutDashboard, Users, Package, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(true); // Set to true to match target style

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} /> },
    { name: "Customers", path: "/customers", icon: <Users size={18} /> },
    { name: "Products", path: "/products", icon: <Package size={18} /> },
    { name: "Invoices", path: "/invoices", icon: <FileText size={18} /> },
  ];

  return (
    <motion.nav
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative z-10 w-64 h-screen p-6 flex flex-col justify-between
                  bg-white/10 dark:bg-black/20 backdrop-blur-2xl border-r border-white/20
                  shadow-[0_0_25px_rgba(138,43,226,0.4)]"
    >
      {/* 🌟 Brand */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-wider mb-8 text-transparent bg-gradient-to-r from-fuchsia-500 to-cyan-400 bg-clip-text">
          Invenza
        </h1>

        {/* 🔗 Navigation Links */}
        <ul className="flex flex-col space-y-4">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path || (link.path === "/invoices" && location.pathname.startsWith("/invoice/"));
            return (
              <li key={link.name}>
                <Link
                  to={link.path}
                  className={`flex items-center gap-3 text-sm font-medium px-3 py-2 rounded-lg transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-500/30 to-fuchsia-500/30 text-white shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                      : "text-gray-300 hover:text-white hover:shadow-[0_0_10px_rgba(138,43,226,0.3)]"
                  }`}
                >
                  <span className="text-cyan-400">{link.icon}</span>
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* ⚙️ Bottom Section */}
      <div className="pt-6 border-t border-white/20 flex items-center justify-between text-gray-300">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-2 hover:text-cyan-400 transition-colors"
        >
          {/* This line is now fixed */}
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          <span>{darkMode ? "Light" : "Dark"}</span>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 hover:text-pink-500 transition-colors"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </motion.nav>
  );
}