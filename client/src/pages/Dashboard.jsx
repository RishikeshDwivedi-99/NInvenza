import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import { motion } from "framer-motion";
import {
  FileText,
  Users,
  Package,
  DollarSign,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// --- Constants (from target style) ---
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = ["#22d3ee", "#e879f9", "#facc15", "#f43f5e", "#a855f7", "#14b8a6"];

// --- MORE MOCK DATA ---
const mockCustomers = [
  { _id: "cust_1", name: "SynthCore Dynamics" },
  { _id: "cust_2", name: "QuantumLeap Tech" },
  { _id: "cust_3", name: "Cyberia Solutions" },
  { _id: "cust_4", name: "NeuroVerse Inc." },
  { _id: "cust_5", name: "Aether Circuits" },
];

const mockProducts = [
  { _id: "prod_1", name: "Holo-Projector", price: 2500, category: "Electronics" },
  { _id: "prod_2", name: "Quantum-CPU", price: 7800, category: "Components" },
  { _id: "prod_3", name: "Cyberdeck", price: 1200, category: "Computers" },
  { _id: "prod_4", name: "Neuro-Interface", price: 3100, category: "Bio-Tech" },
  { _id: "prod_5", name: "Plasma Rifle", price: 4500, category: "Weapons" },
  { _id: "prod_6", name: "Data-Slate", price: 850, category: "Electronics" },
  { _id: "prod_7", name: "AI Core", price: 15000, category: "Components" },
  { _id: "prod_8", name: "Robotic Arm", price: 6200, category: "Hardware" },
];

const mockInvoices = [
  { _id: "inv_1", customerName: "SynthCore Dynamics", invoiceDate: "2023-01-15T10:00:00Z", status: "Paid", totalAmount: 5000 },
  { _id: "inv_2", customerName: "QuantumLeap Tech", invoiceDate: "2023-01-20T11:00:00Z", status: "Paid", totalAmount: 7800 },
  { _id: "inv_3", customerName: "Cyberia Solutions", invoiceDate: "2023-02-10T12:00:00Z", status: "Pending", totalAmount: 6000 },
  { _id: "inv_4", customerName: "SynthCore Dynamics", invoiceDate: "2023-02-25T13:00:00Z", status: "Paid", totalAmount: 10500 },
  { _id: "inv_5", customerName: "NeuroVerse Inc.", invoiceDate: "2023-03-05T14:00:00Z", status: "Paid", totalAmount: 9300 },
  { _id: "inv_6", customerName: "Aether Circuits", invoiceDate: "2023-03-10T15:00:00Z", status: "Paid", totalAmount: 15000 },
  { _id: "inv_7", customerName: "QuantumLeap Tech", invoiceDate: "2023-04-05T14:00:00Z", status: "Overdue", totalAmount: 2500 },
  { _id: "inv_8", customerName: "Cyberia Solutions", invoiceDate: "2023-04-10T15:00:00Z", status: "Paid", totalAmount: 7800 },
  { _id: "inv_9", customerName: "SynthCore Dynamics", invoiceDate: "2023-05-15T10:00:00Z", status: "Paid", totalAmount: 1200 },
  { _id: "inv_10", customerName: "NeuroVerse Inc.", invoiceDate: "2023-06-20T11:00:00Z", status: "Pending", totalAmount: 6200 },
  { _id: "inv_11", customerName: "Aether Circuits", invoiceDate: "2023-07-01T12:00:00Z", status: "Paid", totalAmount: 850 },
  { _id: "inv_12", customerName: "QuantumLeap Tech", invoiceDate: "2023-08-15T13:00:00Z", status: "Paid", totalAmount: 15600 },
];
// --- END MOCK DATA ---


const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    invoices: 0,
    customers: 0,
    products: 0,
    revenue: 0,
  });
  const [invoices, setInvoices] = useState([]); // For recent invoices table

  const [revenueChartData, setRevenueChartData] = useState([]);
  const [productChartData, setProductChartData] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);

        // --- MOCK DATA IMPLEMENTATION ---
        const allInvoices = mockInvoices;
        const allCustomers = mockCustomers;
        const allProducts = mockProducts;
        // --- END MOCK DATA ---

        /* // --- ORIGINAL API CALLS ---
        const [invoiceRes, customerRes, productRes] = await Promise.all([
          api.get("/invoices"),
          api.get("/customers"),
          api.get("/products"),
        ]);

        const allInvoices = invoiceRes.data;
        const allCustomers = customerRes.data;
        const allProducts = productRes.data;
        */
        
        // --- 1. Process Stats Cards ---
        const calculatedRevenue = allInvoices
          .filter((inv) => inv.status === "Paid")
          .reduce((total, inv) => total + (parseFloat(inv.totalAmount) || 0), 0);

        setStats({
          invoices: allInvoices.length,
          customers: allCustomers.length,
          products: allProducts.length,
          revenue: calculatedRevenue,
        });

        // Set recent invoices (reversed for latest first)
        setInvoices(allInvoices.slice().reverse().slice(0, 5));

        // --- 2. Process Revenue Chart Data (Line/Bar) ---
        const monthlyRevenue = {};
        allInvoices.forEach(inv => {
          if (inv.status === "Paid") {
            const date = new Date(inv.invoiceDate); 
            const monthName = monthNames[date.getMonth()];
            const amount = parseFloat(inv.totalAmount) || 0; 
            
            if (!monthlyRevenue[monthName]) {
              monthlyRevenue[monthName] = 0;
            }
            monthlyRevenue[monthName] += amount;
          }
        });

        const formattedRevenueData = monthNames.map(month => ({
          month: month,
          revenue: monthlyRevenue[month] || 0
        }));
        setRevenueChartData(formattedRevenueData);

        // --- 3. Process Product Chart Data (Pie) ---
        const categoryCounts = {};
        allProducts.forEach(product => {
          const category = product.category || "Other"; 
          if (!categoryCounts[category]) {
            categoryCounts[category] = 0;
          }
          categoryCounts[category]++;
        });

        const formattedProductData = Object.keys(categoryCounts).map(name => ({
          name: name,
          value: categoryCounts[name]
        }));
        setProductChartData(formattedProductData);

      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // --- Stat Cards (Using target style) ---
  const cards = [
    { title: "Total Invoices", value: stats.invoices, icon: FileText, color: "from-cyan-400 to-fuchsia-500" },
    { title: "Total Customers", value: stats.customers, icon: Users, color: "from-emerald-400 to-cyan-400" },
    { title: "Total Products", value: stats.products, icon: Package, color: "from-pink-400 to-purple-400" },
    { title: "Revenue (₹)", value: stats.revenue.toLocaleString("en-IN"), icon: DollarSign, color: "from-yellow-400 to-amber-500" },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-80px)] text-cyan-400">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  // --- JSX from target style ---
  return (
    <div className="relative p-8 space-y-8 text-white">
      {/* 🌌 Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/10 via-fuchsia-900/10 to-transparent blur-3xl -z-10"></div>

      {/* 👋 Welcome Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
          Welcome, {user?.name?.split(" ")[0] || "User"} 👋
        </h1>
        <p className="text-gray-400 mt-1">Here’s your real-time business overview.</p>
      </motion.div>

      {/* 📊 Stats Cards */}
      <motion.div className="grid grid-cols-1 md:grid-cols-4 gap-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {cards.map((card, i) => (
          <Card
            key={i}
            className={`relative bg-white/10 backdrop-blur-2xl border border-white/20 
              hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] hover:border-fuchsia-400/40 transition-all duration-500`}
          >
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm text-gray-300">{card.title}</CardTitle>
              <card.icon className="w-5 h-5 text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                {card.title === "Revenue (₹)" && "₹"}{card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* 📈 Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="relative bg-white/10 backdrop-blur-2xl border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle>Revenue Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ background: "#0f172a", border: "none" }} 
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#22d3ee" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="relative bg-white/10 backdrop-blur-2xl border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle>Product Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={productChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    nameKey="name"
                  >
                    {productChartData.map((entry, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0f172a", border: "none" }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 💰 Bar Chart + Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="relative bg-white/10 backdrop-blur-2xl border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ background: "#0f172a", border: "none" }} 
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                  />
                  <Bar dataKey="revenue" fill="url(#neonGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="neonGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="relative bg-white/10 backdrop-blur-2xl border border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-white/10 text-gray-400">
                    <tr>
                      <th className="py-2 px-3 text-left">Customer</th>
                      <th className="py-2 px-3 text-left">Amount</th>
                      <th className="py-2 px-3 text-left">Date</th>
                      <th className="py-2 px-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.length > 0 ? (
                      invoices.map((inv, i) => (
                        <tr key={i} className="hover:bg-white/5 transition-all">
                          <td className="py-2 px-3">{inv.customerName || "N/A"}</td>
                          <td className="py-2 px-3">₹{parseFloat(inv.totalAmount || 0).toLocaleString("en-IN")}</td>
                          <td className="py-2 px-3">
                            {new Date(inv.invoiceDate || Date.now()).toLocaleDateString()}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                inv.status === "Paid"
                                  ? "bg-green-500/20 text-green-300"
                                  : inv.status === "Pending"
                                  ? "bg-yellow-500/20 text-yellow-300"
                                  : "bg-red-500/20 text-red-300"
                              }`}
                            >
                              {inv.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="py-4 text-center text-gray-400" colSpan="4">
                          No recent invoices found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;