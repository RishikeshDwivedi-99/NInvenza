import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import { motion } from "framer-motion";
import { FileText, Users, Package, DollarSign, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card"; // Import Card components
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

// Helper for month names
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#a855f7", "#ec4899", "#f59e0b"];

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
        const [invoiceRes, customerRes, productRes] = await Promise.all([
          api.get("/invoices"),
          api.get("/customers"),
          api.get("/products"),
        ]);

        const allInvoices = invoiceRes.data;
        const allProducts = productRes.data;

        // --- 1. Process Stats Cards ---
        const calculatedRevenue = allInvoices
          .filter((inv) => inv.status === "Paid")
          .reduce((total, inv) => total + (parseFloat(inv.totalAmount) || 0), 0);

        setStats({
          invoices: allInvoices.length,
          customers: customerRes.data.length,
          products: allProducts.length,
          revenue: calculatedRevenue,
        });

        setInvoices(allInvoices.slice(-5)); // For recent invoices table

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

  // --- Stat Cards (Using shadcn styling) ---
  const cards = [
    { title: "Total Invoices", value: stats.invoices, icon: FileText, color: "text-blue-500" },
    { title: "Total Customers", value: stats.customers, icon: Users, color: "text-emerald-500" },
    { title: "Total Products", value: stats.products, icon: Package, color: "text-pink-500" },
    {
      title: "Revenue (₹)",
      value: stats.revenue.toLocaleString("en-IN"),
      icon: DollarSign,
      color: "text-yellow-500",
    },
  ];

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-80px)]">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-1">
          Welcome, {user?.name ? user.name.split(" ")[0] : "User"} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-md">
          Here's a detailed look at your business performance.
        </p>
      </motion.div>

      {/* --- Stat Cards (Refactored) --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {card.title === "Revenue (₹)" && "₹"}
                  {card.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* --- Charts Section (Refactored) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Revenue Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Product Stock by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={productChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                  >
                    {productChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* --- Bar Chart & Recent Activity (Refactored) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-muted-foreground border-b dark:border-gray-700">
                    <tr>
                      <th className="py-2 px-3 font-medium">Customer</th>
                      <th className="py-2 px-3 font-medium">Amount</th>
                      <th className="py-2 px-3 font-medium">Date</th>
                      <th className="py-2 px-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.length > 0 ? (
                      invoices.map((inv, i) => (
                        <tr key={i} className="border-b dark:border-gray-700 hover:bg-muted/50">
                          <td className="py-3 px-3">{inv.customerName || "N/A"}</td>
                          <td className="py-3 px-3">₹{parseFloat(inv.totalAmount || 0).toLocaleString('en-IN')}</td>
                          <td className="py-3 px-3">
                            {new Date(inv.invoiceDate || Date.now()).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                inv.status === "Paid"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              }`}
                            >
                              {inv.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="py-4 text-center text-muted-foreground" colSpan="4">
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