import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../components/ui/table";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Search,
  UserPlus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Users,
} from "lucide-react";
import api from "../lib/api";

const COLORS = ["#22d3ee", "#e879f9", "#facc15", "#f43f5e"];
const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// --- MOCK DATA ---
const mockCustomers = [
  { _id: "cust_1", name: "SynthCore Dynamics", email: "contact@synthcore.com", status: "Active", joinDate: "2023-01-15T10:00:00Z" },
  { _id: "cust_2", name: "QuantumLeap Tech", email: "info@quantumleap.io", status: "Active", joinDate: "2023-01-20T11:00:00Z" },
  { _id: "cust_3", name: "Cyberia Solutions", email: "support@cyberia.net", status: "Inactive", joinDate: "2023-02-10T12:00:00Z" },
  { _id: "cust_4", name: "NeuroVerse Inc.", email: "admin@neuroverse.ai", status: "Active", joinDate: "2023-03-05T13:00:00Z" },
  { _id: "cust_5", name: "Aether Circuits", email: "hello@aether.com", status: "Active", joinDate: "2023-03-15T14:00:00Z" },
  { _id: "cust_6", name: "DataWeavers", email: "connect@dataweavers.dev", status: "Inactive", joinDate: "2023-04-01T15:00:00Z" },
];
// --- END MOCK DATA ---

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [barData, setBarData] = useState([]);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [newCustomer, setNewCustomer] = useState({ name: "", email: "" });
  const [currentCustomer, setCurrentCustomer] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);

        // --- MOCK DATA IMPLEMENTATION ---
        const fetchedCustomers = mockCustomers;
        setCustomers(fetchedCustomers);
        // --- END MOCK DATA ---

        /* // --- ORIGINAL API CALL ---
        const response = await api.get("/customers");
        const fetchedCustomers = response.data;
        setCustomers(fetchedCustomers);
        */

        const monthlyCounts = {};
        monthNames.forEach((m) => { monthlyCounts[m] = 0; });

        fetchedCustomers.forEach((customer) => {
          if (customer.joinDate) {
            const date = new Date(customer.joinDate);
            const monthName = monthNames[date.getMonth()];
            if (monthlyCounts[monthName] !== undefined) {
              monthlyCounts[monthName]++;
            }
          }
        });

        const formattedBarData = monthNames.map((month) => ({
          month: month,
          customers: monthlyCounts[month] || 0,
        }));
        setBarData(formattedBarData);
      } catch (err) {
        console.error("Failed to fetch customers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // Handlers
  const handleAddInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // --- MOCK ADD ---
    try {
      const newCust = {
        ...newCustomer,
        _id: `cust_mock_${customers.length + 1}`,
        status: "Active", // Default status
        joinDate: new Date().toISOString(),
      };
      setCustomers((prev) => [newCust, ...prev]);
      setIsAddModalOpen(false);
      setNewCustomer({ name: "", email: "" });
    } catch (err) {
      setError("Failed to add customer.");
    } finally {
      setIsSubmitting(false);
    }
    // --- END MOCK ADD ---
    
    /* // --- ORIGINAL ADD LOGIC ---
    try {
      const response = await api.post("/customers", newCustomer);
      setCustomers((prev) => [response.data, ...prev]);
      setIsAddModalOpen(false);
      setNewCustomer({ name: "", email: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add customer.");
    } finally {
      setIsSubmitting(false);
    }
    */
  };

  const handleEditClick = (customer) => {
    setCurrentCustomer(customer);
    setIsEditModalOpen(true);
    setError("");
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCustomer((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!currentCustomer) return;
    setIsSubmitting(true);
    setError("");

    // --- MOCK EDIT ---
    try {
      setCustomers((prev) =>
        prev.map((c) => (c._id === currentCustomer._id ? currentCustomer : c))
      );
      setIsEditModalOpen(false);
      setCurrentCustomer(null);
    } catch (err) {
      setError("Failed to update customer.");
    } finally {
      setIsSubmitting(false);
    }
    // --- END MOCK EDIT ---

    /* // --- ORIGINAL EDIT LOGIC ---
    try {
      const response = await api.put(
        `/customers/${currentCustomer._id}`,
        currentCustomer
      );
      setCustomers((prev) =>
        prev.map((c) => (c._id === currentCustomer._id ? response.data : c))
      );
      setIsEditModalOpen(false);
      setCurrentCustomer(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update customer.");
    } finally {
      setIsSubmitting(false);
    }
    */
  };

  const handleDelete = async (customer) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${customer.name}?`);
    if (confirmed) {
      // --- MOCK DELETE ---
      setCustomers((prev) => prev.filter((c) => c._id !== customer._id));
      // --- END MOCK DELETE ---

      /* // --- ORIGINAL DELETE LOGIC ---
      try {
        await api.delete(`/customers/${customer._id}`);
        setCustomers((prev) => prev.filter((c) => c._id !== customer._id));
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete customer.");
      }
      */
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const total = customers.length;
  const active = customers.filter((c) => c.status === "Active").length; 
  const inactive = total - active;

  const pieData = [
    { name: "Active", value: active },
    { name: "Inactive", value: inactive },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-80px)] text-cyan-400">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6 text-white relative">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/10 via-fuchsia-900/10 to-transparent blur-3xl -z-10"></div>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
              <Users className="h-7 w-7 text-cyan-400" /> Customers Overview
            </h1>
            <p className="text-sm text-gray-400">
              Manage and visualize your customer data in real time.
            </p>
          </div>

          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white hover:shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                <UserPlus className="mr-2" /> Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
                  Add New Customer
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddSubmit}>
                <div className="grid gap-4 py-4">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" value={newCustomer.name} onChange={handleAddInputChange} required className="bg-transparent border-white/20"/>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" value={newCustomer.email} onChange={handleAddInputChange} required className="bg-transparent border-white/20"/>
                  {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-cyan-500 to-fuchsia-500">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Customer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Total Customers", value: total, color: "cyan" },
            { title: "Active Customers", value: active, color: "green" },
            { title: "Inactive Customers", value: inactive, color: "fuchsia" },
          ].map((stat, i) => (
            <Card key={i} className="bg-white/10 backdrop-blur-2xl border border-white/20 hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all">
              <CardHeader><CardTitle className="text-sm text-gray-300">{stat.title}</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-white">{stat.value}</div></CardContent>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* Charts */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-white/10 backdrop-blur-2xl border border-white/20">
            <CardHeader><CardTitle>Customer Segments</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0f172a", border: "none" }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-2xl border border-white/20">
            <CardHeader><CardTitle>Monthly New Customers</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData}>
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "none" }} />
                  <Bar dataKey="customers" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Customer Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-white/10 backdrop-blur-2xl border border-white/20">
          <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>Customer List</CardTitle>
            <Input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-60 bg-transparent border border-white/20 focus:ring-cyan-400"
            />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Join Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan="5" className="text-center py-10 text-gray-400">No customers found.</TableCell></TableRow>
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c._id} className="hover:bg-white/5 transition-colors">
                      <TableCell>{c.name}</TableCell>
                      <TableCell>{c.email}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${c.status === "Active" ? "bg-green-500/20 text-green-400" : "bg-fuchsia-500/20 text-fuchsia-400"}`}>
                          {c.status || "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(c.joinDate).toLocaleDateString()}</TableCell>
                      <TableCell className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon"><Eye className="w-4 h-4 text-cyan-400" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(c)}><Edit className="w-4 h-4 text-fuchsia-400" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(c)}><Trash2 className="w-4 h-4 text-red-400" /></Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* Edit Modal */}
      {currentCustomer && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
                Edit Customer
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit}>
              <div className="grid gap-4 py-4">
                <Label htmlFor="edit-name">Name</Label>
                <Input id="edit-name" name="name" value={currentCustomer.name} onChange={handleEditInputChange} required className="bg-transparent border-white/20"/>
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" name="email" type="email" value={currentCustomer.email} onChange={handleEditInputChange} required className="bg-transparent border-white/20"/>
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button></DialogClose>
                <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-cyan-500 to-fuchsia-500">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Customers;