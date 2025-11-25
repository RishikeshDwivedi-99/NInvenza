import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Package,
  DollarSign,
  Layers,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import api from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import ProductModal from "../components/modals/ProductModal";
// Assuming you have this helper, as it's in the target style
import { formatCurrency } from "../lib/utils";

// Using the COLORS from the target style
const COLORS = ["#22d3ee", "#a78bfa", "#f59e0b", "#ef4444", "#ec4899", "#34d399"];

// --- MOCK DATA ---
const mockProducts = [
  {
    _id: "prod_1",
    name: "Holo-Projector",
    sku: "SKU-HOLO-001",
    price: 2500,
    category: "Electronics",
  },
  {
    _id: "prod_2",
    name: "Quantum-CPU",
    sku: "SKU-QCPU-002",
    price: 7800,
    category: "Components",
  },
  {
    _id: "prod_3",
    name: "Cyberdeck",
    sku: "SKU-CDECK-003",
    price: 1200,
    category: "Computers",
  },
  {
    _id: "prod_4",
    name: "Neuro-Interface",
    sku: "SKU-NEURO-004",
    price: 3100,
    category: "Bio-Tech",
  },
  {
    _id: "prod_5",
    name: "Plasma Rifle",
    sku: "SKU-PLAS-005",
    price: 4500,
    category: "Weapons",
  },
  {
    _id: "prod_6",
    name: "Data-Slate",
    sku: "SKU-SLATE-006",
    price: 850,
    category: "Electronics",
  },
];
// --- END MOCK DATA ---

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch products (using the mounted check from target style)
  useEffect(() => {
    let mounted = true;
    const fetchProducts = async () => {
      try {
        setLoading(true);

        // --- MOCK DATA IMPLEMENTATION ---
        // To use real data, comment out this line and uncomment the API call below
        setProducts(mockProducts);
        // --- END MOCK DATA ---

        /* // --- ORIGINAL API CALL ---
        const res = await api.get("/products");
        if (!mounted) return;
        setProducts(res.data || []);
        */
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to fetch products.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProducts();
    return () => { mounted = false; };
  }, []);

  // Handlers for modal open
  const handleAddClick = () => {
    setCurrentProduct(null);
    setError("");
    setShowModal(true);
  };

  const handleEditClick = (product) => {
    setCurrentProduct(product);
    setError("");
    setShowModal(true);
  };

  // Save (create or update)
  const handleSaveProduct = async (productData) => {
    setIsSubmitting(true);
    setError("");
    
    // --- MOCK SAVE ---
    // This simulates a save without an API call
    try {
      if (currentProduct) {
        // Update
        const updatedProduct = { ...currentProduct, ...productData };
        setProducts((prev) => prev.map((p) => (p._id === currentProduct._id ? updatedProduct : p)));
      } else {
        // Create
        const newProduct = { _id: `prod_mock_${products.length + 1}`, ...productData };
        setProducts((prev) => [newProduct, ...prev]);
      }
      setShowModal(false);
      setCurrentProduct(null);
    } catch (err) {
      console.error("Save product error:", err);
      setError("Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
    // --- END MOCK SAVE ---

    /* // --- ORIGINAL SAVE LOGIC ---
    try {
      if (currentProduct) {
        // Update
        const res = await api.put(`/products/${currentProduct._id}`, productData);
        setProducts((prev) => prev.map((p) => (p._id === currentProduct._id ? res.data : p)));
      } else {
        // Create
        const res = await api.post("/products", productData);
        setProducts((prev) => [res.data, ...prev]);
      }
      setShowModal(false);
      setCurrentProduct(null);
    } catch (err) {
      console.error("Save product error:", err);
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
    */
  };

  // Delete
  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${product.name}?`);
    if (!confirmed) return;

    // --- MOCK DELETE ---
    setProducts((prev) => prev.filter((p) => p._id !== product._id));
    // --- END MOCK DELETE ---

    /* // --- ORIGINAL DELETE LOGIC ---
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      console.error("Delete product error:", err);
      alert(err.response?.data?.message || "Failed to delete product.");
    }
    */
  };

  // Filtered list
  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      (p.name || "").toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  // Stats (using useMemo as in the target style)
  const avgPrice = useMemo(() => {
    if (!products.length) return 0;
    const sum = products.reduce((s, p) => s + (parseFloat(p.price) || 0), 0);
    return sum / products.length;
  }, [products]);

  const categoryGroups = useMemo(() => {
    return products.reduce((acc, p) => {
      const cat = p.category || "Uncategorized";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});
  }, [products]);

  const pieData = useMemo(
    () => Object.entries(categoryGroups).map(([name, value]) => ({ name, value })),
    [categoryGroups]
  );

  // Loading state (styled like target)
  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-80px)] text-cyan-400">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  // JSX from the target style
  return (
    <div className="relative p-8 space-y-6 text-white overflow-visible">
      {/* Ambient neon orbs */}
      <div className="absolute -left-20 -top-40 w-[420px] h-[420px] rounded-full bg-cyan-500/25 blur-3xl -z-20 animate-pulse" />
      <div className="absolute right-[-80px] top-12 w-[360px] h-[360px] rounded-full bg-fuchsia-500/20 blur-3xl -z-20 animate-pulse" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent flex items-center gap-3">
              <Package className="w-7 h-7 text-cyan-300" /> Products
            </h1>
            <p className="text-sm text-gray-300 mt-1">
              Manage inventory items and view real-time analytics in holographic mode.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[300px] bg-transparent border-white/20 text-white"
            />
            <Button
              onClick={handleAddClick}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:shadow-[0_0_18px_rgba(168,85,247,0.35)]"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "Total Products", value: products.length, icon: Package, accent: "text-cyan-300" },
          { title: "Average Price", value: `₹${avgPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, icon: DollarSign, accent: "text-emerald-300" },
          { title: "Categories", value: Object.keys(categoryGroups).length, icon: Layers, accent: "text-fuchsia-300" },
        ].map((card, idx) => (
          <motion.div key={card.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}>
            <Card className="relative bg-white/6 backdrop-blur-2xl border border-white/8 hover:shadow-[0_0_18px_rgba(168,85,247,0.2)]">
              <CardHeader className="flex items-center justify-between">
                <CardTitle className="text-sm text-gray-300">{card.title}</CardTitle>
                <card.icon className={`w-5 h-5 ${card.accent}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${card.accent}`}>
                  {card.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="bg-white/6 backdrop-blur-2xl border border-white/8">
            <CardHeader>
              <CardTitle>Product Price Snapshot</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={filteredProducts.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0b1220" />
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: "#071023", border: "none", color: "#fff" }}
                      formatter={(value) => `₹${value}`}
                    />
                    <Bar dataKey="price" radius={[6, 6, 0, 0]}>
                      {filteredProducts.slice(0, 10).map((item, i) => (
                        <Cell key={item._id || i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="bg-white/6 backdrop-blur-2xl border border-white/8">
            <CardHeader>
              <CardTitle>Products by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={40} label>
                      {pieData.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#071023", border: "none", color: "#fff" }} />
                    <Legend verticalAlign="bottom" wrapperStyle={{ color: "#94a3b8" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Product table */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-white/6 backdrop-blur-2xl border border-white/8 overflow-hidden">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Product List</CardTitle>
            <div className="text-sm text-gray-400">Showing {filteredProducts.length} results</div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-300 border-b border-white/6">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Category</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((p) => (
                    <motion.tr
                      key={p._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ scale: 1.01, backgroundColor: "rgba(255,255,255,0.02)" }}
                      className="transition-all border-b border-white/6"
                    >
                      <td className="p-3 font-medium">{p.name}</td>
                      <td className="p-3 text-gray-300">{p.sku}</td>
                      <td className="p-3 font-semibold">{formatCurrency(p.price)}</td>
                      <td className="p-3 text-gray-300">{p.category || "Uncategorized"}</td>
                      <td className="p-3 text-right flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(p)}>
                          <Edit className="w-4 h-4 text-fuchsia-400" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(p)}>
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <div className="p-6 text-center text-gray-400">No products found.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Product modal (inherits app theme) */}
      {showModal && (
        <ProductModal
          product={currentProduct}
          onSave={handleSaveProduct}
          onClose={() => {
            setShowModal(false);
            setCurrentProduct(null);
          }}
          isSubmitting={isSubmitting}
          error={error}
        />
      )}
    </div>
  );
}