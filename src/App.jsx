import { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag,
  LayoutDashboard,
  Plus,
  Trash2,
  Edit3,
  Search,
  Box,
  Info,
  DollarSign,
  X,
  Loader2,
  Moon,
  Sun,
  LayoutGrid,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { getProducts, createProduct, updateProduct, deleteProduct } from './services/api';

const App = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [formData, setFormData] = useState({
    productId: '',
    name: '',
    quantity: '',
    price: ''
  });

  // Theme management
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDarkMode]);

  // Initial load
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      toast.error('Could not load inventory');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading(editingProduct ? 'Updating product...' : 'Adding product...');

    try {
      if (editingProduct) {
        // Use the internal MockAPI ID (product_id) for the endpoint
        const apiId = editingProduct.product_id || editingProduct.id;
        await updateProduct(apiId, formData);
        toast.success('Product updated successfully', { id: loadingToast });
      } else {
        await createProduct(formData);
        toast.success('New product added', { id: loadingToast });
      }
      closeModal();
      fetchProducts();
    } catch (error) {
      toast.error('Operation failed', { id: loadingToast });
      console.error('Submit Error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      toast.error('Invalid Product ID');
      return;
    }

    toast('Delete this product permanently?', {
      action: {
        label: 'Confirm Delete',
        onClick: async () => {
          const loadingToast = toast.loading('Removing item...');
          try {
            await deleteProduct(id);
            toast.success('Product removed', { id: loadingToast });
            fetchProducts();
          } catch (error) {
            toast.error('Delete failed', { id: loadingToast });
            console.error('Delete Error:', error);
          }
        }
      },
    });
  };

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        productId: product.productId || '',
        name: product.name || '',
        quantity: product.quantity || '',
        price: product.price || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({ productId: '', name: '', quantity: '', price: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = products.reduce((acc, p) => acc + (parseFloat(p.price || 0) * parseInt(p.quantity || 0)), 0);
    const count = products.length;
    const inStock = products.filter(p => parseInt(p.quantity || 0) > 0).length;
    return { total, count, inStock };
  }, [products]);

  const filteredItems = products.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.productId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      <Toaster position="top-center" richColors />

      {/* Premium Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <Motion.div
            className="brand-icon"
            whileHover={{ rotate: 15, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <ShoppingBag size={24} strokeWidth={2.5} />
          </Motion.div>
          <span className="brand-text">Commerce<span className="text-primary">Pro</span></span>
        </div>

        <nav className="nav-links">
          <div className="nav-item active">
            <LayoutDashboard size={18} />
            Overview
          </div>
          <div className="nav-item">
            <LayoutGrid size={18} />
            Categories
          </div>
          <div className="nav-item">
            <TrendingUp size={18} />
            Analytics
          </div>
          <div className="nav-item">
            <AlertTriangle size={18} />
            Alerts
          </div>
        </nav>
      </aside>

      {/* Main Dashboard Area */}
      <main className="main-content">
        <Motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-title">
            <h1>Industrial Catalog</h1>
            <p>Precise inventory management & logistics</p>
          </div>

          <div className="header-actions">
            <div className="search-wrapper">
              <Search className="search-icon" size={18} />
              <input
                type="text"
                placeholder="Search inventory..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" onClick={() => openModal()}>
              <Plus size={18} /> Add Item
            </button>

            <button
              className="btn btn-icon glass"
              onClick={() => setIsDarkMode(!isDarkMode)}
            >
              {isDarkMode ? <Sun size={18} style={{ color: '#fbbf24' }} /> : <Moon size={18} />}
            </button>
          </div>
        </Motion.header>

        {/* Dynamic Stats Row */}
        <div className="stats-container">
          {[
            { label: 'Inventory Items', value: stats.count, icon: Box },
            { label: 'Total Value', value: `₹${stats.total.toLocaleString('en-IN')}`, icon: DollarSign },
            { label: 'In Stock Assets', value: stats.inStock, icon: Info, color: 'var(--primary)' }
          ].map((stat, i) => (
            <Motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="stat-card glass"
            >
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
            </Motion.div>
          ))}
        </div>

        {/* Animated Product List */}
        <Motion.div
          className="table-wrapper glass"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-3">
              <Loader2 className="animate-spin text-primary" size={32} />
              <span className="font-bold text-muted-foreground">Syncing Database...</span>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>SKU / ID</th>
                  <th>Available</th>
                  <th>Unit Price</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {filteredItems.map((product) => (
                    <Motion.tr
                      key={product.product_id || product.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      layout
                    >
                      <td><div className="font-bold">{product.name}</div></td>
                      <td><code className="text-xs bg-muted px-2 py-1 rounded">{product.productId || '-'}</code></td>
                      <td>{product.quantity}</td>
                      <td className="font-bold">₹{parseFloat(product.price || 0).toFixed(2)}</td>
                      <td>
                        <span className={`status-tag ${parseInt(product.quantity || 0) <= 0 ? 'status-low-stock' : 'status-in-stock'}`}>
                          {parseInt(product.quantity || 0) <= 0 ? 'Out of Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="flex gap-6 justify-end">
                          <button onClick={() => openModal(product)} className="btn-ghost p-2 rounded-lg transition-all hover:bg-accent hover:text-primary">
                            <Edit3 size={17} />
                          </button>
                          <button onClick={() => handleDelete(product.product_id || product.id)} className="btn-ghost p-2 rounded-lg transition-all hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </Motion.tr>
                  ))}
                </AnimatePresence>
                {!loading && filteredItems.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-10 text-muted-foreground italic">
                      No matching records found in the warehouse.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </Motion.div>
      </main>

      {/* Ultra-Premium Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="modal-backdrop">
            <Motion.div
              className="modal-sheet glass"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
            >
              <div className="modal-header flex justify-between items-center">
                <h2>{editingProduct ? 'Edit Asset' : 'New Asset'}</h2>
                <button onClick={closeModal} className="btn-ghost p-2 rounded-full hover:bg-accent transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-field">
                  <label>Asset Sku / Product ID</label>
                  <input
                    className="form-input"
                    value={formData.productId}
                    onChange={e => setFormData({ ...formData, productId: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Product Name</label>
                  <input
                    className="form-input"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-field">
                    <label>Quantity</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.quantity}
                      onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-full justify-center mt-4">
                  {editingProduct ? 'Save Changes' : 'Initialize Asset'}
                </button>
              </form>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Utility Helper for Lucide icons used in mapping */}
      <style>{`
        .absolute { position: absolute; }
        .left-4 { left: 1rem; }
        .top-1/2 { top: 50%; }
        .-translate-y-1/2 { transform: translateY(-50%); }
        .flex { display: flex; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }
        .justify-between { justify-content: space-between; }
        .py-20 { padding-top: 5rem; padding-bottom: 5rem; }
        .py-10 { padding-top: 2.5rem; padding-bottom: 2.5rem; }
        .gap-3 { gap: 0.75rem; }
        .gap-2 { gap: 0.5rem; }
        .gap-4 { gap: 1rem; }
        .gap-6 { gap: 1.5rem; }
        .gap-2.5 { gap: 0.625rem; }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .w-full { width: 100%; }
        .mt-4 { margin-top: 1rem; }
        .mb-8 { margin-bottom: 2rem; }
        .p-2 { padding: 0.5rem; }
        .rounded-lg { border-radius: 0.5rem; }
        .transition-colors { transition-property: color, background-color; transition-duration: 200ms; }
        .hover\\:text-primary:hover { color: var(--primary); }
        .hover\\:text-destructive:hover { color: var(--destructive); }
      `}</style>
    </div>
  );
};

export default App;
