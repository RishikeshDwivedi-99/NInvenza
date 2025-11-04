import React, { useState, useMemo, useEffect } from "react";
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
// --- Import Table Components ---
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
  Download,
  Filter,
  FileDown,
  Loader2,
  Edit,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../lib/api";
import { motion } from "framer-motion";

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    customer: "",
    status: "Pending",
    items: [],
  });

  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedProductQuantity, setSelectedProductQuantity] = useState(1);

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [invRes, custRes, prodRes] = await Promise.all([
          api.get("/invoices"),
          api.get("/customers"),
          api.get("/products"),
        ]);
        setInvoices(invRes.data);
        setCustomers(custRes.data);
        setProducts(prodRes.data);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to fetch data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute total amount for the modal
  const totalAmount = useMemo(() => {
    return formData.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }, [formData.items]);

  // Filter + sort invoices
  const filteredInvoices = useMemo(() => {
    let filtered = invoices.filter((inv) => {
      const customerName = inv.customerName || "";
      const invoiceId = inv.invoiceNumber || inv._id;
      const matchesSearch =
        customerName.toLowerCase().includes(search.toLowerCase()) ||
        invoiceId.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    if (sortBy === "date") {
      filtered.sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate));
    } else if (sortBy === "amount") {
      filtered.sort((a, b) => b.totalAmount - a.totalAmount);
    }
    return filtered;
  }, [invoices, search, statusFilter, sortBy]);

  // Generate single invoice PDF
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
    
    const statusColor = invoice.status === "Paid" ? [0, 128, 0] : invoice.status === "Pending" ? [255, 165, 0] : [255, 0, 0];
    doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.text(`${invoice.status}`, 155, 52);
    doc.setTextColor(0, 0, 0);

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
    const tableBody = invoice.items.map(item => [
      item.name,
      item.quantity,
      item.price.toLocaleString('en-IN'),
      (item.quantity * item.price).toLocaleString('en-IN')
    ]);

    autoTable(doc, {
      startY: 100,
      head: tableHead,
      body: tableBody,
      theme: 'striped',
      headStyles: { fillColor: [22, 160, 133] },
    });

    const finalY = doc.lastAutoTable.finalY || 120;
    autoTable(doc, {
      startY: finalY + 10,
      body: [
        ['Subtotal', `₹ ${invoice.totalAmount.toLocaleString('en-IN')}`],
        [{ content: 'Total', styles: { fontStyle: 'bold' } }, { content: `₹ ${invoice.totalAmount.toLocaleString('en-IN')}`, styles: { fontStyle: 'bold' } }]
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


  // Export CSV
  const exportCSV = () => {
    const headers = ["Invoice ID,Customer,Date,Amount,Status"];
    const rows = invoices.map(
      (i) =>
        `${i.invoiceNumber || i._id},${i.customerName},${new Date(
          i.invoiceDate
        ).toLocaleDateString()},${i.totalAmount},${i.status}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "invoices.csv";
    link.click();
  };

  // Totals
  const totalPaid = invoices
    .filter((i) => i.status === "Paid")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);
  const totalPending = invoices
    .filter((i) => i.status === "Pending")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);
  const totalOverdue = invoices
    .filter((i) => i.status === "Overdue")
    .reduce((a, i) => a + (i.totalAmount || 0), 0);

  // Chart data
  const chartData = useMemo(() => {
    const grouped = {};
    invoices.forEach((inv) => {
      const month = new Date(inv.invoiceDate).toISOString().slice(0, 7);
      if (inv.status === "Paid") {
        grouped[month] = (grouped[month] || 0) + (inv.totalAmount || 0);
      }
    });
    return Object.keys(grouped).map((month) => ({
      month,
      revenue: grouped[month],
    }));
  }, [invoices]);

  // Handlers
  const resetFormData = () => {
    setFormData({ customer: "", status: "Pending", items: [] });
    setSelectedProductId("");
    setSelectedProductQuantity(1);
  };

  const handleOpenModal = (invoice = null) => {
    setError("");
    if (invoice) {
      setCurrentInvoice(invoice);
      setFormData({
        customer: invoice.customer,
        status: invoice.status,
        items: invoice.items,
      });
    } else {
      setCurrentInvoice(null);
      resetFormData();
    }
    setIsModalOpen(true);
  };

  const handleAddItemToForm = () => {
    if (!selectedProductId || selectedProductQuantity < 1) return;
    const product = products.find((p) => p._id === selectedProductId);
    if (!product) return;

    const existingItemIndex = formData.items.findIndex(
      (item) => item.product === product._id
    );

    if (existingItemIndex > -1) {
      const newItems = [...formData.items];
      newItems[existingItemIndex].quantity += parseInt(
        selectedProductQuantity,
        10
      );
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
            price: product.price,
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

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const customerName =
      customers.find((c) => c._id === formData.customer)?.name || "";

    const dataToSave = {
      customer: formData.customer,
      customerName,
      status: formData.status,
      items: formData.items.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount,
    };

    if (!dataToSave.customer || dataToSave.items.length === 0) {
      setError("Please select a customer and add at least one item.");
      setIsSubmitting(false);
      return;
    }

    try {
      if (currentInvoice) {
        const res = await api.put(
          `/invoices/${currentInvoice._id}`,
          dataToSave
        );
        setInvoices((prev) =>
          prev.map((inv) =>
            inv._id === currentInvoice._id ? res.data : inv
          )
        );
      } else {
        const res = await api.post("/invoices", dataToSave);
        setInvoices((prev) => [res.data, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save invoice.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (invoice) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete invoice ${
        invoice.invoiceNumber || invoice._id
      }?`
    );
    if (confirmed) {
      try {
        await api.delete(`/invoices/${invoice._id}`);
        setInvoices((prev) => prev.filter((inv) => inv._id !== invoice._id));
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete invoice.");
      }
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-80px)]">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              📄 Invoices
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage, track & export your billing data efficiently.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={exportCSV}>
              <FileDown className="h-4 w-4 mr-2" /> Export CSV
            </Button>
            <Button onClick={() => handleOpenModal()}>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Invoice
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{invoices.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Paid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalPaid.toLocaleString('en-IN')}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalPending.toLocaleString('en-IN')}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">₹{totalOverdue.toLocaleString('en-IN')}</div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader className="flex flex-row justify-between items-center">
            <CardTitle>All Invoices</CardTitle>
            <div className="flex flex-wrap gap-3 items-center">
              <Input
                placeholder="Search by name or ID..."
                className="w-[250px]"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Select onValueChange={setStatusFilter} defaultValue="all">
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              <Select onValueChange={setSortBy} defaultValue="date">
                <SelectTrigger className="w-[150px]">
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice ID</TableHead>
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
                    <TableCell colSpan="6" className="text-center text-muted-foreground h-24">
                      No invoices found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <TableRow key={invoice._id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber || invoice._id}</TableCell>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>{new Date(invoice.invoiceDate).toLocaleDateString()}</TableCell>
                      <TableCell>₹{invoice.totalAmount.toLocaleString("en-IN")}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            invoice.status === "Paid"
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : invoice.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => downloadPDF(invoice)}>
                          <Download className="h-4 w-4 mr-1" /> PDF
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleOpenModal(invoice)}>
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(invoice)}>
                          <Trash2 className="h-4 w-4 mr-1" /> Delete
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

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card>
          <CardHeader><CardTitle>Monthly Revenue Trend (Paid)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {currentInvoice ? "Edit Invoice" : "Create New Invoice"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave}>
            <div className="grid grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customer">Customer</Label>
                  <Select
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, customer: value }))
                    }
                    value={formData.customer}
                    required
                  >
                    <SelectTrigger id="customer">
                      <SelectValue placeholder="Select a customer">
                        {customers.find((c) => c._id === formData.customer)
                          ?.name}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer._id} value={customer._id}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, status: value }))
                    }
                    value={formData.status}
                  >
                    <SelectTrigger>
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

              <div className="space-y-4">
                <Label>Add Items</Label>
                <div className="flex gap-2">
                  <Select
                    onValueChange={setSelectedProductId}
                    value={selectedProductId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((p) => (
                        <SelectItem key={p._id} value={p._id}>
                          {p.name} (₹{p.price})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Qty"
                    className="w-20"
                    value={selectedProductQuantity}
                    onChange={(e) =>
                      setSelectedProductQuantity(e.target.value)
                    }
                    min="1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleAddItemToForm}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Items in Invoice</Label>
              <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-2">
                {formData.items.length === 0 ? (
                  <p className="text-sm text-center text-muted-foreground">
                    No items added.
                  </p>
                ) : (
                  formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-2 bg-muted/50 rounded"
                    >
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} x ₹{item.price} = ₹
                          {item.quantity * item.price}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                      >
                        <X className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <h3 className="text-xl font-bold text-right mt-4">
              Total: ₹{totalAmount.toFixed(2)}
            </h3>
            {error && (
              <p className="text-red-500 text-sm text-center mt-2">{error}</p>
            )}

            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Save Invoice"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Invoices;