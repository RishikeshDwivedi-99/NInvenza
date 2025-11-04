import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Package, DollarSign, Layers, Edit, Trash2, Loader2 } from "lucide-react";
import api from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card"; // Import Card components
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import ProductModal from "../components/modals/ProductModal";

const COLORS = ["#6366F1", "#22C55E", "#F59E0B", "#EF4444"];

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // --- Modal State ---
  const [showModal, setShowModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await api.get("/products");
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to fetch products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // --- Handlers ---
  const handleSaveProduct = async (productData) => {
    setIsSubmitting(true);
    setError("");
    try {
      if (currentProduct) {
        // UPDATE
        const res = await api.put(`/products/${currentProduct._id}`, productData);
        setProducts(prev => 
          prev.map(p => (p._id === currentProduct._id ? res.data : p))
        );
      } else {
        // CREATE
        const res = await api.post("/products", productData);
        setProducts(prev => [res.data, ...prev]);
      }
      setShowModal(false);
      setCurrentProduct(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );
    if (confirmed) {
      try {
        await api.delete(`/products/${product._id}`);
        setProducts(prev => prev.filter(p => p._id !== product._id));
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete product.");
      }
    }
  };

  const handleAddClick = () => {
    setCurrentProduct(null);
    setShowModal(true);
    setError("");
  };

  const handleEditClick = (product) => {
    setCurrentProduct(product);
    setShowModal(true);
    setError("");
  };
  
  // --- Data Logic ---
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const avgPrice = products.length
    ? (products.reduce((sum, p) => sum + parseFloat(p.price || 0), 0) / products.length)
    : 0;

  const categoryGroups = products.reduce((acc, p) => {
    const cat = p.category || "Uncategorized";
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const categoryCount = Object.keys(categoryGroups).length;
  const pieData = Object.entries(categoryGroups).map(([name, value]) => ({ name, value }));

  // --- Stat Cards (Using shadcn styling) ---
  const cards = [
    { title: "Total Products", value: products.length, icon: Package, color: "text-indigo-500" },
    { title: "Average Price (₹)", value: avgPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 }), icon: DollarSign, color: "text-green-500" },
    { title: "Categories", value: categoryCount, icon: Layers, color: "text-pink-500" },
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <Package className="h-7 w-7" /> Products
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-md">
            Manage your inventory and view analytics.
          </p>
        </div>
        <Button
          onClick={handleAddClick}
          className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add Product
        </Button>
      </div>

      {/* --- Stat Cards (Refactored) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                  {card.title === "Average Price (₹)" && "₹"}
                  {card.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* --- Charts (Refactored) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Product Prices Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filteredProducts.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value}`} />
                  <Bar dataKey="price" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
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
              <CardTitle>Products by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    label
                  >
                    {pieData.map((entry, index) => (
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

      {/* --- Table (Refactored) --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Product List</CardTitle>
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-muted-foreground border-b dark:border-gray-700">
                  <tr>
                    <th className="p-3 font-medium">Name</th>
                    <th className="p-3 font-medium">SKU</th>
                    <th className="p-3 font-medium">Price</th>
                    <th className="p-3 font-medium">Category</th>
                    <th className="p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr
                      key={p._id}
                      className="border-b dark:border-gray-700 hover:bg-muted/50"
                    >
                      <td className="p-3 font-medium text-gray-800 dark:text-gray-100">{p.name}</td>
                      <td className="p-3 text-muted-foreground">{p.sku}</td>
                      <td className="p-3 font-semibold">₹{p.price}</td>
                      <td className="p-3 text-muted-foreground">
                        {p.category || "Uncategorized"}
                      </td>
                      <td className="p-3 flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(p)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(p)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
             {filteredProducts.length === 0 && (
              <p className="text-center p-4 text-muted-foreground">No products found.</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Modal Render */}
      {showModal && (
        <ProductModal 
          product={currentProduct}
          onSave={handleSaveProduct}
          onClose={() => setShowModal(false)}
          isSubmitting={isSubmitting}
          error={error}
        />
      )}
    </div>
  );
};

export default Products;