import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "../components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "../components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../components/ui/table";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import {
  PlusCircle,
  FileDown,
  Loader2,
  Edit,
  Trash2,
  Download,
  Plus,
  X,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../lib/api";
import { formatCurrency } from "../lib/utils";

// --- MOCK DATA ---
const mockCustomers = [
  { _id: "cust_1", name: "SynthCore Dynamics", email: "contact@synthcore.com" },
  { _id: "cust_2", name: "QuantumLeap Tech", email: "info@quantumleap.io" },
  { _id: "cust_3", name: "Cyberia Solutions", email: "support@cyberia.net" },
];

const mockProducts = [
  { _id: "prod_1", name: "Holo-Projector", price: 2500 },
  { _id: "prod_2", name: "Quantum-CPU", price: 7800 },
  { _id: "prod_3", name: "Cyberdeck", price: 1200 },
  { _id: "prod_4", name: "Neuro-Interface", price: 3100 },
];

const mockInvoices = [
  {
    _id: "inv_1",
    invoiceNumber: "INV-001",
    customer: "cust_1",
    customerName: "SynthCore Dynamics",
    invoiceDate: "2023-01-15T10:00:00Z",
    status: "Paid",
    items: [{ product: "prod_1", name: "Holo-Projector", quantity: 2, price: 2500 }],
    totalAmount: 5000,
  },
  {
    _id: "inv_2",
    invoiceNumber: "INV-002",
    customer: "cust_2",
    customerName: "QuantumLeap Tech",
    invoiceDate: "2023-02-20T11:00:00Z",
    status: "Paid",
    items: [{ product: "prod_2", name: "Quantum-CPU", quantity: 1, price: 7800 }],
    totalAmount: 7800,
  },
  {
    _id: "inv_3",
    invoiceNumber: "INV-003",
    customer: "cust_3",
    customerName: "Cyberia Solutions",
    invoiceDate: "2023-03-10T12:00:00Z",
    status: "Pending",
    items: [{ product: "prod_3", name: "Cyberdeck", quantity: 5, price: 1200 }],
    totalAmount: 6000,
  },
  {
    _id: "inv_4",
    invoiceNumber: "INV-004",
    customer: "cust_1",
    customerName: "SynthCore Dynamics",
    invoiceDate: "2023-03-25T13:00:00Z",
    status: "Paid",
    items: [
      { product: "prod_4", name: "Neuro-Interface", quantity: 3, price: 3100 },
      { product: "prod_3", name: "Cyberdeck", quantity: 1, price: 1200 },
    ],
    totalAmount: 10500,
  },
  {
    _id: "inv_5",
    invoiceNumber: "INV-005",
    customer: "cust_2",
    customerName: "QuantumLeap Tech",
    invoiceDate: "2023-04-05T14:00:00Z",
    status: "Overdue",
    items: [{ product: "prod_1", name: "Holo-Projector", quantity: 1, price: 2500 }],
    totalAmount: 2500,
  },
  {
    _id: "inv_6",
    invoiceNumber: "INV-006",
    customer: "cust_3",
    customerName: "Cyberia Solutions",
    invoiceDate: "2023-04-10T15:00:00Z",
    status: "Paid",
    items: [{ product: "prod_2", name: "Quantum-CPU", quantity: 1, price: 7800 }],
    totalAmount: 7800,
  },
];
// --- END MOCK DATA ---


const Invoices = () => {
  // Core data
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null); // null => create
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    customer: "",
    status: "Pending",
    items: [],
  });

  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductQuantity, setSelectedProductQuantity] = useState(1);

  // Fetch initial data
  useEffect(() => {
    let mounted = true;
    const fetchAll = async () => {
      try {
        setLoading(true);

        // --- MOCK DATA IMPLEMENTATION ---
        // To use real data, comment out these lines and uncomment the API calls below
        setInvoices(mockInvoices);
        setCustomers(mockCustomers);
        setProducts(mockProducts);
        // --- END MOCK DATA ---

        /* // --- ORIGINAL API CALLS ---
        const [invRes, custRes, prodRes] = await Promise.all([
          api.get("/invoices"),
          api.get("/customers"),
          api.get("/products"),
        ]);
        if (!mounted) return;
        setInvoices(invRes.data || []);
        setCustomers(custRes.data || []);
        setProducts(prodRes.data || []);
        */
      } catch (err)
      {
        console.error("Failed to fetch invoices/customers/products:", err);
        setError("Failed to fetch data."); // Error from second file
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchAll();
    return () => { mounted = false; };
  }, []);

  // Derived totals
  const totalPaid = invoices
    .filter((i) => i.status === "Paid")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);
  const totalPending = invoices
    .filter((i) => i.status === "Pending")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);
  const totalOverdue = invoices
    .filter((i) => i.status === "Overdue")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);

  // Chart data (monthly revenue, grouped by year-month)
  const chartData = useMemo(() => {
    const grouped = {};
    invoices.forEach((inv) => {
      try {
        const d = new Date(inv.invoiceDate);
        if (isNaN(d)) return;
        const month = d.toISOString().slice(0, 7); // YYYY-MM
        if (inv.status === "Paid") {
          grouped[month] = (grouped[month] || 0) + (inv.totalAmount || 0);
        }
      } catch (e) {}
    });
    // convert to sorted array by month ascending
    const keys = Object.keys(grouped).sort();
    return keys.map((k) => ({ month: k, revenue: grouped[k] }));
  }, [invoices]);

  // Filtering and sorting
  const filteredInvoices = useMemo(() => {
    let filtered = (invoices || []).filter((inv) => {
      const name = (inv.customerName || "").toLowerCase();
      const id = (inv.invoiceNumber || inv._id || "").toString().toLowerCase();
      const searchLower = search.toLowerCase();
      const matchesSearch = name.includes(searchLower) || id.includes(searchLower);
      const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    if (sortBy === "date") {
      filtered.sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate));
    } else if (sortBy === "amount") {
      filtered.sort((a, b) => (b.totalAmount || 0) - (a.totalAmount || 0));
    }
    return filtered;
  }, [invoices, search, statusFilter, sortBy]);

  // Modal helpers: open create or edit
  const resetForm = () =>
    setFormData({ customer: "", status: "Pending", items: [] });

  const openCreateModal = () => {
    setCurrentInvoice(null);
    resetForm();
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (invoice) => {
    setCurrentInvoice(invoice);
    setFormData({
      customer: invoice.customer || "",
      status: invoice.status || "Pending",
      items: (invoice.items || []).map((it) => ({
        product: it.product || "",
        name: it.name || (products.find(p => p._id === it.product)?.name || ""), // Ensure name is populated
        quantity: it.quantity || 1,
        price: it.price || 0,
      })),
    });
    setError("");
    setIsModalOpen(true);
  };

  // Add item to modal form
  const handleAddItemToForm = () => {
    if (!selectedProductId || selectedProductQuantity < 1) return;
    const product = products.find((p) => p._id === selectedProductId);
    if (!product) return;

    // merge if product exists
    const index = formData.items.findIndex((it) => it.product === product._id);
    if (index > -1) {
      const newItems = [...formData.items];
      newItems[index].quantity += parseInt(selectedProductQuantity, 10);
      setFormData((prev) => ({ ...prev, items: newItems }));
    } else {
      setFormData((prev) => ({
        ...prev,
        items: [
          ...prev.items,
          {
            product: product._id,
            name: product.name,
            quantity: parseInt(selectedProductQuantity, 10),
            price: product.price || 0,
          },
        ],
      }));
    }

    setSelectedProductId("");
    setSelectedProductQuantity(1);
  };

  const handleRemoveItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  // Modal form change handlers
  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = field === "quantity" || field === "price" ? Number(value) : value;
    setFormData((prev) => ({ ...prev, items: newItems }));
  };

  // compute total amount for modal
  const totalAmount = useMemo(() => {
    return formData.items.reduce((acc, it) => acc + (it.price || 0) * (it.quantity || 0), 0);
  }, [formData.items]);

  // Save invoice (create or update)
  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    if (!formData.customer) {
      setError("Please select a customer.");
      setIsSubmitting(false);
      return;
    }
    if (!formData.items || formData.items.length === 0) {
      setError("Please add at least one item.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      customer: formData.customer,
      customerName: (customers.find((c) => c._id === formData.customer) || {}).name || "",
      status: formData.status,
      items: formData.items.map((it) => ({
        product: it.product,
        name: it.name || (products.find(p => p._id === it.product)?.name || ""), // Ensure name
        quantity: it.quantity,
        price: it.price,
      })),
      totalAmount: totalAmount,
      invoiceDate: currentInvoice?.invoiceDate || new Date().toISOString(),
    };
    
    // --- MOCK SAVE ---
    // This simulates a save without an API call
    console.log("Saving invoice:", payload);
    if (currentInvoice) {
      // update
      setInvoices((prev) => prev.map((inv) => (inv._id === currentInvoice._id ? { ...payload, _id: currentInvoice._id, invoiceNumber: currentInvoice.invoiceNumber } : inv)));
    } else {
      // create
      setInvoices((prev) => [{...payload, _id: `inv_mock_${prev.length + 1}`, invoiceNumber: `INV-MOCK-${prev.length + 1}`}, ...prev]);
    }
    setIsModalOpen(false);
    setIsSubmitting(false);
    // --- END MOCK SAVE ---

    /*
    // --- ORIGINAL SAVE LOGIC ---
    try {
      if (currentInvoice) {
        // update
        const res = await api.put(`/invoices/${currentInvoice._id}`, payload);
        setInvoices((prev) => prev.map((inv) => (inv._id === currentInvoice._id ? res.data : inv)));
      } else {
        const res = await api.post("/invoices", payload);
        setInvoices((prev) => [res.data, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to save invoice:", err);
      setError(err.response?.data?.message || "Failed to save invoice.");
    } finally {
      setIsSubmitting(false);
    }
    */
  };

  // Delete invoice
  const handleDelete = async (invoice) => {
    const confirmed = window.confirm(`Delete invoice ${invoice.invoiceNumber || invoice._id}?`);
    if (!confirmed) return;

    // --- MOCK DELETE ---
    setInvoices((prev) => prev.filter((inv) => inv._id !== invoice._id));
    // --- END MOCK DELETE ---
    
    /*
    // --- ORIGINAL DELETE LOGIC ---
    try {
      await api.delete(`/invoices/${invoice._id}`);
      setInvoices((prev) => prev.filter((inv) => inv._id !== invoice._id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete invoice.");
    }
    */
  };

  // Download PDF (single invoice) - Using detailed logic from second file
  const downloadPDF = (invoice) => {
    const doc = new jsPDF();
    const customerDetails = customers.find(c => c._id === invoice.customer);

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Invenza Inc.", 15, 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("123 Business Rd.", 15, 46);
    doc.text("Nagpur, Maharashtra, 440001", 15, 51);
    doc.text("contact@invenza.com", 15, 56);

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Invoice #:", 130, 40);
    doc.text("Date:", 130, 46);
    doc.text("Status:", 130, 52);

    doc.setFont("helvetica", "normal");
    doc.text(`${invoice.invoiceNumber || invoice._id}`, 155, 40);
    doc.text(`${new Date(invoice.invoiceDate).toLocaleDateString()}`, 155, 46);
    
    // Using neon colors for status
    const statusColor = invoice.status === "Paid" ? [34, 197, 94] : invoice.status === "Pending" ? [245, 158, 11] : [236, 72, 153];
    doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.text(`${invoice.status}`, 155, 52);
    doc.setTextColor(0, 0, 0); // Reset text color

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("BILL TO:", 15, 75);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`${invoice.customerName}`, 15, 81);
    if (customerDetails?.address) {
      doc.text(`${customerDetails.address}`, 15, 86);
    }

    const tableHead = [["Item", "Qty", "Rate (₹)", "Amount (₹)"]];
    const tableBody = (invoice.items || []).map(item => [
      item.name,
      item.quantity,
      (item.price || 0).toLocaleString('en-IN'),
      ((item.quantity || 0) * (item.price || 0)).toLocaleString('en-IN')
    ]);

    autoTable(doc, {
      startY: 100,
      head: tableHead,
      body: tableBody,
      theme: 'striped',
      headStyles: { fillColor: [34, 211, 238] }, // Neon blue header
    });

    const finalY = doc.lastAutoTable.finalY || 120;
    autoTable(doc, {
      startY: finalY + 10,
      body: [
        ['Subtotal', `₹ ${(invoice.totalAmount || 0).toLocaleString('en-IN')}`],
        [{ content: 'Total', styles: { fontStyle: 'bold' } }, { content: `₹ ${(invoice.totalAmount || 0).toLocaleString('en-IN')}`, styles: { fontStyle: 'bold' } }]
      ],
      theme: 'plain',
      tableWidth: 'wrap',
      margin: { left: 120 },
      styles: { cellPadding: 2 },
    });

    const footerY = doc.internal.pageSize.height - 20;
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.text("Thank you for choosing Invenza!", 105, footerY, { align: 'center' });

    doc.save(`invoice-${invoice.invoiceNumber || invoice._id}.pdf`);
  };


  // Export CSV (all invoices)
  const exportCSV = () => {
    const headers = ["Invoice ID", "Customer", "Date", "Amount", "Status"];
    const rows = invoices.map((i) => [
      i.invoiceNumber || i._id,
      i.customerName,
      new Date(i.invoiceDate).toLocaleDateString(),
      i.totalAmount,
      i.status,
    ]);
    const csvContent =
      [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "invoices_export.csv";
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)] text-cyan-400">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative p-8 space-y-8 text-white">
      {/* Ambient holographic glow */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-cyan-900/10 via-fuchsia-900/10 to-transparent blur-3xl animate-pulse" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-fuchsia-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            Invoices Console
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            All billing controls — create, export, visualize and manage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border border-white/20 hover:border-cyan-400/50"
            onClick={exportCSV}
          >
            <FileDown className="w-4 h-4 mr-2" /> Export CSV
          </Button>

          <Button
            onClick={openCreateModal}
            className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:shadow-[0_0_16px_rgba(168,85,247,0.45)]"
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Create Invoice
          </Button>
        </div>
      </motion.div>

      {/* Floating stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Invoices", value: invoices.length, accent: "text-cyan-300" },
          { label: "Paid (₹)", value: totalPaid, accent: "text-emerald-300" },
          { label: "Pending (₹)", value: totalPending, accent: "text-amber-300" },
          { label: "Overdue (₹)", value: totalOverdue, accent: "text-fuchsia-300" },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="relative bg-white/6 backdrop-blur-2xl border border-white/10 hover:shadow-[0_0_18px_rgba(168,85,247,0.25)] transition-all">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <CardHeader>
                <CardTitle className="text-sm text-gray-300">{stat.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${stat.accent}`}>
                  {stat.label.includes("₹") ? `₹${Number(stat.value || 0).toLocaleString("en-IN")}` : stat.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Invoices table */}
      <Card className="bg-white/6 backdrop-blur-2xl border border-white/10 shadow-lg overflow-hidden">
        <CardHeader className="flex justify-between items-center">
          <CardTitle>All Invoices</CardTitle>

          <div className="flex items-center gap-3">
            <Input
              placeholder="Search by name or ID..."
              className="w-[260px] bg-transparent border-white/20 text-white focus:ring-cyan-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <Select defaultValue="all" onValueChange={(v) => setStatusFilter(v)}>
              <SelectTrigger className="w-[140px] bg-transparent border-white/20">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="date" onValueChange={(v) => setSortBy(v)}>
              <SelectTrigger className="w-[140px] bg-transparent border-white/20">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="amount">Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan="6" className="text-center py-6 text-gray-400">
                      No invoices found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <motion.tr
                      key={invoice._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.01, backgroundColor: "rgba(255,255,255,0.02)" }}
                      className="transition-all"
                    >
                      <TableCell className="font-medium">{invoice.invoiceNumber || invoice._id}</TableCell>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>{new Date(invoice.invoiceDate).toLocaleDateString()}</TableCell>
                      <TableCell>{`₹${Number(invoice.totalAmount || 0).toLocaleString("en-IN")}`}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            invoice.status === "Paid"
                              ? "bg-green-500/20 text-green-300"
                              : invoice.status === "Pending"
                              ? "bg-yellow-500/20 text-yellow-300"
                              : "bg-fuchsia-500/20 text-fuchsia-300"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => downloadPDF(invoice)}
                        >
                          <Download className="w-4 h-4 text-cyan-400" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditModal(invoice)}
                        >
                          <Edit className="w-4 h-4 text-fuchsia-400" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(invoice)}
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Neon revenue chart */}
      <Card className="bg-white/6 backdrop-blur-2xl border border-white/10 shadow-lg">
        <CardHeader>
          <CardTitle>Monthly Revenue Trend (Paid)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ background: "#0b1220", border: "none", color: "#fff" }} 
                  formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                />
                <defs>
                  <linearGradient id="neonLine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <Line type="monotone" dataKey="revenue" stroke="url(#neonLine)" strokeWidth={3} dot={{ r: 4, stroke: "#fff" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Holographic Modal (create/edit) */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-3xl bg-white/6 backdrop-blur-2xl border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
              {currentInvoice ? "Edit Invoice" : "Create New Invoice"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customer">Customer</Label>
                <Select
                  onValueChange={(v) => handleFormChange("customer", v)}
                  value={formData.customer}
                >
                  <SelectTrigger id="customer" className="bg-transparent border-white/20 w-full" >
                    <SelectValue placeholder="Select a customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Status</Label>
                <Select
                  onValueChange={(v) => handleFormChange("status", v)}
                  value={formData.status}
                >
                  <SelectTrigger className="bg-transparent border-white/20 w-full">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Add Items</Label>
              <div className="flex gap-2">
                <Select onValueChange={setSelectedProductId} value={selectedProductId}>
                  <SelectTrigger className="w-[300px] bg-transparent border-white/20">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p._id} value={p._id}>
                        {p.name} — ₹{p.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  type="number"
                  className="w-24 bg-transparent border-white/20"
                  value={selectedProductQuantity}
                  onChange={(e) => setSelectedProductQuantity(Number(e.target.value))}
                  min={1}
                />

                <Button type="button" variant="outline" onClick={handleAddItemToForm}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Items in Invoice</Label>
              <div className="max-h-52 overflow-y-auto border rounded-md p-2 bg-white/2">
                {formData.items.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">No items added.</p>
                ) : (
                  formData.items.map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 p-2 bg-white/3 rounded">
                      <div className="flex-1">
                        <div className="font-medium">{it.name}</div>
                        <div className="text-sm text-gray-300">
                          ₹{(it.price || 0).toLocaleString("en-IN")} × {it.quantity} = ₹{((it.price || 0) * (it.quantity || 0)).toLocaleString("en-IN")}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={it.quantity}
                          min={1}
                          onChange={(e) => handleItemChange(idx, "quantity", Number(e.target.value))}
                          className="w-20 bg-transparent border-white/20"
                        />
                        <Input
                          type="number"
                          value={it.price}
                          step="0.01"
                          onChange={(e) => handleItemChange(idx, "price", Number(e.target.value))}
                          className="w-28 bg-transparent border-white/20"
                        />
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(idx)}>
                          <X className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-gray-300">Amount calculated automatically</div>
              <div className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">
                {formatCurrency(totalAmount)}
              </div>
            </div>

            {error && <div className="text-sm text-red-400 text-center">{error}</div>}

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-cyan-500 to-fuchsia-500">
                {isSubmitting ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : currentInvoice ? "Save Changes" : "Create Invoice"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Invoices;