// ===== DEFAULT PRODUCTS =====
const defaultProducts = [
    { id: 1, name: "Kaos Polos Premium", price: 150000, category: "Men", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop", description: "Premium cotton oversized tee" },
    { id: 2, name: "Floral Summer Dress", price: 250000, category: "Women", image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=400&fit=crop", description: "Light and breezy summer vibe" },
    { id: 3, name: "Kids Denim Jacket", price: 200000, category: "Kids", image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=400&h=400&fit=crop", description: "Cool and durable for little ones" },
    { id: 4, name: "Men Cargo Pants", price: 300000, category: "Men", image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=400&fit=crop", description: "Utility style cargo pants" },
    { id: 5, name: "Women Knit Cardigan", price: 180000, category: "Women", image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop", description: "Cozy knitwear for chilly days" },
    { id: 6, name: "Kids Graphic Hoodie", price: 120000, category: "Kids", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&h=400&fit=crop", description: "Fun prints and super soft material" }
];

// Initialize products if empty
if (!localStorage.getItem('nadev_products')) {
    localStorage.setItem('nadev_products', JSON.stringify(defaultProducts));
}

// ===== AUTH =====
function checkAuth() {
    const user = localStorage.getItem('nadev_user');
    const currentPage = window.location.pathname;
    if (!user && (currentPage.includes('shop.html') || currentPage.includes('dashboard.html') || currentPage.includes('cart.html') || currentPage.includes('profile.html'))) {
        window.location.href = 'login.html';
    }
    if (user && currentPage.includes('login.html')) {
        window.location.href = 'shop.html';
    }
}

function logout() {
    localStorage.removeItem('nadev_user');
    window.location.href = 'login.html';
}

// ===== LOGIN HANDLER =====
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            if (username === 'admin' && password === 'password') {
                localStorage.setItem('nadev_user', username);
                window.location.href = 'shop.html';
            } else {
                alert('Wrong credentials! Try admin/password');
            }
        });
    }

    // Update cart badge on load
    updateCartBadge();
});

// ===== RENDER PRODUCTS =====
function renderProducts(filter = 'all') {
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    let products = JSON.parse(localStorage.getItem('nadev_products')) || defaultProducts;

    if (filter !== 'all') {
        products = products.filter(p => p.category === filter);
    }

    grid.innerHTML = products.map(product => `
        <div class="glass rounded-3xl overflow-hidden card-hover border border-white/10 group relative">
            <div class="relative overflow-hidden">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 288px; object-fit: cover; transition: transform 0.5s;">
                
                <div class="absolute top-4 left-4 z-10">
                    <span class="bg-purple-600/80 text-white text-xs font-bold px-3 py-1 rounded-full">${product.category}</span>
                </div>

                <div class="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition duration-300 z-10">
                    <button onclick="editProduct(${product.id})" class="bg-blue-500/80 text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-blue-600 shadow-lg" title="Edit">
                        <i class="fas fa-pen text-xs"></i>
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="bg-red-500/80 text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-red-600 shadow-lg" title="Delete">
                        <i class="fas fa-trash text-xs"></i>
                    </button>
                </div>
            </div>
            
            <div class="p-6">
                <h3 class="text-xl font-bold mb-2">${product.name}</h3>
                ${product.description ? `<p class="text-gray text-sm mb-3">${product.description}</p>` : ''}
                <div class="flex justify-between items-center">
                    <p class="text-2xl font-bold gradient-text">Rp ${product.price.toLocaleString('id-ID')}</p>
                    <button onclick="addToCart(${product.id})" class="btn-gradient px-6 py-3 rounded-full text-sm font-semibold flex items-center gap-2 cursor-pointer">
                        <i class="fas fa-shopping-cart"></i>
                        <span>Add to Cart</span>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== CART FUNCTIONS =====
function addToCart(productId) {
    console.log('Add to cart clicked, product ID:', productId);

    let products = JSON.parse(localStorage.getItem('nadev_products')) || defaultProducts;
    let cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    const product = products.find(p => p.id === productId);

    if (!product) {
        showToast('Produk tidak ditemukan! ❌');
        return;
    }

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
        showToast(`${product.name} quantity ditambah! 🛒`);
    } else {
        cart.push({ ...product, quantity: 1 });
        showToast(`${product.name} ditambahkan ke keranjang! 🛒`);
    }

    localStorage.setItem('nadev_cart', JSON.stringify(cart));
    updateCartBadge();

    console.log('Cart updated:', cart);
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('nadev_cart', JSON.stringify(cart));
    updateCartBadge();
    if (typeof renderCart === 'function') renderCart();
    showToast('Produk dihapus dari keranjang 🗑️');
}

function updateQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    const item = cart.find(i => i.id === productId);

    if (item) {
        item.quantity = (item.quantity || 1) + change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
    }

    localStorage.setItem('nadev_cart', JSON.stringify(cart));
    updateCartBadge();
    if (typeof renderCart === 'function') renderCart();
}

function getCartTotal() {
    const cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    return cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
}

function getCartCount() {
    const cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
        const count = getCartCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

function checkout() {
    const cart = JSON.parse(localStorage.getItem('nadev_cart')) || [];
    if (cart.length === 0) {
        showToast('Keranjang kosong! 🛒');
        return;
    }

    const total = getCartTotal();
    const record = {
        id: Date.now(),
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        items: cart.map(item => ({ name: item.name, quantity: item.quantity || 1, price: item.price })),
        total: total,
        status: 'Selesai'
    };

    let history = JSON.parse(localStorage.getItem('nadev_history')) || [];
    history.push(record);
    localStorage.setItem('nadev_history', JSON.stringify(history));
    localStorage.removeItem('nadev_cart');

    updateCartBadge();
    showToast('Checkout berhasil! Terima kasih 🎉');

    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// ===== EDIT & DELETE =====
function editProduct(id) {
    let products = JSON.parse(localStorage.getItem('nadev_products')) || [];
    let product = products.find(p => p.id === id);
    if (!product) return;

    const nameInput = document.getElementById('prodName');
    const categoryInput = document.getElementById('prodCategory');
    const priceInput = document.getElementById('prodPrice');
    const descInput = document.getElementById('prodDesc');
    const previewImg = document.getElementById('previewImg');
    const uploadPreview = document.getElementById('uploadPreview');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtnText = document.getElementById('submitBtnText');
    const modal = document.getElementById('uploadModal');

    if (nameInput) nameInput.value = product.name;
    if (categoryInput) categoryInput.value = product.category;
    if (priceInput) priceInput.value = product.price;
    if (descInput) descInput.value = product.description || '';

    if (previewImg) {
        previewImg.src = product.image;
        if (uploadPreview) uploadPreview.classList.remove('hidden');
        if (uploadPlaceholder) uploadPlaceholder.classList.add('hidden');
    }

    if (modal) {
        modal.dataset.editId = id;
        if (modalTitle) modalTitle.innerText = 'Edit Product ✏️';
        if (submitBtnText) submitBtnText.innerText = 'Update Product';
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function deleteProduct(id) {
    if (!confirm('Yakin mau hapus produk ini? 🗑️')) return;

    let products = JSON.parse(localStorage.getItem('nadev_products')) || [];
    products = products.filter(p => p.id !== id);
    localStorage.setItem('nadev_products', JSON.stringify(products));

    renderProducts();
    showToast('Produk berhasil dihapus! 🗑️');
}

// ===== TOAST =====
function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        const toastMessage = document.getElementById('toastMessage');
        if (toastMessage) toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    } else {
        alert(message);
    }
}
