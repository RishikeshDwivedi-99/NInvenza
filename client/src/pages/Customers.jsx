import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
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
} from "../components/ui/table"; // Import Table components
import { motion } from "framer-motion";
import { BarChart, Bar, PieChart, Pie, Tooltip, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { Search, UserPlus, Edit, Trash2, Eye, Loader2, Users } from "lucide-react";
import api from "../lib/api";

const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#ef4444"];
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
        const response = await api.get("/customers");
        const fetchedCustomers = response.data;
        
        setCustomers(fetchedCustomers);

        const monthlyCounts = {};
        monthNames.forEach(m => { monthlyCounts[m] = 0; }); 

        fetchedCustomers.forEach(customer => {
          if (customer.joinDate) {
            const date = new Date(customer.joinDate);
            const monthName = monthNames[date.getMonth()];
            if (monthlyCounts[monthName] !== undefined) {
              monthlyCounts[monthName]++;
            }
          }
        });

        const formattedBarData = monthNames.map(month => ({
          month: month,
          customers: monthlyCounts[month] || 0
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

  // --- Handlers (Add, Edit, Delete) ---
  const handleAddInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      const response = await api.post("/customers", newCustomer);
      setCustomers(prev => [response.data, ...prev]);
      setIsAddModalOpen(false);
      setNewCustomer({ name: "", email: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add customer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (customer) => {
    setCurrentCustomer(customer);
    setIsEditModalOpen(true);
    setError("");
  };
  
  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCustomer(prev => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!currentCustomer) return;
    setIsSubmitting(true);
    setError("");
    try {
      const response = await api.put(`/customers/${currentCustomer._id}`, currentCustomer);
      setCustomers(prev => 
        prev.map(c => c._id === currentCustomer._id ? response.data : c)
      );
      setIsEditModalOpen(false);
      setCurrentCustomer(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update customer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}? This action cannot be undone.`
    );
    if (confirmed) {
      setIsSubmitting(true);
      try {
        await api.delete(`/customers/${customer._id}`);
        setCustomers(prev => prev.filter(c => c._id !== customer._id));
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete customer.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  // --- Data for Stats & Charts ---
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
      <div className="p-6 flex justify-center items-center h-[calc(100vh-80px)]">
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
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-7 w-7" /> Customers Overview
            </h1>
            <p className="text-sm text-muted-foreground">
              View, manage, and analyze your customer data.
            </p>
          </div>
          
          {/* --- ADD Customer Dialog --- */}
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="flex gap-2"><UserPlus /> Add Customer</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Customer</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" name="name" value={newCustomer.name} onChange={handleAddInputChange} className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">Email</Label>
                    <Input id="email" name="email" type="email" value={newCustomer.email} onChange={handleAddInputChange} className="col-span-3" required />
                  </div>
                  {error && <p className="col-span-4 text-red-500 text-sm text-center">{error}</p>}
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Customer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* --- Stats Cards (Refactored) --- */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
              <Users className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Customers</CardTitle>
              <Users className="w-5 h-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Inactive Customers</CardTitle>
              <Users className="w-5 h-5 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inactive}</div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* --- Charts Section (Refactored) --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Segments</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" labelLine={false} outerRadius={80} dataKey="value" nameKey="name">
                    {pieData.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Monthly New Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData}> 
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="customers" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* --- Customer Table (Refactored) --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>Customer List</CardTitle>
            <div className="flex items-center gap-2">
              <Input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-60" />
            </div>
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
                  <TableRow>
                    <TableCell colSpan="5" className="text-center h-24 text-muted-foreground">
                      No customers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c._id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{c.email}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${c.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                          {c.status || "Pending"}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(c.joinDate).toLocaleDateString()}</TableCell>
                      <TableCell className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(c)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(c)} disabled={isSubmitting}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* --- EDIT Customer Modal --- */}
      {currentCustomer && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Customer</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-name" className="text-right">Name</Label>
                  <Input id="edit-name" name="name" value={currentCustomer.name} onChange={handleEditInputChange} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-email" className="text-right">Email</Label>
                  <Input id="edit-email" name="email" type="email" value={currentCustomer.email} onChange={handleEditInputChange} className="col-span-3" required />
                </div>
                {error && <p className="col-span-4 text-red-500 text-sm text-center">{error}</p>}
              </div>
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button></DialogClose>
                <Button type="submit" disabled={isSubmitting}>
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