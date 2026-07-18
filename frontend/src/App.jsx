import { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';


const api = axios.create({
  baseURL: 'http://localhost:8000',});

  
export default function App() {
  // --- States ---
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  
  // Modals
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState('add'); // 'add' or 'edit'
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    price: '',
    category: '',
    brand: '',
    description: ''
  });

  // --- Load Products from Backend API ---
  const fetchProducts = async () => {
    try {
      // Connect to the backend route to fetch all products
      const response = await api.get('/get_all_products');
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products from backend:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // --- Calculations ---
  const totalProducts = products.length;
  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
  const totalCategoriesCount = categories.length - 1; // Exclude 'All'

  // --- Filter & Sort Logic ---
  const filteredProducts = products
    .filter(product => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      
      const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0;
    });

  // --- Action Handlers ---
  const handleOpenAdd = () => {
    setFormType('add');
    setFormData({ id: '', name: '', price: '', category: '', brand: '', description: '' });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product) => {
    setFormType('edit');
    setFormData({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      brand: product.brand,
      description: product.description
    });
    setIsFormOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.category.trim() || !formData.brand.trim() || !formData.description.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    const priceVal = parseFloat(formData.price);

    if (isNaN(priceVal) || priceVal < 0) {
      alert('Price must be a valid positive number.');
      return;
    }

    try {
      if (formType === 'add') {
        const payload = {
          // The backend Product model requires an integer id.
          // Since the backend uses SQL database with primary key auto-increment,
          // sending 0 is a dummy ID which backend will override with the auto-generated database ID.
          id: 0,
          name: formData.name.trim(),
          brand: formData.brand.trim(),
          category: formData.category.trim(),
          price: priceVal,
          description: formData.description.trim()
        };
        // Connect to the backend POST endpoint to add a new product
        await api.post('/add_product', payload);
      } else {
        const payload = {
          id: parseInt(formData.id), // The existing product's ID as an integer
          name: formData.name.trim(),
          brand: formData.brand.trim(),
          category: formData.category.trim(),
          price: priceVal,
          description: formData.description.trim()
        };
        // Connect to the backend PUT endpoint. Note that the backend expects 'id' as a query parameter (e.g. ?id=X)
        await api.put(`/update_product?id=${payload.id}`, payload);
      }
      
      // Refresh the product list from backend database
      fetchProducts();
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error saving product to backend:", error);
      alert("Failed to save product. Check database connection and console logs.");
    }
  };

  const handleDelete = async (id, name) => {
    if (confirm(`Delete "${name}"?`)) {
      try {
        // Connect to the backend DELETE endpoint with path parameter id
        await api.delete(`/delete/${id}`);
        // Refresh product list from database
        fetchProducts();
        if (selectedProduct && selectedProduct.id === id) {
          setIsDetailOpen(false);
        }
      } catch (error) {
        console.error("Error deleting product from backend:", error);
        alert("Failed to delete product. Check console logs.");
      }
    }
  };

  const handleView = (product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="top-header">
        <div className="page-title">
          <h1>Product Inventory</h1>
          <p>Simple Client-Side E-Commerce Product Console</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          + New Product
        </button>
      </header>

      {/* Stats row */}
      <section className="stats-summary">
        <div className="stat-item">
          <span className="stat-item-label">Total Products</span>
          <span className="stat-item-value">{totalProducts}</span>
        </div>
        <div className="stat-item">
          <span className="stat-item-label">Total Categories</span>
          <span className="stat-item-value">{totalCategoriesCount}</span>
        </div>
      </section>

      {/* Controls row */}
      <section className="controls-row">
        <input
          type="text"
          placeholder="Search name, brand, category, description..."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select
          className="select-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          {categories.filter(c => c !== 'All').map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          className="select-filter"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="price-asc">Price (Low to High)</option>
          <option value="price-desc">Price (High to Low)</option>
        </select>
      </section>

      {/* Product List */}
      <section className="content-card">
        <div className="table-wrapper">
          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try clearing your search or add a new product to start.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td style={{ fontWeight: '500' }}>{product.name}</td>
                    <td>{product.brand}</td>
                    <td>
                      <span className="badge badge-info">{product.category}</span>
                    </td>
                    <td style={{ fontWeight: '600' }}>
                      ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="action-link" onClick={() => handleView(product)}>View</button>
                        <button className="action-link" onClick={() => handleOpenEdit(product)}>Edit</button>
                        <button className="action-link delete" onClick={() => handleDelete(product.id, product.name)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* --- Detail Modal --- */}
      {isDetailOpen && selectedProduct && (
        <div className="modal-overlay" onClick={() => setIsDetailOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Product Specifications</h3>
              <button className="modal-close" onClick={() => setIsDetailOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="specs-list">
                <div className="spec-row">
                  <span className="spec-label">Product Name:</span>
                  <span className="spec-value" style={{ fontWeight: '600' }}>{selectedProduct.name}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Brand:</span>
                  <span className="spec-value">{selectedProduct.brand}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Category:</span>
                  <span className="spec-value">
                    <span className="badge badge-info">{selectedProduct.category}</span>
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Unit Price:</span>
                  <span className="spec-value" style={{ fontWeight: '600', color: 'var(--color-primary)' }}>
                    ₹{selectedProduct.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Internal ID:</span>
                  <span className="spec-value" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{selectedProduct.id}</span>
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                  <span className="spec-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Description:</span>
                  <div className="spec-desc-box">{selectedProduct.description}</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => {
                setIsDetailOpen(false);
                handleOpenEdit(selectedProduct);
              }}>Edit</button>
              <button className="btn btn-primary" onClick={() => setIsDetailOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* --- Form Modal --- */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{formType === 'add' ? 'Add E-Commerce Product' : 'Edit Product Specifications'}</h3>
              <button className="modal-close" onClick={() => setIsFormOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Mechanical Gaming Keyboard"
                    className="form-control"
                    value={formData.name}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="form-group row">
                  <div className="field">
                    <label className="form-label">Brand Name *</label>
                    <input
                      type="text"
                      name="brand"
                      required
                      placeholder="e.g. KeyClick"
                      className="form-control"
                      value={formData.brand}
                      onChange={handleFormChange}
                    />
                  </div>
                  <div className="field">
                    <label className="form-label">Category *</label>
                    <input
                      type="text"
                      name="category"
                      required
                      placeholder="e.g. Electronics, Furniture"
                      className="form-control"
                      value={formData.category}
                      onChange={handleFormChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Unit Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    required
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="form-control"
                    value={formData.price}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description"
                    required
                    placeholder="Provide description highlights..."
                    className="form-control"
                    value={formData.description}
                    onChange={handleFormChange}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsFormOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {formType === 'add' ? 'Create' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
