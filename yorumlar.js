// --- SHOPPING CART FUNCTIONALITY ---
let cart = [];
let currentProduct = null;
let selectedQuantity = 1;

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    updateCartCount();
    showNotification(`${name} sepete eklendi!`);
}

function showProductDetail(name, price, description, icon) {
    currentProduct = { name, price, description, icon };
    selectedQuantity = 1;

    document.getElementById('modalIcon').textContent = icon;
    document.getElementById('modalTitle').textContent = name;
    document.getElementById('modalDescription').textContent = description;
    document.getElementById('modalPrice').textContent = `₺${price}`;
    document.getElementById('quantity').textContent = '1';

    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

function changeQuantity(delta) {
    selectedQuantity = Math.max(1, selectedQuantity + delta);
    document.getElementById('quantity').textContent = selectedQuantity;
}

function addProductToCart() {
    for (let i = 0; i < selectedQuantity; i++) {
        addToCart(currentProduct.name, currentProduct.price);
    }
    closeProductModal();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

function openCart() {
    renderCartItems();
    document.getElementById('cartModal').style.display = 'block';
}

function closeCart() {
    document.getElementById('cartModal').style.display = 'none';
}

function renderCartItems() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p style="text-align: center; color: #6b5344; padding: 30px;">Sepetiniz boş</p>';
        cartTotalEl.textContent = '₺0';
        return;
    }

    cartItemsEl.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>${item.quantity} adet x ₺${item.price} = ₺${item.quantity * item.price}</span>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${index})">✕</button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `₺${total}`;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    renderCartItems();
}

function showPayment() {
    if (cart.length === 0) {
        showNotification('Sepetiniz boş!');
        return;
    }

    closeCart();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('paymentTotal').textContent = `₺${total}`;
    document.getElementById('paymentModal').style.display = 'block';
}

function closePayment() {
    document.getElementById('paymentModal').style.display = 'none';
}

function processPayment(e) {
    e.preventDefault();
    showNotification('Ödeme başarıyla tamamlandı! ☕');
    cart = [];
    updateCartCount();
    closePayment();
    document.getElementById('paymentForm').reset();
}

function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(.{4})/g, '$1 ').trim();
    input.value = value;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: #2c1810;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        z-index: 1000000;
        animation: fadeInOut 3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

// Close modals when clicking outside
window.onclick = function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
}

// --- PARTICLE BACKGROUND ---
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 25;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 15}s`;
        particle.style.animationDuration = `${12 + Math.random() * 8}s`;
        particle.style.width = `${4 + Math.random() * 8}px`;
        particle.style.height = particle.style.width;
        particlesContainer.appendChild(particle);
    }
}

// --- 3D TILT EFFECT FOR REVIEW CARDS ---
function addTiltEffect() {
    document.querySelectorAll('.review-card').forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 8;
            const rotateY = (centerX - x) / 8;

            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.03)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
        });
    });
}

// --- SCROLL REVEAL ANIMATIONS ---
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.review-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px)';
        el.style.transition = `all 0.8s ease-out ${index * 0.1}s`;
        observer.observe(el);
    });
}

// --- STAR ANIMATION ---
function animateStars() {
    document.querySelectorAll('.stars').forEach(starsEl => {
        starsEl.addEventListener('mouseenter', () => {
            starsEl.style.animation = 'starGlow 1s ease-in-out infinite';
        });

        starsEl.addEventListener('mouseleave', () => {
            starsEl.style.animation = 'none';
        });
    });
}

@keyframes starGlow {
    0%, 100% { text-shadow: 0 0 10px rgba(212, 175, 55, 0.3); }
    50% { text-shadow: 0 0 20px rgba(212, 175, 55, 0.8), 0 0 30px rgba(212, 175, 55, 0.4); }
}

// --- PAGINATION FUNCTIONALITY ---
function initPagination() {
    const pageBtns = document.querySelectorAll('.page-btn');
    pageBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            pageBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Here you would typically load different review sets
            showNotification(`${btn.textContent}. sayfa yüklendi`);
        });
    });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    addTiltEffect();
    initScrollReveal();
    animateStars();
    initPagination();
});