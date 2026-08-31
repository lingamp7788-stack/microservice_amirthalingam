const { useState, useEffect, useMemo, useCallback } = React;

// Backend Microservices Endpoints
const PRODUCT_SERVICE_URL = 'http://localhost:8081/api/products';
const ORDER_SERVICE_URL = 'http://localhost:8082/api/orders';

// Fallback seed catalog for offline / instant demo
const INITIAL_PRODUCTS = [
    {
        id: 1,
        name: 'Apple MacBook Air M3',
        description: '13.6-inch Liquid Retina display, 8GB Unified Memory, 256GB SSD storage',
        price: 1099.99,
        stockQuantity: 15,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60'
    },
    {
        id: 2,
        name: 'Sony WH-1000XM5 Headphones',
        description: 'Industry Leading Noise Canceling with Auto NC Optimizer, 30hr battery life',
        price: 349.99,
        stockQuantity: 25,
        category: 'Audio',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'
    },
    {
        id: 3,
        name: 'Logitech MX Master 3S',
        description: 'Performance Wireless Mouse, Quiet Clicks, 8K DPI Sensor, Bluetooth & USB-C',
        price: 99.99,
        stockQuantity: 40,
        category: 'Accessories',
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60'
    },
    {
        id: 4,
        name: 'Keychron K2 Keyboard',
        description: 'Wireless Bluetooth / USB-C mechanical keyboard with Gateron Brown switches',
        price: 79.99,
        stockQuantity: 30,
        category: 'Accessories',
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60'
    },
    {
        id: 5,
        name: 'Dell UltraSharp 27" 4K',
        description: 'U2723QE IPS Black technology, 4K UHD, USB-C Hub, 100% sRGB',
        price: 549.99,
        stockQuantity: 10,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60'
    },
    {
        id: 6,
        name: 'Samsung Galaxy S24 Ultra',
        description: 'AI-powered flagship smartphone, 200MP camera, Snapdragon 8 Gen 3, S-Pen',
        price: 1299.99,
        stockQuantity: 18,
        category: 'Mobile',
        imageUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60'
    }
];

// Main React App Component
function App() {
    const [activeTab, setActiveTab] = useState('catalog');
    const [products, setProducts] = useState(INITIAL_PRODUCTS);
    const [orders, setOrders] = useState([]);
    const [cart, setCart] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [serviceHealth, setServiceHealth] = useState({ product: false, order: false });
    const [toasts, setToasts] = useState([]);

    // Product Modal State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Toast Trigger
    const showToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3500);
    }, []);

    // Check Microservice Health
    const checkHealth = useCallback(async () => {
        let pLive = false;
        let oLive = false;

        try {
            const pRes = await fetch(`${PRODUCT_SERVICE_URL}/health`, { signal: AbortSignal.timeout(2000) });
            pLive = pRes.ok;
        } catch (_) {
            pLive = false;
        }

        try {
            const oRes = await fetch(`${ORDER_SERVICE_URL}/health`, { signal: AbortSignal.timeout(2000) });
            oLive = oRes.ok;
        } catch (_) {
            oLive = false;
        }

        setServiceHealth({ product: pLive, order: oLive });
    }, []);

    // Fetch Products from Product Service (8081)
    const fetchProducts = useCallback(async () => {
        try {
            const res = await fetch(PRODUCT_SERVICE_URL, { signal: AbortSignal.timeout(2500) });
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setProducts(data);
                }
            }
        } catch (err) {
            console.warn('Product Service offline, using local state.', err);
        }
    }, []);

    // Fetch Orders from Order Service (8082)
    const fetchOrders = useCallback(async () => {
        try {
            const res = await fetch(ORDER_SERVICE_URL, { signal: AbortSignal.timeout(2500) });
            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            }
        } catch (err) {
            console.warn('Order Service offline, using local state.', err);
        }
    }, []);

    useEffect(() => {
        checkHealth();
        fetchProducts();
        fetchOrders();
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, [checkHealth, fetchProducts, fetchOrders]);

    // Cart Operations
    const addToCart = (product) => {
        if (product.stockQuantity <= 0) {
            showToast('This product is out of stock!', 'error');
            return;
        }

        setCart(prevCart => {
            const existing = prevCart.find(item => item.productId === product.id);
            if (existing) {
                if (existing.quantity >= product.stockQuantity) {
                    showToast(`Cannot add more. Only ${product.stockQuantity} in stock!`, 'warning');
                    return prevCart;
                }
                showToast(`Added another "${product.name}" to cart!`, 'success');
                return prevCart.map(item =>
                    item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                showToast(`Added "${product.name}" to cart!`, 'success');
                return [...prevCart, {
                    productId: product.id,
                    name: product.name,
                    price: Number(product.price),
                    imageUrl: product.imageUrl,
                    quantity: 1,
                    maxStock: product.stockQuantity
                }];
            }
        });
    };

    const updateCartQty = (productId, delta) => {
        setCart(prevCart => {
            return prevCart.map(item => {
                if (item.productId === productId) {
                    const newQty = item.quantity + delta;
                    if (newQty <= 0) return null;
                    if (newQty > item.maxStock) {
                        showToast(`Max stock limit (${item.maxStock}) reached.`, 'warning');
                        return item;
                    }
                    return { ...item, quantity: newQty };
                }
                return item;
            }).filter(Boolean);
        });
    };

    // Checkout Handler (Calls Order Service Port 8082)
    const handleCheckout = async (customerData) => {
        if (cart.length === 0) {
            showToast('Your cart is empty!', 'warning');
            return;
        }

        const payload = {
            customerName: customerData.name,
            customerEmail: customerData.email,
            shippingAddress: customerData.address,
            items: cart.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }))
        };

        try {
            if (serviceHealth.order) {
                const res = await fetch(ORDER_SERVICE_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.message || 'Order failed to process.');
                }

                const placedOrder = await res.json();
                setOrders(prev => [placedOrder, ...prev]);
                showToast(`Order Placed! Order ID: ${placedOrder.orderNumber}`, 'success');
            } else {
                // Offline demo mode simulation
                const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
                const mockOrder = {
                    id: Date.now(),
                    orderNumber: 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
                    customerName: customerData.name,
                    customerEmail: customerData.email,
                    shippingAddress: customerData.address,
                    totalAmount: subtotal * 1.08,
                    orderStatus: 'CONFIRMED',
                    orderDate: new Date().toISOString(),
                    items: cart.map(item => ({
                        id: Date.now() + Math.random(),
                        productId: item.productId,
                        productName: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        subtotal: item.price * item.quantity
                    }))
                };

                // Deduct local stock
                setProducts(prevProds =>
                    prevProds.map(p => {
                        const cartItem = cart.find(ci => ci.productId === p.id);
                        return cartItem ? { ...p, stockQuantity: Math.max(0, p.stockQuantity - cartItem.quantity) } : p;
                    })
                );

                setOrders(prev => [mockOrder, ...prev]);
                showToast(`(Demo Mode) Order Placed! ${mockOrder.orderNumber}`, 'success');
            }

            setCart([]);
            setIsCartOpen(false);
            fetchProducts();
            fetchOrders();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Product CRUD Operations (Calls Product Service Port 8081)
    const handleSaveProduct = async (productData) => {
        try {
            if (serviceHealth.product) {
                if (productData.id) {
                    // Update
                    const res = await fetch(`${PRODUCT_SERVICE_URL}/${productData.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(productData)
                    });
                    if (!res.ok) throw new Error('Failed to update product');
                    showToast('Product updated successfully!', 'success');
                } else {
                    // Create
                    const res = await fetch(PRODUCT_SERVICE_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(productData)
                    });
                    if (!res.ok) throw new Error('Failed to create product');
                    showToast('Product created successfully!', 'success');
                }
            } else {
                // Local simulation
                if (productData.id) {
                    setProducts(prev => prev.map(p => p.id === productData.id ? { ...p, ...productData } : p));
                } else {
                    setProducts(prev => [{ id: Date.now(), ...productData }, ...prev]);
                }
                showToast('(Demo Mode) Product saved!', 'success');
            }

            setIsProductModalOpen(false);
            setEditingProduct(null);
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            if (serviceHealth.product) {
                const res = await fetch(`${PRODUCT_SERVICE_URL}/${productId}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to delete product');
                showToast('Product deleted successfully!', 'success');
            } else {
                setProducts(prev => prev.filter(p => p.id !== productId));
                showToast('(Demo Mode) Product deleted!', 'success');
            }
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Order Status Update
    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            if (serviceHealth.order) {
                const res = await fetch(`${ORDER_SERVICE_URL}/${orderId}/status?status=${newStatus}`, { method: 'PUT' });
                if (!res.ok) throw new Error('Failed to update order status');
                showToast(`Status updated to ${newStatus}`, 'success');
            } else {
                setOrders(prev => prev.map(o => o.id === orderId ? { ...o, orderStatus: newStatus } : o));
                showToast(`(Demo Mode) Status updated to ${newStatus}`, 'success');
            }
            fetchOrders();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order? This will restore inventory stock.')) return;
        try {
            if (serviceHealth.order) {
                const res = await fetch(`${ORDER_SERVICE_URL}/${orderId}`, { method: 'DELETE' });
                if (!res.ok) throw new Error('Failed to cancel order');
                showToast('Order cancelled and stock restored!', 'success');
            } else {
                setOrders(prev => {
                    const ord = prev.find(o => o.id === orderId);
                    if (ord && ord.items) {
                        setProducts(prods => prods.map(p => {
                            const item = ord.items.find(i => i.productId === p.id);
                            return item ? { ...p, stockQuantity: p.stockQuantity + item.quantity } : p;
                        }));
                    }
                    return prev.map(o => o.id === orderId ? { ...o, orderStatus: 'CANCELLED' } : o);
                });
                showToast('(Demo Mode) Order cancelled and stock restored!', 'success');
            }
            fetchProducts();
            fetchOrders();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // Filtered Products
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesCat = selectedCategory === 'ALL' || (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase());
            const term = searchQuery.toLowerCase().trim();
            const matchesSearch = !term ||
                (p.name && p.name.toLowerCase().includes(term)) ||
                (p.description && p.description.toLowerCase().includes(term)) ||
                (p.category && p.category.toLowerCase().includes(term));
            return matchesCat && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <div>
            {/* Top Microservice Status Bar */}
            <div className="system-status-bar">
                <div className="container status-flex">
                    <div className="status-title">
                        <i className="fa-brands fa-react" style={{ color: '#61dafb', marginRight: '6px' }}></i>
                        <strong>React 18</strong> • Microservices Live Status
                    </div>
                    <div className="status-badges">
                        <div className={`service-chip ${serviceHealth.product ? 'online' : 'offline'}`}>
                            <span className="pulse-dot"></span>
                            <span className="chip-label">Product Service (8081):</span>
                            <span className="chip-status">{serviceHealth.product ? 'ONLINE' : 'OFFLINE (Demo Mode)'}</span>
                        </div>
                        <div className={`service-chip ${serviceHealth.order ? 'online' : 'offline'}`}>
                            <span className="pulse-dot"></span>
                            <span className="chip-label">Order Service (8082):</span>
                            <span className="chip-status">{serviceHealth.order ? 'ONLINE' : 'OFFLINE (Demo Mode)'}</span>
                        </div>
                        <button className="btn-icon" onClick={() => { showToast('Checking health...', 'info'); checkHealth(); }} title="Re-check Health">
                            <i className="fa-solid fa-rotate-right"></i>
                        </button>
                    </div>
                </div>
            </div>

            {/* Header */}
            <header className="main-header">
                <div className="container header-container">
                    <div className="brand">
                        <div className="brand-logo">
                            <i className="fa-solid fa-cube"></i>
                        </div>
                        <div>
                            <h1 className="brand-name">Nova<span>Shop</span></h1>
                            <p className="brand-tagline">React + 2-Microservice Architecture</p>
                        </div>
                    </div>

                    <nav className="nav-tabs">
                        <button className={`nav-tab ${activeTab === 'catalog' ? 'active' : ''}`} onClick={() => setActiveTab('catalog')}>
                            <i className="fa-solid fa-store"></i> Shop Catalog
                        </button>
                        <button className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => setActiveTab('admin')}>
                            <i className="fa-solid fa-boxes-stacked"></i> Product Manager
                        </button>
                        <button className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => { setActiveTab('orders'); fetchOrders(); }}>
                            <i className="fa-solid fa-receipt"></i> Orders & Tracking
                        </button>
                        <button className={`nav-tab ${activeTab === 'architecture' ? 'active' : ''}`} onClick={() => setActiveTab('architecture')}>
                            <i className="fa-solid fa-diagram-project"></i> Architecture Info
                        </button>
                    </nav>

                    <div className="header-actions">
                        <button className="btn-cart" onClick={() => setIsCartOpen(true)}>
                            <i className="fa-solid fa-bag-shopping"></i>
                            <span className="cart-label">Cart</span>
                            <span className="cart-badge">{totalCartItems}</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="main-content container">
                {activeTab === 'catalog' && (
                    <section className="tab-panel active">
                        <div className="hero-banner">
                            <div className="hero-content">
                                <span className="hero-tag"><i className="fa-brands fa-react"></i> React 18 + Spring Boot Microservices</span>
                                <h2>Next-Gen Microservices E-Commerce</h2>
                                <p>Interactive React frontend connected to decoupled Product and Order Spring Boot microservices with real-time stock management.</p>
                            </div>
                            <div className="hero-stats">
                                <div className="stat-card">
                                    <div className="stat-num">{products.length}</div>
                                    <div className="stat-desc">Active Products</div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-num">{orders.length}</div>
                                    <div className="stat-desc">Orders Placed</div>
                                </div>
                            </div>
                        </div>

                        {/* Search & Category Filter */}
                        <div className="filter-controls">
                            <div className="search-box">
                                <i className="fa-solid fa-magnifying-glass"></i>
                                <input
                                    type="text"
                                    placeholder="Search products by name or keywords..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button className="btn-clear-search" onClick={() => setSearchQuery('')}>
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                )}
                            </div>
                            <div className="category-pills">
                                {['ALL', 'Electronics', 'Audio', 'Accessories', 'Mobile'].map(cat => (
                                    <button
                                        key={cat}
                                        className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                                        onClick={() => setSelectedCategory(cat)}
                                    >
                                        {cat === 'ALL' ? 'All Categories' : cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Product Grid */}
                        <div className="product-grid">
                            {filteredProducts.length === 0 ? (
                                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                                    <i className="fa-solid fa-box-open" style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--text-dim)' }}></i>
                                    <h3>No products found</h3>
                                    <p>Try adjusting your search query or category filters.</p>
                                </div>
                            ) : (
                                filteredProducts.map(p => {
                                    const isOut = p.stockQuantity <= 0;
                                    return (
                                        <div className="product-card" key={p.id}>
                                            <div className="product-img-wrapper">
                                                <img
                                                    src={p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'}
                                                    alt={p.name}
                                                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'; }}
                                                />
                                                <span className="category-badge">{p.category || 'General'}</span>
                                                {isOut ? (
                                                    <span className="stock-badge badge-out-stock">Out of Stock</span>
                                                ) : p.stockQuantity <= 10 ? (
                                                    <span className="stock-badge badge-low-stock">Only {p.stockQuantity} left</span>
                                                ) : (
                                                    <span className="stock-badge badge-in-stock">In Stock ({p.stockQuantity})</span>
                                                )}
                                            </div>
                                            <div className="product-info">
                                                <h3 className="product-title">{p.name}</h3>
                                                <p className="product-desc">{p.description || 'No description available'}</p>
                                                <div className="product-bottom">
                                                    <div className="product-price">${Number(p.price).toFixed(2)}</div>
                                                    <button
                                                        className="btn-add-cart"
                                                        onClick={() => addToCart(p)}
                                                        disabled={isOut}
                                                    >
                                                        <i className="fa-solid fa-cart-plus"></i> {isOut ? 'Sold Out' : 'Add to Cart'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                )}

                {activeTab === 'admin' && (
                    <section className="tab-panel active">
                        <div className="section-header">
                            <div>
                                <h2>Product Inventory Management</h2>
                                <p>Manage items stored in <code>product_db</code> served by <strong>Product Microservice (Port 8081)</strong>.</p>
                            </div>
                            <button className="btn-primary" onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }}>
                                <i className="fa-solid fa-plus"></i> Add New Product
                            </button>
                        </div>

                        <div className="table-container card">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Stock Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <td>#{p.id}</td>
                                            <td>
                                                <div className="product-row-info">
                                                    <img src={p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'} className="product-thumb" alt={p.name} />
                                                    <div><strong>{p.name}</strong></div>
                                                </div>
                                            </td>
                                            <td><span className="category-badge" style={{ position: 'static' }}>{p.category}</span></td>
                                            <td><strong>${Number(p.price).toFixed(2)}</strong></td>
                                            <td>{p.stockQuantity} units</td>
                                            <td>
                                                {p.stockQuantity > 0 ? (
                                                    <span className="stock-badge badge-in-stock" style={{ position: 'static' }}>Available</span>
                                                ) : (
                                                    <span className="stock-badge badge-out-stock" style={{ position: 'static' }}>Out of Stock</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="action-btns">
                                                    <button className="btn-icon-action" onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }} title="Edit Product">
                                                        <i className="fa-solid fa-pen-to-square"></i>
                                                    </button>
                                                    <button className="btn-icon-action delete" onClick={() => handleDeleteProduct(p.id)} title="Delete Product">
                                                        <i className="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {activeTab === 'orders' && (
                    <section className="tab-panel active">
                        <div className="section-header">
                            <div>
                                <h2>Orders & Shipment Tracker</h2>
                                <p>Manage customer orders stored in <code>order_db</code> served by <strong>Order Microservice (Port 8082)</strong>.</p>
                            </div>
                            <button className="btn-secondary" onClick={() => { showToast('Refreshing orders...', 'info'); fetchOrders(); }}>
                                <i className="fa-solid fa-rotate-right"></i> Refresh Orders
                            </button>
                        </div>

                        <div className="orders-list">
                            {orders.length === 0 ? (
                                <div className="card" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                                    <i className="fa-solid fa-receipt" style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--text-dim)' }}></i>
                                    <h3>No orders placed yet</h3>
                                    <p>Add products to your cart and checkout to create real orders via Order Service (Port 8082).</p>
                                </div>
                            ) : (
                                orders.map(order => {
                                    const dateStr = order.orderDate ? new Date(order.orderDate).toLocaleString() : 'Just now';
                                    return (
                                        <div className="order-card" key={order.id || order.orderNumber}>
                                            <div className="order-card-header">
                                                <div>
                                                    <div className="order-num">{order.orderNumber}</div>
                                                    <div className="order-meta-info">
                                                        Placed on {dateStr} • Customer: <strong>{order.customerName}</strong> ({order.customerEmail})
                                                    </div>
                                                </div>
                                                <div className={`status-badge status-${order.orderStatus}`}>{order.orderStatus}</div>
                                            </div>

                                            <table className="order-items-table">
                                                <tbody>
                                                    {(order.items || []).map((item, idx) => (
                                                        <tr key={idx}>
                                                            <td style={{ color: 'var(--text-main)', fontWeight: 600 }}>{item.productName || 'Product #' + item.productId}</td>
                                                            <td>Qty: {item.quantity}</td>
                                                            <td>${Number(item.price).toFixed(2)} ea</td>
                                                            <td style={{ textAlign: 'right', fontWeight: 700, color: '#fff' }}>${Number(item.subtotal).toFixed(2)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>

                                            <div className="order-card-footer">
                                                <div>
                                                    <span className="order-total-label">Total Amount: </span>
                                                    <span className="order-total-val">${Number(order.totalAmount).toFixed(2)}</span>
                                                </div>
                                                <div className="order-actions">
                                                    <select
                                                        className="status-select"
                                                        value={order.orderStatus}
                                                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                                    >
                                                        <option value="PENDING">PENDING</option>
                                                        <option value="CONFIRMED">CONFIRMED</option>
                                                        <option value="SHIPPED">SHIPPED</option>
                                                        <option value="DELIVERED">DELIVERED</option>
                                                        <option value="CANCELLED">CANCELLED</option>
                                                    </select>
                                                    {order.orderStatus !== 'CANCELLED' && (
                                                        <button
                                                            className="btn-secondary"
                                                            style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                                                            onClick={() => handleCancelOrder(order.id)}
                                                        >
                                                            Cancel & Restore Stock
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                )}

                {activeTab === 'architecture' && (
                    <section className="tab-panel active">
                        <div className="card arch-card">
                            <h2><i className="fa-solid fa-sitemap"></i> 2-Microservice Architecture Explained</h2>
                            <p>This project implements a decoupled microservices architecture designed for e-commerce scalability.</p>

                            <div className="arch-diagram-box">
                                <div className="arch-node frontend-node">
                                    <div className="node-icon"><i className="fa-brands fa-react" style={{ color: '#61dafb' }}></i></div>
                                    <div className="node-title">React 18 Single-Page Application</div>
                                    <div className="node-meta">State Hooks, Declarative UI, Real-time Stock Sync</div>
                                </div>

                                <div className="arch-arrows-container">
                                    <div className="arch-arrow">
                                        <span>REST HTTP (Port 8081)</span>
                                        <i className="fa-solid fa-arrow-down"></i>
                                    </div>
                                    <div className="arch-arrow">
                                        <span>REST HTTP (Port 8082)</span>
                                        <i className="fa-solid fa-arrow-down"></i>
                                    </div>
                                </div>

                                <div className="services-row">
                                    <div className="arch-node service-node product-service-box">
                                        <div className="node-badge">Microservice 1</div>
                                        <div className="node-title">Product Service</div>
                                        <div className="node-port">Port: 8081 (Spring Boot)</div>
                                        <ul className="node-details">
                                            <li>Catalog Search & Query</li>
                                            <li>Product CRUD Operations</li>
                                            <li>Stock & Inventory Tracking</li>
                                            <li><code>product_db</code> (MySQL / H2)</li>
                                        </ul>
                                    </div>

                                    <div className="inter-service-bridge">
                                        <div className="bridge-arrow"><i className="fa-solid fa-arrow-left"></i></div>
                                        <div className="bridge-label">
                                            <strong>Inter-Service REST Call</strong>
                                            <span>RestTemplate (Stock Validation & Stock Deduction)</span>
                                        </div>
                                    </div>

                                    <div className="arch-node service-node order-service-box">
                                        <div className="node-badge">Microservice 2</div>
                                        <div className="node-title">Order Service</div>
                                        <div className="node-port">Port: 8082 (Spring Boot)</div>
                                        <ul className="node-details">
                                            <li>Order Creation & Processing</li>
                                            <li>Real-time Total Calculation</li>
                                            <li>Order Status Lifecycle Management</li>
                                            <li><code>order_db</code> (MySQL / H2)</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="arch-qa-grid">
                                <div className="qa-card">
                                    <h4><i className="fa-solid fa-circle-question"></i> Why React + Microservices?</h4>
                                    <p>React provides declarative components, fast virtual DOM rendering, and centralized state management to handle dynamic inventory changes seamlessly.</p>
                                </div>
                                <div className="qa-card">
                                    <h4><i className="fa-solid fa-circle-question"></i> Inter-service communication</h4>
                                    <p>The Order Service queries <code>http://localhost:8081/api/products/&#123;id&#125;</code> and deducts stock during checkout automatically.</p>
                                </div>
                                <div className="qa-card">
                                    <h4><i className="fa-solid fa-circle-question"></i> Database Isolation Principle</h4>
                                    <p>Each service maintains its own isolated database schema (<code>product_db</code> and <code>order_db</code>) adhering to the Microservice Database-per-Service pattern.</p>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            {/* Slide-over Cart Drawer */}
            <div className={`cart-backdrop ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}></div>
            <CartDrawer
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                onUpdateQty={updateCartQty}
                onCheckout={handleCheckout}
            />

            {/* Add / Edit Product Modal */}
            <ProductModal
                isOpen={isProductModalOpen}
                onClose={() => { setIsProductModalOpen(false); setEditingProduct(null); }}
                product={editingProduct}
                onSave={handleSaveProduct}
            />

            {/* Toast Notifications */}
            <div className="toast-container">
                {toasts.map(t => (
                    <div className={`toast ${t.type}`} key={t.id}>
                        <i className={`fa-solid ${t.type === 'success' ? 'fa-circle-check' : t.type === 'error' ? 'fa-circle-xmark' : 'fa-info-circle'}`}></i>
                        <span>{t.message}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Cart Drawer Component
function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onCheckout }) {
    const [name, setName] = useState('John Doe');
    const [email, setEmail] = useState('john.doe@example.com');
    const [address, setAddress] = useState('123 Tech Street, Silicon City');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08;
    const grandTotal = subtotal + tax;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onCheckout({ name, email, address });
        setIsSubmitting(false);
    };

    return (
        <aside className={`cart-drawer ${isOpen ? 'open' : ''}`}>
            <div className="cart-header">
                <h3><i className="fa-solid fa-bag-shopping"></i> Your Shopping Cart</h3>
                <button className="btn-icon" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
            </div>

            <div className="cart-items">
                {cart.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                        <i className="fa-solid fa-cart-shopping" style={{ fontSize: '2.5rem', marginBottom: '0.8rem', color: 'var(--text-dim)' }}></i>
                        <p>Your shopping cart is empty.</p>
                    </div>
                ) : (
                    cart.map(item => (
                        <div className="cart-item" key={item.productId}>
                            <img src={item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'} className="cart-item-img" alt={item.name} />
                            <div className="cart-item-details">
                                <div className="cart-item-title">{item.name}</div>
                                <div className="cart-item-price">${item.price.toFixed(2)} × {item.quantity} = <strong>${(item.price * item.quantity).toFixed(2)}</strong></div>
                            </div>
                            <div className="cart-qty-ctrl">
                                <button className="btn-qty" onClick={() => onUpdateQty(item.productId, -1)}>-</button>
                                <span style={{ fontWeight: 700, fontSize: '0.85rem', minWidth: '18px', textAlign: 'center' }}>{item.quantity}</span>
                                <button className="btn-qty" onClick={() => onUpdateQty(item.productId, 1)}>+</button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {cart.length > 0 && (
                <div className="cart-footer">
                    <div className="cart-totals">
                        <div className="total-row">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="total-row">
                            <span>Tax (8%)</span>
                            <span>${tax.toFixed(2)}</span>
                        </div>
                        <div className="total-row grand-total">
                            <span>Total Amount</span>
                            <span>${grandTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="checkout-form">
                        <h4>Customer Checkout</h4>
                        <div className="form-group">
                            <label>Full Name *</label>
                            <input type="text" required value={name} onChange={e => setName(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Email Address *</label>
                            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Shipping Address *</label>
                            <input type="text" required value={address} onChange={e => setAddress(e.target.value)} />
                        </div>
                        <button type="submit" className="btn-checkout" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <span><i className="fa-solid fa-spinner fa-spin"></i> Processing via Order Service...</span>
                            ) : (
                                <span><i className="fa-solid fa-lock"></i> Place Order via Order Service (Port 8082)</span>
                            )}
                        </button>
                    </form>
                </div>
            )}
        </aside>
    );
}

// Add/Edit Product Modal Component
function ProductModal({ isOpen, onClose, product, onSave }) {
    const [formData, setFormData] = useState({
        name: '',
        category: 'Electronics',
        price: '',
        stockQuantity: '',
        imageUrl: '',
        description: ''
    });

    useEffect(() => {
        if (product) {
            setFormData({
                id: product.id,
                name: product.name || '',
                category: product.category || 'Electronics',
                price: product.price || '',
                stockQuantity: product.stockQuantity || '',
                imageUrl: product.imageUrl || '',
                description: product.description || ''
            });
        } else {
            setFormData({
                name: '',
                category: 'Electronics',
                price: '',
                stockQuantity: '',
                imageUrl: '',
                description: ''
            });
        }
    }, [product, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            price: parseFloat(formData.price),
            stockQuantity: parseInt(formData.stockQuantity, 10),
            imageUrl: formData.imageUrl.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
        });
    };

    return (
        <div className="modal-backdrop open" onClick={(e) => { if (e.target.classList.contains('modal-backdrop')) onClose(); }}>
            <div className="modal-card">
                <div className="modal-header">
                    <h3>{product ? 'Edit Product' : 'Add New Product'}</h3>
                    <button className="btn-icon" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label>Product Name *</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Wireless Noise Canceling Headphones"
                        />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Category *</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                            >
                                <option value="Electronics">Electronics</option>
                                <option value="Audio">Audio</option>
                                <option value="Accessories">Accessories</option>
                                <option value="Mobile">Mobile</option>
                                <option value="Computing">Computing</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Price ($) *</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                                placeholder="99.99"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Stock Quantity *</label>
                            <input
                                type="number"
                                min="0"
                                required
                                value={formData.stockQuantity}
                                onChange={e => setFormData({ ...formData, stockQuantity: e.target.value })}
                                placeholder="25"
                            />
                        </div>
                        <div className="form-group">
                            <label>Image URL</label>
                            <input
                                type="url"
                                value={formData.imageUrl}
                                onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                                placeholder="https://images.unsplash.com/..."
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            rows="3"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Enter high-level product specifications..."
                        />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary">
                            <i className="fa-solid fa-floppy-disk"></i> Save Product
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Mount React Root
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
