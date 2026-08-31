// Configuration: Backend Microservice Endpoints
const PRODUCT_SERVICE_URL = 'http://localhost:8081/api/products';
const ORDER_SERVICE_URL = 'http://localhost:8082/api/orders';

// In-Memory State
let products = [];
let orders = [];
let cart = [];
let activeCategory = 'ALL';
let isBackendLive = {
    product: false,
    order: false
};

// Fallback Mock Data for instant offline demonstration
const MOCK_PRODUCTS = [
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

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCartDrawer();
    initProductModal();
    initFilterAndSearch();
    
    // Check microservice health & load initial data
    checkMicroservicesHealth();
    fetchProducts();
    fetchOrders();

    // Auto-refresh health every 30 seconds
    setInterval(checkMicroservicesHealth, 30000);
});

// ========================================================
// 1. Microservice Health & API Operations
// ========================================================

async function checkMicroservicesHealth() {
    const pChip = document.getElementById('chip-product-service');
    const pStatus = document.getElementById('status-product');
    const oChip = document.getElementById('chip-order-service');
    const oStatus = document.getElementById('status-order');

    // Check Product Service
    try {
        const pRes = await fetch(`${PRODUCT_SERVICE_URL}/health`, { signal: AbortSignal.timeout(2000) });
        if (pRes.ok) {
            isBackendLive.product = true;
            pChip.className = 'service-chip online';
            pStatus.textContent = 'ONLINE (Port 8081)';
        } else {
            throw new Error('Product service error');
        }
    } catch {
        isBackendLive.product = false;
        pChip.className = 'service-chip offline';
        pStatus.textContent = 'OFFLINE (Demo Mode)';
    }

    // Check Order Service
    try {
        const oRes = await fetch(`${ORDER_SERVICE_URL}/health`, { signal: AbortSignal.timeout(2000) });
        if (oRes.ok) {
            isBackendLive.order = true;
            oChip.className = 'service-chip online';
            oStatus.textContent = 'ONLINE (Port 8082)';
        } else {
            throw new Error('Order service error');
        }
    } catch {
        isBackendLive.order = false;
        oChip.className = 'service-chip offline';
        oStatus.textContent = 'OFFLINE (Demo Mode)';
    }
}

async function fetchProducts() {
    try {
        const res = await fetch(PRODUCT_SERVICE_URL, { signal: AbortSignal.timeout(2500) });
        if (!res.ok) throw new Error('Product service response failed');
        products = await res.json();
    } catch (err) {
        console.warn('Product service not reachable, loading fallback catalog data.', err);
        if (products.length === 0) {
            products = [...MOCK_PRODUCTS];
        }
    }
    renderCatalog();
    renderAdminTable();
    updateStats();
}

async function fetchOrders() {
    try {
        const res = await fetch(ORDER_SERVICE_URL, { signal: AbortSignal.timeout(2500) });
        if (!res.ok) throw new Error('Order service response failed');
        orders = await res.json();
    } catch (err) {
        console.warn('Order service not reachable.', err);
    }
    renderOrders();
    updateStats();
}

// ========================================================
// 2. Navigation & Tabs
// ========================================================

function initNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    const panels = document.querySelectorAll('.tab-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            const target = tab.getAttribute('data-tab');
            document.getElementById(`tab-${target}`).classList.add('active');

            if (target === 'catalog') renderCatalog();
            if (target === 'admin') renderAdminTable();
            if (target === 'orders') fetchOrders();
        });
    });

    document.getElementById('btn-refresh-status').addEventListener('click', () => {
        showToast('Refreshing Microservices status...', 'info');
        checkMicroservicesHealth();
    });

    document.getElementById('btn-refresh-orders').addEventListener('click', () => {
        showToast('Refreshing order list...', 'info');
        fetchOrders();
    });
}

function updateStats() {
    document.getElementById('stat-product-count').textContent = products.length;
    document.getElementById('stat-order-count').textContent = orders.length;
}

// ========================================================
// 3. Product Catalog & Search/Filters
// ========================================================

function initFilterAndSearch() {
    const searchInput = document.getElementById('search-input');
    const clearBtn = document.getElementById('btn-clear-search');
    const pills = document.querySelectorAll('.cat-pill');

    searchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        clearBtn.style.display = val ? 'block' : 'none';
        renderCatalog();
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        renderCatalog();
    });

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            activeCategory = pill.getAttribute('data-category');
            renderCatalog();
        });
    });
}

function renderCatalog() {
    const grid = document.getElementById('product-grid');
    const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();

    let filtered = products.filter(p => {
        const matchesCategory = activeCategory === 'ALL' || (p.category && p.category.toLowerCase() === activeCategory.toLowerCase());
        const matchesSearch = !searchTerm || 
            (p.name && p.name.toLowerCase().includes(searchTerm)) || 
            (p.description && p.description.toLowerCase().includes(searchTerm)) ||
            (p.category && p.category.toLowerCase().includes(searchTerm));
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
                <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-dim);"></i>
                <h3>No products found</h3>
                <p>Try adjusting your search query or category filters.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(p => {
        let stockBadge = '';
        let isOutOfStock = p.stockQuantity <= 0;

        if (isOutOfStock) {
            stockBadge = `<span class="stock-badge badge-out-stock">Out of Stock</span>`;
        } else if (p.stockQuantity <= 10) {
            stockBadge = `<span class="stock-badge badge-low-stock">Only ${p.stockQuantity} left</span>`;
        } else {
            stockBadge = `<span class="stock-badge badge-in-stock">In Stock (${p.stockQuantity})</span>`;
        }

        const imgUrl = p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';

        return `
            <div class="product-card">
                <div class="product-img-wrapper">
                    <img src="${imgUrl}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'">
                    <span class="category-badge">${p.category || 'General'}</span>
                    ${stockBadge}
                </div>
                <div class="product-info">
                    <h3 class="product-title">${escapeHtml(p.name)}</h3>
                    <p class="product-desc">${escapeHtml(p.description || 'No description available')}</p>
                    <div class="product-bottom">
                        <div class="product-price">$${Number(p.price).toFixed(2)}</div>
                        <button class="btn-add-cart" onclick="addToCart(${p.id})" ${isOutOfStock ? 'disabled' : ''}>
                            <i class="fa-solid fa-cart-plus"></i> ${isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ========================================================
// 4. Cart & Checkout Drawer
// ========================================================

function initCartDrawer() {
    const openBtn = document.getElementById('btn-open-cart');
    const closeBtn = document.getElementById('btn-close-cart');
    const backdrop = document.getElementById('cart-backdrop');
    const drawer = document.getElementById('cart-drawer');
    const checkoutForm = document.getElementById('checkout-form');

    const openCart = () => {
        backdrop.classList.add('open');
        drawer.classList.add('open');
        renderCartItems();
    };

    const closeCart = () => {
        backdrop.classList.remove('open');
        drawer.classList.remove('open');
    };

    openBtn.addEventListener('click', openCart);
    closeBtn.addEventListener('click', closeCart);
    backdrop.addEventListener('click', closeCart);

    checkoutForm.addEventListener('submit', handleCheckout);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.productId === productId);
    if (existing) {
        if (existing.quantity >= product.stockQuantity) {
            showToast(`Cannot add more. Only ${product.stockQuantity} available in stock!`, 'warning');
            return;
        }
        existing.quantity += 1;
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: Number(product.price),
            imageUrl: product.imageUrl,
            quantity: 1,
            maxStock: product.stockQuantity
        });
    }

    updateCartBadge();
    showToast(`Added "${product.name}" to cart!`, 'success');
}

function updateCartBadge() {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-badge-count').textContent = totalCount;
}

function renderCartItems() {
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl = document.getElementById('cart-tax');
    const grandTotalEl = document.getElementById('cart-grand-total');

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
                <i class="fa-solid fa-cart-shopping" style="font-size: 2.5rem; margin-bottom: 0.8rem; color: var(--text-dim);"></i>
                <p>Your shopping cart is empty.</p>
            </div>
        `;
        subtotalEl.textContent = '$0.00';
        taxEl.textContent = '$0.00';
        grandTotalEl.textContent = '$0.00';
        return;
    }

    let subtotal = 0;

    container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        return `
            <div class="cart-item">
                <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'}" class="cart-item-img" alt="${item.name}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${escapeHtml(item.name)}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)} × ${item.quantity} = <strong>$${itemTotal.toFixed(2)}</strong></div>
                </div>
                <div class="cart-qty-ctrl">
                    <button class="btn-qty" onclick="changeCartQty(${item.productId}, -1)">-</button>
                    <span style="font-weight: 700; font-size: 0.85rem; min-width: 18px; text-align: center;">${item.quantity}</span>
                    <button class="btn-qty" onclick="changeCartQty(${item.productId}, 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    const tax = subtotal * 0.08;
    const grandTotal = subtotal + tax;

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    taxEl.textContent = `$${tax.toFixed(2)}`;
    grandTotalEl.textContent = `$${grandTotal.toFixed(2)}`;
}

function changeCartQty(productId, delta) {
    const item = cart.find(i => i.productId === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.productId !== productId);
    } else if (item.quantity > item.maxStock) {
        item.quantity = item.maxStock;
        showToast(`Reached maximum available stock (${item.maxStock})`, 'warning');
    }

    updateCartBadge();
    renderCartItems();
}

async function handleCheckout(e) {
    e.preventDefault();

    if (cart.length === 0) {
        showToast('Your cart is empty!', 'warning');
        return;
    }

    const customerName = document.getElementById('cust-name').value.trim();
    const customerEmail = document.getElementById('cust-email').value.trim();
    const shippingAddress = document.getElementById('cust-address').value.trim();

    const orderPayload = {
        customerName,
        customerEmail,
        shippingAddress,
        items: cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity
        }))
    };

    const submitBtn = document.getElementById('btn-submit-order');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order via Order Service...';

    try {
        if (isBackendLive.order) {
            // Live REST API call to Order Service (8082)
            const res = await fetch(ORDER_SERVICE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload)
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Failed to place order.');
            }

            const createdOrder = await res.json();
            orders.unshift(createdOrder);
            showToast(`Order Placed! Order ID: ${createdOrder.orderNumber}`, 'success');
        } else {
            // Offline demo simulation
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.08;
            const mockOrder = {
                id: Date.now(),
                orderNumber: 'ORD-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
                customerName,
                customerEmail,
                shippingAddress,
                totalAmount: total,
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
            cart.forEach(item => {
                const p = products.find(prod => prod.id === item.productId);
                if (p) p.stockQuantity = Math.max(0, p.stockQuantity - item.quantity);
            });

            orders.unshift(mockOrder);
            showToast(`(Demo Mode) Order Placed! ${mockOrder.orderNumber}`, 'success');
        }

        // Reset cart & close drawer
        cart = [];
        updateCartBadge();
        renderCartItems();
        document.getElementById('cart-backdrop').classList.remove('open');
        document.getElementById('cart-drawer').classList.remove('open');

        // Refresh view
        fetchProducts();
        renderOrders();
        updateStats();

    } catch (err) {
        showToast(err.message || 'Order failed to process.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Place Order via Order Service (Port 8082)';
    }
}

// ========================================================
// 5. Product Manager (Admin CRUD)
// ========================================================

function initProductModal() {
    const modalBackdrop = document.getElementById('product-modal-backdrop');
    const openAddBtn = document.getElementById('btn-open-add-product');
    const closeBtn = document.getElementById('btn-close-product-modal');
    const cancelBtn = document.getElementById('btn-cancel-product-modal');
    const form = document.getElementById('product-form');

    const openModal = (isEdit = false, product = null) => {
        document.getElementById('product-modal-title').textContent = isEdit ? 'Edit Product' : 'Add New Product';
        if (isEdit && product) {
            document.getElementById('prod-id').value = product.id;
            document.getElementById('prod-name').value = product.name;
            document.getElementById('prod-category').value = product.category;
            document.getElementById('prod-price').value = product.price;
            document.getElementById('prod-stock').value = product.stockQuantity;
            document.getElementById('prod-image').value = product.imageUrl || '';
            document.getElementById('prod-desc').value = product.description || '';
        } else {
            form.reset();
            document.getElementById('prod-id').value = '';
        }
        modalBackdrop.classList.add('open');
    };

    const closeModal = () => modalBackdrop.classList.remove('open');

    openAddBtn.addEventListener('click', () => openModal(false));
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
    });

    form.addEventListener('submit', handleSaveProduct);
    window.openEditProductModal = (id) => {
        const prod = products.find(p => p.id === id);
        if (prod) openModal(true, prod);
    };
}

async function handleSaveProduct(e) {
    e.preventDefault();

    const id = document.getElementById('prod-id').value;
    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-category').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const stockQuantity = parseInt(document.getElementById('prod-stock').value, 10);
    const imageUrl = document.getElementById('prod-image').value.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';
    const description = document.getElementById('prod-desc').value.trim();

    const payload = { name, category, price, stockQuantity, imageUrl, description };

    try {
        if (isBackendLive.product) {
            let res;
            if (id) {
                // Update
                res = await fetch(`${PRODUCT_SERVICE_URL}/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                // Create
                res = await fetch(PRODUCT_SERVICE_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            if (!res.ok) throw new Error('Failed to save product in Product Service.');
            showToast(id ? 'Product updated successfully!' : 'Product created successfully!', 'success');
        } else {
            // Local simulation
            if (id) {
                const idx = products.findIndex(p => p.id === parseInt(id));
                if (idx !== -1) products[idx] = { ...products[idx], ...payload };
            } else {
                products.push({ id: Date.now(), ...payload });
            }
            showToast('(Demo Mode) Product saved successfully!', 'success');
        }

        document.getElementById('product-modal-backdrop').classList.remove('open');
        fetchProducts();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        if (isBackendLive.product) {
            const res = await fetch(`${PRODUCT_SERVICE_URL}/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete product from Product Service.');
            showToast('Product deleted successfully!', 'success');
        } else {
            products = products.filter(p => p.id !== id);
            showToast('(Demo Mode) Product deleted!', 'success');
        }
        fetchProducts();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderAdminTable() {
    const tbody = document.getElementById('admin-product-table-body');
    if (!tbody) return;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">No products found.</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(p => {
        let statusBadge = p.stockQuantity > 0 
            ? `<span class="stock-badge badge-in-stock">Available</span>`
            : `<span class="stock-badge badge-out-stock">Out of Stock</span>`;

        return `
            <tr>
                <td>#${p.id}</td>
                <td>
                    <div class="product-row-info">
                        <img src="${p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'}" class="product-thumb" alt="${p.name}">
                        <div>
                            <strong>${escapeHtml(p.name)}</strong>
                        </div>
                    </div>
                </td>
                <td><span class="category-badge" style="position: static;">${p.category}</span></td>
                <td><strong>$${Number(p.price).toFixed(2)}</strong></td>
                <td>${p.stockQuantity} units</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon-action" onclick="openEditProductModal(${p.id})" title="Edit Product">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button class="btn-icon-action delete" onclick="deleteProduct(${p.id})" title="Delete Product">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ========================================================
// 6. Orders Management & Tracking
// ========================================================

function renderOrders() {
    const container = document.getElementById('orders-list');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="card" style="text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
                <i class="fa-solid fa-receipt" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-dim);"></i>
                <h3>No orders placed yet</h3>
                <p>Add products to your cart and checkout to create real orders via Order Service (Port 8082).</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => {
        const dateStr = order.orderDate ? new Date(order.orderDate).toLocaleString() : 'Just now';
        const items = order.items || [];

        const itemsRows = items.map(item => `
            <tr>
                <td style="color: var(--text-main); font-weight: 600;">${escapeHtml(item.productName || 'Product #' + item.productId)}</td>
                <td>Qty: ${item.quantity}</td>
                <td>$${Number(item.price).toFixed(2)} ea</td>
                <td style="text-align: right; font-weight: 700; color: #fff;">$${Number(item.subtotal).toFixed(2)}</td>
            </tr>
        `).join('');

        return `
            <div class="order-card">
                <div class="order-card-header">
                    <div>
                        <div class="order-num">${order.orderNumber}</div>
                        <div class="order-meta-info">Placed on ${dateStr} • Customer: <strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.customerEmail)})</div>
                    </div>
                    <div class="status-badge status-${order.orderStatus}">${order.orderStatus}</div>
                </div>

                <table class="order-items-table">
                    <tbody>${itemsRows}</tbody>
                </table>

                <div class="order-card-footer">
                    <div>
                        <span class="order-total-label">Total Amount: </span>
                        <span class="order-total-val">$${Number(order.totalAmount).toFixed(2)}</span>
                    </div>
                    <div class="order-actions">
                        <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                            <option value="PENDING" ${order.orderStatus === 'PENDING' ? 'selected' : ''}>PENDING</option>
                            <option value="CONFIRMED" ${order.orderStatus === 'CONFIRMED' ? 'selected' : ''}>CONFIRMED</option>
                            <option value="SHIPPED" ${order.orderStatus === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
                            <option value="DELIVERED" ${order.orderStatus === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
                            <option value="CANCELLED" ${order.orderStatus === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
                        </select>
                        ${order.orderStatus !== 'CANCELLED' ? `
                            <button class="btn-secondary" style="color: var(--danger); border-color: rgba(239, 68, 68, 0.3);" onclick="cancelOrder(${order.id})">
                                Cancel & Restore Stock
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        if (isBackendLive.order) {
            const res = await fetch(`${ORDER_SERVICE_URL}/${orderId}/status?status=${newStatus}`, { method: 'PUT' });
            if (!res.ok) throw new Error('Failed to update status in Order Service');
            showToast(`Order status updated to ${newStatus}`, 'success');
        } else {
            const ord = orders.find(o => o.id === orderId);
            if (ord) ord.orderStatus = newStatus;
            showToast(`(Demo Mode) Order status updated to ${newStatus}`, 'success');
        }
        fetchOrders();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order? This will restore item stock.')) return;

    try {
        if (isBackendLive.order) {
            const res = await fetch(`${ORDER_SERVICE_URL}/${orderId}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to cancel order in Order Service');
            showToast('Order cancelled and inventory restored!', 'success');
        } else {
            const ord = orders.find(o => o.id === orderId);
            if (ord) {
                ord.orderStatus = 'CANCELLED';
                // Restore stock locally
                ord.items.forEach(item => {
                    const prod = products.find(p => p.id === item.productId);
                    if (prod) prod.stockQuantity += item.quantity;
                });
            }
            showToast('(Demo Mode) Order cancelled and stock restored!', 'success');
        }
        fetchProducts();
        fetchOrders();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ========================================================
// 7. Toast Notification Utility
// ========================================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-xmark';
    if (type === 'warning') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
