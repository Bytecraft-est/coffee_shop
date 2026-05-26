document.addEventListener('DOMContentLoaded', function() {
    const slider = document.querySelector('.banner .slider');
    let ticking = false;
    let isAutoRotate = false;
    let isPaused = false;
    let autoRotation = 0;
    let lastTime = 0;
    let idleTimeout;

    const autoSpeed = 0.003; // degrees per millisecond, moderate rotation (~120s per full turn)

    function updateRotation(currentTime) {
        let rotation;

        if (isAutoRotate && !isPaused) {
            // Auto rotation mode
            if (lastTime === 0) lastTime = currentTime;
            const deltaTime = currentTime - lastTime;
            autoRotation += deltaTime * autoSpeed;
            rotation = autoRotation % 360;
            lastTime = currentTime;
        } else if (!isAutoRotate) {
            // Scroll-based rotation mode - only use first viewport for rotation
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const windowHeight = window.innerHeight;

            // Calculate scroll progress for first viewport only (0 to 1)
            const scrollProgress = Math.min(scrollTop / windowHeight, 1);

            // Map progress to rotation (0 to 360 degrees)
            rotation = scrollProgress * 360;
            autoRotation = rotation; // Sync auto rotation
        } else {
            // Paused, keep current rotation
            rotation = autoRotation % 360;
        }

        // Apply the rotation
        slider.style.transform = `perspective(1000px) rotateX(-16deg) rotateY(${rotation}deg)`;

        if (isAutoRotate && !isPaused) {
            requestAnimationFrame(updateRotation);
        } else if (!isAutoRotate) {
            ticking = false;
        }
    }

    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateRotation);
        }
        ticking = true;
    }

    function startAutoRotate() {
        isAutoRotate = true;
        lastTime = 0;
        requestAnimationFrame(updateRotation);
    }

    function stopAutoRotate() {
        isAutoRotate = false;
        clearTimeout(idleTimeout);
    }

    function resetIdleTimer() {
        stopAutoRotate();
        idleTimeout = setTimeout(startAutoRotate, 1000); // 1 second idle
    }

    // Listen for scroll events with passive listener for better performance
    window.addEventListener('scroll', function() {
        resetIdleTimer();
        requestTick();
    }, { passive: true });

    // Add hover events to slider items
    const items = document.querySelectorAll('.banner .slider .item');
    items.forEach(item => {
        item.addEventListener('mouseenter', () => {
            isPaused = true;
        });
        item.addEventListener('mouseleave', () => {
            isPaused = false;
            if (isAutoRotate) {
                lastTime = 0; // Reset timing to avoid jump
                requestAnimationFrame(updateRotation);
            }
        });
    });

    // Initial call to start auto rotation
    startAutoRotate();
});

// --- BESTSELLERS DATA ---
const bestsellersData = [
    { name: 'Özel Soslu Gurme Burger', price: 175, description: 'Ev yapımı özel sos, aged cheddar, karamelize soğan', image: '/static/images/menu/cheeseburger.jpg', icon: '🍔', badge: 'EN ÇOK SATAN' },
    { name: 'Belçika Çikolatalı Sufle', price: 140, description: 'Sıcak Belçika çikolatası, vanilyalı dondurma eşliğinde', image: '/static/images/menu/brownie.jpg', icon: '🍫', badge: 'FAVORİ' },
    { name: 'Latte', price: 95, description: 'Espresso + buharla ısıtılmış süt, kadifemsi kıvam', image: '/static/images/menu/latte.jpg', icon: '☕', badge: 'KLASİK' },
    { name: 'Cappuccino', price: 90, description: 'Espresso, süt ve köpük dengesi', image: '/static/images/menu/cappuccino.jpg', icon: '☕', badge: 'POPÜLER' },
    { name: 'Tiramisu', price: 130, description: 'İtalyan kahveli kek, mascarpone kreması', image: '/static/images/menu/tiramisu.jpg', icon: '🍰', badge: 'TATLI' },
    { name: 'Cheesecake', price: 125, description: 'Frambuazlı çikolatalı, ev yapımı', image: '/static/images/menu/cheesecake.jpg', icon: '🍰', badge: 'ÖNERİLEN' },
    { name: 'Filtre Kahve', price: 70, description: 'Günlük kavrulmuş özel karışım', image: '/static/images/menu/filter.jpg', icon: '☕', badge: 'GÜNÜN KAHVESİ' }
];

function renderBestsellers() {
    const grid = document.getElementById('bestsellersGrid');
    if (!grid) return;

    grid.innerHTML = bestsellersData.map(item => {
        const isFav = favorites.some(f => f.name === item.name);
        return `
        <div class="bestseller-card" onclick="showProductDetail('${item.name}', ${item.price}, '${item.description}', '${item.icon}')">
            <div class="bestseller-badge">${item.badge}</div>
            <div class="product-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="card-content">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <div class="bestseller-price">₺${item.price}</div>
                <div class="card-actions">
                    <button class="add-to-cart" onclick="event.stopPropagation(); addToCart('${item.name}', ${item.price})">🛒 Sepete Ekle</button>
                    <button class="bestseller-fav-btn ${isFav ? 'favorited' : ''}" onclick="event.stopPropagation(); toggleBestsellerFavorite('${item.name}', ${item.price}, '${item.description}', '${item.icon}', this)" title="Favorilere Ekle">
                        ${isFav ? '❤️' : '🤍'}
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function toggleBestsellerFavorite(name, price, description, icon, btn) {
    const product = { name, price, description, icon };
    const index = favorites.findIndex(f => f.name === name);

    if (index > -1) {
        favorites.splice(index, 1);
        btn.classList.remove('favorited');
        btn.innerHTML = '🤍';
        showNotification(`${name} favorilerden çıkarıldı`);
    } else {
        favorites.push(product);
        btn.classList.add('favorited');
        btn.innerHTML = '❤️';
        showNotification(`${name} favorilere eklendi!`);
    }

    // Kalp atış animasyonu
    btn.classList.remove('beating');
    void btn.offsetWidth;
    btn.classList.add('beating');
    setTimeout(() => btn.classList.remove('beating'), 600);

    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
}

// --- DISCOUNTS DATA & CAROUSEL ---
const discountsData = [
    { name: 'Latte', price: 95, oldPrice: 119, discount: 20, description: 'Espresso + buharla ısıtılmış süt', image: '/static/images/menu/latte.jpg', icon: '☕' },
    { name: 'Mocha', price: 105, oldPrice: 124, discount: 15, description: 'Espresso, çikolata ve süt', image: '/static/images/menu/mocha.jpg', icon: '☕' },
    { name: 'Soğuk Brew', price: 85, oldPrice: 121, discount: 30, description: '12 saat demlenmiş soğuk kahve', image: '/static/images/menu/coldbrew.jpg', icon: '🧊' },
    { name: 'Tiramisu', price: 130, oldPrice: 173, discount: 25, description: 'İtalyan kahveli kek', image: '/static/images/menu/tiramisu.jpg', icon: '🍰' },
    { name: 'Cappuccino', price: 90, oldPrice: 100, discount: 10, description: 'Espresso, süt ve köpük', image: '/static/images/menu/cappuccino.jpg', icon: '☕' },
    { name: 'Brownie', price: 110, oldPrice: 138, discount: 20, description: 'Cevizli yoğun çikolata', image: '/static/images/menu/brownie.jpg', icon: '🍰' },
    { name: 'Cheesecake', price: 125, oldPrice: 192, discount: 35, description: 'Frambuazlı çikolatalı', image: '/static/images/menu/cheesecake.jpg', icon: '🍰' },
    { name: 'Espresso', price: 65, oldPrice: 79, discount: 18, description: 'Yoğun, kremsi İtalyan kahvesi', image: '/static/images/menu/espresso.jpg', icon: '☕' },
    { name: 'Americano', price: 75, oldPrice: 96, discount: 22, description: 'Espresso + sıcak su', image: '/static/images/menu/americano.jpg', icon: '☕' }
];

let carouselIndex = 0;
let carouselInterval = null;

function renderDiscounts() {
    const track = document.getElementById('discountsTrack');
    if (!track) return;

    // Sadece indirim oranı > 0 olanları filter() ile süz
    const activeDiscounts = discountsData.filter(d => d.discount > 0);

    track.innerHTML = activeDiscounts.map(item => {
        const isFav = favorites.some(f => f.name === item.name);
        return `
        <div class="discount-banner" onclick="showProductDetail('${item.name}', ${item.price}, '${item.description}', '${item.icon}')">
            <div class="banner-badge">%${item.discount}</div>
            <div class="banner-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="banner-content">
                <h4>${item.name}</h4>
                <p class="banner-desc">${item.description}</p>
                <div class="banner-prices">
                    <span class="price-old">₺${item.oldPrice}</span>
                    <span class="price-new">₺${item.price}</span>
                </div>
                <div class="discount-actions">
                    <button class="discount-add-btn" onclick="event.stopPropagation(); addToCart('${item.name}', ${item.price})">🛒 Sepete Ekle</button>
                    <button class="banner-fav-btn ${isFav ? 'favorited' : ''}" onclick="event.stopPropagation(); toggleDiscountFavorite('${item.name}', ${item.price}, '${item.description}', '${item.icon}', this)">${isFav ? '❤️' : '🤍'}</button>
                </div>
            </div>
        </div>
        `;
    }).join('');

    updateCarouselButtons(activeDiscounts.length);
}

function toggleDiscountFavorite(name, price, description, icon, btn) {
    const product = { name, price, description, icon };
    const index = favorites.findIndex(f => f.name === name);
    if (index > -1) {
        favorites.splice(index, 1);
        btn.classList.remove('favorited');
        btn.innerHTML = '🤍';
        showNotification(`${name} favorilerden çıkarıldı`);
    } else {
        favorites.push(product);
        btn.classList.add('favorited');
        btn.innerHTML = '❤️';
        showNotification(`${name} favorilere eklendi!`);
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
}

function moveCarousel(direction) {
    const activeDiscounts = discountsData.filter(d => d.discount > 0);
    const track = document.getElementById('discountsTrack');
    if (!track || activeDiscounts.length === 0) return;

    const cardWidth = 545; // 520px card + 25px gap
    const visibleCards = window.innerWidth <= 768 ? 1 : 2;
    const maxIndex = Math.max(0, activeDiscounts.length - visibleCards);

    carouselIndex += direction;
    if (carouselIndex < 0) carouselIndex = 0;
    if (carouselIndex > maxIndex) carouselIndex = maxIndex;

    track.style.transform = `translateX(-${carouselIndex * cardWidth}px)`;
    updateCarouselButtons(activeDiscounts.length);
}

function updateCarouselButtons(totalCount) {
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const visibleCards = window.innerWidth <= 768 ? 1 : 2;
    const maxIndex = Math.max(0, totalCount - visibleCards);

    if (prevBtn) prevBtn.disabled = carouselIndex <= 0;
    if (nextBtn) nextBtn.disabled = carouselIndex >= maxIndex;
}

function initDiscountCountdown() {
    const timerEl = document.getElementById('countdownTimer');
    if (!timerEl) return;

    // Bugün gece yarısına kadar geri sayım
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(23, 59, 59, 999);
    let remaining = Math.floor((midnight - now) / 1000);

    function update() {
        if (remaining <= 0) {
            remaining = 24 * 3600 - 1; // Yeni gün
        }
        const h = Math.floor(remaining / 3600);
        const m = Math.floor((remaining % 3600) / 60);
        const s = remaining % 60;

        document.getElementById('cdHours').textContent = String(h).padStart(2, '0');
        document.getElementById('cdMinutes').textContent = String(m).padStart(2, '0');
        document.getElementById('cdSeconds').textContent = String(s).padStart(2, '0');
        remaining--;
    }

    update();
    setInterval(update, 1000);
}

function startAutoCarousel() {
    if (carouselInterval) clearInterval(carouselInterval);
    carouselInterval = setInterval(() => {
        const active = discountsData.filter(d => d.discount > 0);
        const visibleCards = window.innerWidth <= 768 ? 1 : 2;
        const maxIndex = Math.max(0, active.length - visibleCards);
        if (carouselIndex < maxIndex) {
            moveCarousel(1);
        } else {
            carouselIndex = 0;
            const track = document.getElementById('discountsTrack');
            if (track) track.style.transform = `translateX(0px)`;
            updateCarouselButtons(active.length);
        }
    }, 5000);
}

// --- SHOPPING CART FUNCTIONALITY ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed')) || [];
let currentProduct = null;
let selectedQuantity = 1;

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${name} sepete eklendi!`);
}

function getProductImage(name) {
    const map = {
        'Espresso': 'espresso.jpg',
        'Americano': 'americano.jpg',
        'Latte': 'latte.jpg',
        'Cappuccino': 'cappuccino.jpg',
        'Mocha': 'mocha.jpg',
        'Filtre Kahve': 'filter.jpg',
        'Flat White': 'flatwhite.jpg',
        'Macchiato': 'macchiato.jpg',
        'Ristretto': 'ristretto.jpg',
        'Soğuk Brew': 'coldbrew.jpg',
        'Ice Latte': 'icelatte.jpg',
        'Frappe': 'frappe.jpg',
        'Affogato': 'affogato.jpg',
        'Nitro Cold Brew': 'nitro.jpg',
        'Ice Americano': 'iceamericano.jpg',
        'Tiramisu': 'tiramisu.jpg',
        'Cheesecake': 'cheesecake.jpg',
        'Kurabiye Tabağı': 'cookies.jpg',
        'Brownie': 'brownie.jpg',
        'Profiterol': 'profiterol.jpg',
        'Sütlaç': 'sutlac.jpg',
        'Klasik Hamburger': 'burger.jpg',
        'Cheeseburger': 'cheeseburger.jpg',
        'Doble Hamburger': 'doubleburger.jpg',
        'Tavuk Burger': 'chickenburger.jpg',
        'Patates Kızartması': 'fries.jpg',
        'Sosisli Sandviç': 'hotdog.jpg',
        'Özel Soslu Gurme Burger': 'doubleburger.jpg',
        'Belçika Çikolatalı Sufle': 'brownie.jpg'
    };
    return map[name] ? `/static/images/menu/${map[name]}` : '';
}

function showProductDetail(name, price, description, icon) {
    currentProduct = { name, price, description, icon };
    selectedQuantity = 1;

    const imgSrc = getProductImage(name);
    const modalImg = document.getElementById('modalImage');
    if (imgSrc) {
        modalImg.src = imgSrc;
        modalImg.alt = name;
        modalImg.style.display = 'block';
    } else {
        modalImg.style.display = 'none';
    }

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
    
    cartItemsEl.innerHTML = cart.map((item, index) => {
        const imgSrc = getProductImage(item.name);
        const imgHtml = imgSrc ? `<img src="${imgSrc}" alt="${item.name}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;margin-right:12px;">` : '';
        return `
        <div class="cart-item">
            ${imgHtml}
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>${item.quantity} adet x ₺${item.price} = ₺${item.quantity * item.price}</span>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${index})">✕</button>
        </div>
    `}).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `₺${total}`;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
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

async function processPayment(e) {
    e.preventDefault();
    
    const name = document.getElementById('orderName').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const email = document.getElementById('orderEmail').value.trim();
    const address = document.getElementById('orderAddress').value.trim();
    const notes = document.getElementById('orderNotes').value.trim();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    try {
        const res = await fetch('/api/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_name: name,
                customer_phone: phone,
                customer_email: email,
                customer_address: address,
                items: cart,
                total_amount: total,
                notes: notes
            })
        });
        
        if (res.ok) {
            showNotification('Siparişiniz alındı! En kısa sürede hazırlanacak. ☕');
            cart = [];
            localStorage.removeItem('cart');
            updateCartCount();
            closePayment();
            document.getElementById('paymentForm').reset();
        } else {
            showNotification('Sipariş gönderilemedi, lütfen tekrar deneyin.');
        }
    } catch (err) {
        showNotification('Sipariş gönderilemedi, lütfen tekrar deneyin.');
    }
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

// --- CONFETTI EXPLOSION ON ORDER ---
function coffeeConfetti(x, y) {
    const colors = ['#8B5A2B', '#d4af37', '#f5e6d3', '#b08968', '#5D3A1A'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = x + 'px';
        confetti.style.top = y + 'px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const velocity = 5 + Math.random() * 10;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        document.body.appendChild(confetti);
        
        let posX = x;
        let posY = y;
        let frame = 0;
        
        const animate = () => {
            frame++;
            posX += vx;
            posY += vy + frame * 0.2;
            confetti.style.left = posX + 'px';
            confetti.style.top = posY + 'px';
            confetti.style.transform = `rotate(${frame * 15}deg)`;
            
            if (frame < 180) requestAnimationFrame(animate);
            else confetti.remove();
        };
        
        requestAnimationFrame(animate);
    }
}

// Trigger confetti on add to cart
const originalAddToCart = addToCart;
addToCart = function(name, price) {
    originalAddToCart(name, price);
    coffeeConfetti(window.innerWidth / 2, window.innerHeight / 2);
};

// --- PARTICLE BACKGROUND ---
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 15}s`;
        particle.style.animationDuration = `${10 + Math.random() * 10}s`;
        particle.style.width = `${3 + Math.random() * 6}px`;
        particle.style.height = particle.style.width;
        particlesContainer.appendChild(particle);
    }
}

// --- 3D TILT EFFECT FOR FEATURE CARDS ---
function addTiltEffect() {
    document.querySelectorAll('.feature, .menu-item, .gallery-card').forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 8;
            const rotateY = (centerX - x) / 8;
            
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
}

// --- MOUSE FOLLOWING COFFEE BEANS ---
let mouseX = 0;
let mouseY = 0;
let lastMouseMove = Date.now();
const beanFollowers = [];
const followerCount = 8;
const beanSizes = [8, 10, 12, 14, 16, 18, 10, 14]; // Different sizes

function initCoffeeFollowers() {
    const container = document.getElementById('coffee-followers');
    
    for (let i = 0; i < followerCount; i++) {
        const bean = document.createElement('div');
        bean.className = 'coffee-bean';
        bean.style.width = beanSizes[i] + 'px';
        bean.style.height = (beanSizes[i] * 1.3) + 'px';
        bean.style.opacity = 0.6 + (i * 0.05);
        bean.style.transitionDelay = (i * 0.03) + 's';
        container.appendChild(bean);
        beanFollowers.push({
            element: bean,
            x: 0,
            y: 0,
            size: beanSizes[i]
        });
    }
    
    document.addEventListener('mousemove', handleMouseMove);
    animateFollowers();
    checkMouseIdle();
}

function handleMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    lastMouseMove = Date.now();
}

function animateFollowers() {
    beanFollowers.forEach((bean, index) => {
        const delay = index * 0.15;
        bean.x += (mouseX - bean.x) * (0.15 - delay * 0.02);
        bean.y += (mouseY - bean.y) * (0.15 - delay * 0.02);
        
        bean.element.style.left = (bean.x - bean.size / 2) + 'px';
        bean.element.style.top = (bean.y - bean.size / 2) + 'px';
    });
    
    requestAnimationFrame(animateFollowers);
}

function checkMouseIdle() {
    setInterval(() => {
        if (Date.now() - lastMouseMove > 1000) { // Mouse idle for 1 second
            spawnFallingBeans();
        }
    }, 500);
}

function spawnFallingBeans() {
    const container = document.getElementById('coffee-followers');
    
    // Spawn 2 falling beans
    for (let i = 0; i < 2; i++) {
        setTimeout(() => {
            const bean = document.createElement('div');
            bean.className = 'falling-bean';
            const size = 10 + Math.random() * 10;
            bean.style.width = size + 'px';
            bean.style.height = (size * 1.3) + 'px';
            bean.style.left = (mouseX - size/2 + (Math.random() * 30 - 15)) + 'px';
            bean.style.top = (mouseY - size/2) + 'px';
            
            const innerBean = document.createElement('div');
            innerBean.className = 'coffee-bean';
            innerBean.style.width = '100%';
            innerBean.style.height = '100%';
            bean.appendChild(innerBean);
            
            container.appendChild(bean);
            
            // Remove after animation
            setTimeout(() => bean.remove(), 2000);
        }, i * 200);
    }
}

// --- COFFEE RAIN ON CLICK ---
document.addEventListener('click', (e) => {
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const drop = document.createElement('div');
            drop.className = 'coffee-drop';
            drop.style.left = (e.clientX + (Math.random() * 100 - 50)) + 'px';
            drop.style.top = e.clientY + 'px';
            drop.style.transform = `rotate(${Math.random() * 360}deg)`;
            drop.style.animationDelay = (i * 0.05) + 's';
            document.getElementById('coffee-rain-container').appendChild(drop);
            
            setTimeout(() => drop.remove(), 1000);
        }, i * 30);
    }
});

// --- COFFEE STAIN DRAWING ---
const canvas = document.getElementById('coffee-stain-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

let lastMousePos = { x: 0, y: 0 };
document.addEventListener('mousemove', (e) => {
    const dist = Math.hypot(e.clientX - lastMousePos.x, e.clientY - lastMousePos.y);
    
    if (dist > 50 && Math.random() > 0.85) {
        // Draw coffee stain
        const stainSize = 3 + Math.random() * 5;
        ctx.fillStyle = `rgba(139, 90, 43, ${0.1 + Math.random() * 0.2})`;
        ctx.beginPath();
        ctx.arc(e.clientX, e.clientY, stainSize, 0, Math.PI * 2);
        ctx.fill();
    }
    
    lastMousePos = { x: e.clientX, y: e.clientY };
});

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

    document.querySelectorAll('.feature, .menu-item, .contact-item, .gallery-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px) rotateY(-10deg)';
        el.style.transition = `all 0.8s ease-out ${index * 0.1}s`;
        observer.observe(el);
    });
}

// --- MENU SEARCH FUNCTIONALITY ---
function searchMenu() {
    const searchTerm = document.getElementById('menuSearch').value.toLowerCase().trim();
    const menuCategories = document.querySelectorAll('.menu-category');
    let totalVisible = 0;

    menuCategories.forEach(category => {
        const menuItems = category.querySelectorAll('.menu-item');
        let categoryVisible = false;

        menuItems.forEach(item => {
            const itemName = item.querySelector('.item-name').textContent.toLowerCase().trim();
            const itemDesc = item.querySelector('.item-description').textContent.toLowerCase().trim();
            
            if (itemName.includes(searchTerm) || itemDesc.includes(searchTerm) || searchTerm === '') {
                item.style.display = 'block';
                categoryVisible = true;
                totalVisible++;
                if (searchTerm !== '') {
                    item.style.animation = 'searchMatch 0.3s ease';
                }
            } else {
                item.style.display = 'none';
            }
        });

        category.style.display = categoryVisible ? 'block' : 'none';
    });

    // Show empty message if no results
    const emptyMsg = document.querySelector('.search-empty');
    if (totalVisible === 0 && searchTerm.length > 0) {
        if (!emptyMsg) {
            const empty = document.createElement('div');
            empty.className = 'search-empty';
            empty.textContent = 'Aradığınız ürün bulunamadı';
            empty.style.cssText = `
                text-align: center;
                color: #b08968;
                padding: 40px;
                grid-column: 1 / -1;
            `;
            document.querySelector('.menu-section .container').appendChild(empty);
        }
    } else if (emptyMsg) {
        emptyMsg.remove();
    }
}

// --- RESERVATION FORM HANDLER ---
async function submitReservation(e) {
    e.preventDefault();

    const form = document.getElementById('reservationForm');
    const name = form.querySelector('input[name="name"]').value.trim();
    const phone = form.querySelector('input[name="phone"]').value.trim();
    const date = form.querySelector('input[name="date"]').value;
    const time = form.querySelector('input[name="time"]').value;
    const guests = parseInt(form.querySelector('select[name="guests"]').value) || 1;
    const notes = form.querySelector('textarea[name="notes"]').value.trim();

    if (!name || !phone || !date || !time || !guests) {
        showNotification('❌ Lütfen tüm zorunlu alanları doldurun.');
        return;
    }

    try {
        const res = await fetch('/api/reservation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: name,
                phone: phone,
                date: date,
                time: time,
                guests: guests,
                notes: notes
            })
        });

        if (res.ok) {
            showNotification('✅ Rezervasyon talebiniz alındı! En kısa sürede sizinle iletişime geçeceğiz.');
            form.reset();
        } else {
            showNotification('❌ Rezervasyon gönderilemedi, lütfen tekrar deneyin.');
        }
    } catch (err) {
        showNotification('❌ Rezervasyon gönderilemedi, lütfen tekrar deneyin.');
        console.error('Rezervasyon hatası:', err);
    }
}

// --- GALLERY PHOTO ANIMATIONS ---
function initGalleryAnimations() {
    document.querySelectorAll('.gallery-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const stars = card.querySelector('.review-stars');
            if (stars) {
                stars.style.animation = 'starPulse 1s ease-in-out infinite';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            const stars = card.querySelector('.review-stars');
            if (stars) {
                stars.style.animation = 'none';
            }
        });
    });
}



// --- COFFEE BREWING TIMER ---
let timerInterval = null;
let currentTime = 210; // 3:30 default
let isTimerRunning = false;
let currentMethod = 'pourover';

const timerSteps = {
    pourover: [
        { time: 210, text: "0:00 - 0:30: Bloom aşaması - 50ml su dökün" },
        { time: 180, text: "0:30 - 1:30: İkinci dökümü yapın" },
        { time: 60, text: "1:30 - 3:30: Son dökümü yapın ve bekleyin" },
        { time: 0, text: "✅ Kahveniz hazır!" }
    ],
    frenchpress: [
        { time: 240, text: "0:00 - 4:00: Demleme süreci" },
        { time: 0, text: "✅ French Press hazır!" }
    ],
    aeropress: [
        { time: 120, text: "0:00 - 1:00: Karıştırın ve bekleyin" },
        { time: 60, text: "1:00 - 2:00: Yavaşça basın" },
        { time: 0, text: "✅ AeroPress hazır!" }
    ],
    coldbrew: [
        { time: 43200, text: "12 saat boyunca buzdolabında bekleyin" },
        { time: 0, text: "✅ Soğuk Brew hazır!" }
    ]
};

function setTimer(method, time) {
    currentMethod = method;
    currentTime = time;
    updateTimerDisplay();
    updateStepInfo();
    
    document.querySelectorAll('.method-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        document.getElementById('startBtn').textContent = '▶ Başlat';
    }
}

function startTimer() {
    if (isTimerRunning) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        document.getElementById('startBtn').textContent = '▶ Başlat';
    } else {
        isTimerRunning = true;
        document.getElementById('startBtn').textContent = '⏸ Duraklat';
        
        timerInterval = setInterval(() => {
            if (currentTime > 0) {
                currentTime--;
                updateTimerDisplay();
                updateStepInfo();
            } else {
                clearInterval(timerInterval);
                isTimerRunning = false;
                document.getElementById('startBtn').textContent = '▶ Başlat';
                showNotification('☕ Kahveniz hazır!');
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    
    const activeBtn = document.querySelector('.method-btn.active');
    if (activeBtn.textContent.includes('V60')) currentTime = 210;
    else if (activeBtn.textContent.includes('French')) currentTime = 240;
    else if (activeBtn.textContent.includes('AeroPress')) currentTime = 120;
    else currentTime = 43200;
    
    updateTimerDisplay();
    updateStepInfo();
    document.getElementById('startBtn').textContent = '▶ Başlat';
}

function updateTimerDisplay() {
    const minutes = Math.floor(currentTime / 60);
    const seconds = currentTime % 60;
    document.getElementById('timerTime').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateStepInfo() {
    const steps = timerSteps[currentMethod];
    for (const step of steps) {
        if (currentTime >= step.time) {
            document.getElementById('stepInfo').textContent = step.text;
            break;
        }
    }
}

// --- DAILY COFFEE QUOTES ---
const coffeeQuotes = [
    { quote: "Kahve olmadan uyanamam, kahve olmadan düşemem.", author: "Her zaman doğru" },
    { quote: "Bir fincan kahve, bin fikir doğurur.", author: "Bilge söz" },
    { quote: "Hayat çok kısa kötü kahve içmeyin.", author: "Kahve Severler Derneği" },
    { quote: "Sabah kahvesi, yeni günün ilk adımıdır.", author: "Günlük sözler" },
    { quote: "Kahve kokusu, mutluluğun kokusudur.", author: "Anonim" },
    { quote: "Her gün bir kahve, doktoru uzağa gönderir.", author: "Atasözü" },
    { quote: "Kahve, düşüncenin yakıtıdır.", author: "Yazarlar" }
];

function newQuote() {
    const randomIndex = Math.floor(Math.random() * coffeeQuotes.length);
    const quote = coffeeQuotes[randomIndex];
    
    document.getElementById('dailyQuote').textContent = `"${quote.quote}"`;
    document.querySelector('.quote-author').textContent = `- ${quote.author}`;
}

// --- PERFECT COFFEE CALCULATOR ---
function calculateCoffee() {
    const coffee = parseFloat(document.getElementById('coffeeAmount').value);
    const water = parseFloat(document.getElementById('waterAmount').value);
    const ratio = parseFloat(document.getElementById('coffeeRatio').value);
    
    // Calculate based on ratio
    const suggestedCoffee = water / ratio;
    const suggestedWater = coffee * ratio;
    
    document.getElementById('resultCoffee').textContent = suggestedCoffee.toFixed(1) + ' gr';
    document.getElementById('resultWater').textContent = suggestedWater.toFixed(0) + ' ml';
    
    // Suggest brewing time based on ratio
    let time = '3:30';
    if (ratio <= 13) time = '0:25'; // Espresso
    else if (ratio >= 17) time = '4:00'; // Filter
    document.getElementById('resultTime').textContent = time;
}



// --- COFFEE PERSONALITY QUIZ ---
let quizScore = 0;

const coffeePersonalities = [
    { name: "Espresso", description: "Sen yoğun ve enerjiksin! Hayatı doludizgin yaşıyorsun.", icon: "☕" },
    { name: "Latte", description: "Sakin, dost canlısı ve herkesle anlaşan birisin.", icon: "🥛" },
    { name: "Mocha", description: "Tatlı, eğlenceli ve hayatına renk katmayı seviyorsun.", icon: "🍫" },
    { name: "Cold Brew", description: "Sakin, soğukkanlı ve derin düşünen bir kişiliğin var.", icon: "🧊" }
];

function answerQuiz(score) {
    quizScore += score;
    
    // For simplicity, one question quiz
    const personality = coffeePersonalities[Math.min(Math.floor(quizScore / 2), 3)];
    
    const resultEl = document.getElementById('quizResult');
    resultEl.style.display = 'block';
    resultEl.innerHTML = `
        <div style="font-size: 50px; margin-bottom: 15px;">${personality.icon}</div>
        <h3 style="color: #d4af37; margin-bottom: 10px;">${personality.name}</h3>
        <p>${personality.description}</p>
    `;
    
    setTimeout(() => {
        quizScore = 0;
        document.getElementById('quizResult').style.display = 'none';
    }, 5000);
}





// --- DARK MODE TOGGLE ---
function createDarkModeToggle() {
    const toggle = document.createElement('button');
    toggle.className = 'dark-mode-toggle';
    toggle.innerHTML = '🌙';
    toggle.onclick = () => {
        document.body.classList.toggle('dark-mode');
        toggle.innerHTML = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    };
    document.body.appendChild(toggle);
}

// --- MAGNETIC BUTTON EFFECT ---
function initMagneticButtons() {
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            btn.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });
}

// --- COFFEE SHAKE ON SCROLL ---
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (Math.abs(currentScroll - lastScroll) > 100) {
        document.querySelectorAll('.menu-item').forEach((item, i) => {
            setTimeout(() => {
                item.style.animation = 'coffeeShake 0.3s ease-in-out';
                setTimeout(() => item.style.animation = '', 300);
            }, i * 50);
        });
    }
    
    lastScroll = currentScroll;
});

// --- KONAMI CODE EASTER EGG ---
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        // Coffee explosion!
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                coffeeConfetti(
                    Math.random() * window.innerWidth,
                    Math.random() * window.innerHeight
                );
            }, i * 100);
        }
        
        document.body.style.animation = 'coffeeShake 1s ease-in-out';
        setTimeout(() => document.body.style.animation = '', 1000);
        
        showNotification('☕ KAHVE MODU AKTİF! ☕');
    }
});

// --- GIFT WHEEL GAME ---
let wheelSpinning = false;
let dailyChances = localStorage.getItem('coffeeWheelChances') ? 
    parseInt(localStorage.getItem('coffeeWheelChances')) : 1;
const lastPlayDate = localStorage.getItem('coffeeWheelDate');
const today = new Date().toDateString();

// Reset chances if new day
if (lastPlayDate !== today) {
    dailyChances = 1;
    localStorage.setItem('coffeeWheelDate', today);
    localStorage.setItem('coffeeWheelChances', 1);
}

document.getElementById('remainingChances').textContent = dailyChances;

function spinWheel() {
    if (wheelSpinning || dailyChances <= 0) return;
    
    wheelSpinning = true;
    dailyChances--;
    localStorage.setItem('coffeeWheelChances', dailyChances);
    document.getElementById('remainingChances').textContent = dailyChances;
    
    const spinBtn = document.getElementById('spinBtn');
    spinBtn.disabled = true;
    spinBtn.classList.add('spinning');
    spinBtn.textContent = '🔄 Dönüyor...';
    
    const wheel = document.getElementById('giftWheel');
    wheel.parentElement.classList.add('spinning');
    
    const prizes = ['%20 indirim', '%10 indirim', 'Ücretsiz kahve', '%5 indirim', '%15 indirim', 'Şansınızı tekrar deneyin'];
    
    // Random rotation between 7-12 full circles plus prize offset
    const randomPrize = Math.floor(Math.random() * 6);
    const rotation = 360 * (7 + Math.random() * 5) + (randomPrize * 60);
    
    wheel.style.transform = `rotate(${rotation}deg)`;
    
    setTimeout(() => {
        wheelSpinning = false;
        spinBtn.disabled = dailyChances <= 0;
        spinBtn.classList.remove('spinning');
        spinBtn.textContent = dailyChances <= 0 ? 'Bugün ki hakkınız bitti' : '🎯 Çevir ve Kazan!';
        wheel.parentElement.classList.remove('spinning');
        
        const resultEl = document.getElementById('giftResult');
        resultEl.textContent = `🎉 ${prizes[randomPrize]} kazandınız!`;
        resultEl.classList.add('show');
        
        // MEGA CONFETTI EXPLOSION
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                coffeeConfetti(
                    Math.random() * window.innerWidth,
                    Math.random() * window.innerHeight
                );
            }, i * 200);
        }
        
        // Victory shake effect
        document.body.classList.add('victory-shake');
        setTimeout(() => document.body.classList.remove('victory-shake'), 500);
        
        // Winner particles
        const particleContainer = document.createElement('div');
        particleContainer.className = 'winner-particles';
        document.body.appendChild(particleContainer);
        
        for (let i = 0; i < 25; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'winner-particle';
                particle.textContent = ['☕', '✨', '🎉', '⭐', '🎁'][Math.floor(Math.random() * 5)];
                particle.style.left = Math.random() * window.innerWidth + 'px';
                particle.style.top = window.innerHeight + 'px';
                particle.style.animationDelay = (Math.random() * 0.5) + 's';
                particleContainer.appendChild(particle);
            }, i * 100);
        }
        
        setTimeout(() => particleContainer.remove(), 4000);
        
        setTimeout(() => {
            resultEl.classList.remove('show');
        }, 5000);
        
    }, 5500);
}

// --- MEMORY GAME ---
let memoryCards = [];
let flippedCards = [];
let moves = 0;
let matches = 0;
let canFlip = true;

const coffeeIcons = ['☕', '🥛', '🍫', '🧊', '☁️', '🍬', '🎂', '🍰'];

function initMemoryGame() {
    const grid = document.getElementById('memoryGrid');
    grid.innerHTML = '';
    
    // Create pairs
    const cardValues = [...coffeeIcons, ...coffeeIcons];
    
    // Shuffle
    for (let i = cardValues.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cardValues[i], cardValues[j]] = [cardValues[j], cardValues[i]];
    }
    
    // Create cards
    cardValues.forEach((value, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.value = value;
        card.dataset.index = index;
        card.onclick = () => flipCard(card);
        grid.appendChild(card);
    });
    
    moves = 0;
    matches = 0;
    flippedCards = [];
    canFlip = true;
    
    document.getElementById('moves').textContent = moves;
    document.getElementById('matches').textContent = matches;
    document.getElementById('winMessage').classList.remove('show');
}

function flipCard(card) {
    if (!canFlip || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    
    card.classList.add('flipped');
    card.textContent = card.dataset.value;
    flippedCards.push(card);
    
    if (flippedCards.length === 2) {
        moves++;
        document.getElementById('moves').textContent = moves;
        canFlip = false;
        
        setTimeout(() => checkMatch(), 800);
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    
    if (card1.dataset.value === card2.dataset.value) {
        // Match!
        card1.classList.add('matched');
        card2.classList.add('matched');
        matches++;
        document.getElementById('matches').textContent = matches;
        
        if (matches === 8) {
            // Game won!
            setTimeout(() => {
                document.getElementById('winMessage').classList.add('show');
                for (let i = 0; i < 10; i++) {
                    setTimeout(() => coffeeConfetti(
                        Math.random() * window.innerWidth,
                        Math.random() * window.innerHeight
                    ), i * 200);
                }
            }, 500);
        }
    } else {
        // No match
        card1.classList.add('wrong');
        card2.classList.add('wrong');
        
        setTimeout(() => {
            card1.classList.remove('flipped', 'wrong');
            card2.classList.remove('flipped', 'wrong');
            card1.textContent = '';
            card2.textContent = '';
        }, 500);
    }
    
    flippedCards = [];
    setTimeout(() => canFlip = true, 500);
}

function resetMemoryGame() {
    initMemoryGame();
}

// --- ADVANCED UI EFFECTS ---

// Custom cursor
document.addEventListener('mousemove', (e) => {
    document.getElementById('customCursor').style.left = (e.clientX - 10) + 'px';
    document.getElementById('customCursor').style.top = (e.clientY - 10) + 'px';
    document.getElementById('cursorDot').style.left = (e.clientX - 3) + 'px';
    document.getElementById('cursorDot').style.top = (e.clientY - 3) + 'px';
    
    // Mouse position for gradient effect
    document.body.style.setProperty('--mouse-x', e.clientX + 'px');
    document.body.style.setProperty('--mouse-y', e.clientY + 'px');
});

// Cursor hover effect on interactive elements
document.querySelectorAll('button, a, .menu-item, .gallery-card, .memory-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
        document.getElementById('customCursor').classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
        document.getElementById('customCursor').classList.remove('hover');
    });
});

// Scroll progress bar
window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    document.getElementById('scrollProgress').style.width = progress + '%';
    
    // Back to top button
    const backBtn = document.getElementById('backToTop');
    if (scrollTop > 500) {
        backBtn.classList.add('show');
    } else {
        backBtn.classList.remove('show');
    }
});

// Page loader
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('pageLoader').classList.add('hidden');
    }, 1500);
});

// --- FAVORITES FUNCTIONALITY ---
function toggleFavorite() {
    if (!currentProduct) return;
    
    const index = favorites.findIndex(f => f.name === currentProduct.name);
    
    if (index > -1) {
        favorites.splice(index, 1);
        document.getElementById('favoriteBtn').classList.remove('favorited');
        document.getElementById('favoriteBtn').innerHTML = '❤️ Favorilere Ekle';
    } else {
        favorites.push(currentProduct);
        document.getElementById('favoriteBtn').classList.add('favorited');
        document.getElementById('favoriteBtn').innerHTML = '💔 Favorilerden Çıkar';
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
}

function updateFavoritesCount() {
    document.getElementById('favoritesCount').textContent = favorites.length;
}

function openFavorites() {
    renderFavorites();
    document.getElementById('favoritesModal').style.display = 'block';
}

function closeFavorites() {
    document.getElementById('favoritesModal').style.display = 'none';
}

function renderFavorites() {
    const container = document.getElementById('favoritesItems');
    const emptyText = document.getElementById('emptyFavorites');
    
    if (favorites.length === 0) {
        container.innerHTML = '';
        emptyText.style.display = 'block';
        return;
    }
    
    emptyText.style.display = 'none';
    container.innerHTML = favorites.map((item, index) => {
        const imgSrc = getProductImage(item.name);
        const imgHtml = imgSrc ? `<img src="${imgSrc}" alt="${item.name}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;margin-right:12px;">` : `<div class="cart-item-icon">${item.icon}</div>`;
        return `
        <div class="cart-item">
            ${imgHtml}
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <div class="cart-item-price">₺${item.price}</div>
            </div>
            <div class="cart-item-actions">
                <button class="add-from-favorite" onclick="event.stopPropagation(); addToCart('${item.name}', ${item.price});">Sepete Ekle</button>
                <button onclick="event.stopPropagation(); removeFavorite(${index});">✕</button>
            </div>
        </div>
    `}).join('');
}

function removeFavorite(index) {
    favorites.splice(index, 1);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
    renderFavorites();
}

function toggleItemFavorite(name, price, description, icon) {
    const product = { name, price, description, icon };
    const index = favorites.findIndex(f => f.name === name);
    const isAdding = index === -1;

    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(product);
    }

    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();

    // Update ALL buttons for this product (both menu items AND bestseller cards)
    document.querySelectorAll('.menu-item, .bestseller-card').forEach(item => {
        const onclick = item.getAttribute('onclick');
        if (onclick && onclick.includes(`'${name}'`)) {
            const btn = item.querySelector('.item-favorite-btn');
            if (btn) {
                btn.classList.toggle('favorited', isAdding);
            }
        }
    });
}



// --- MENU FILTERING ---
function filterMenu(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const categories = document.querySelectorAll('.menu-category');
    const categoryMap = {
        'all': -1,
        'sıcak': 0,
        'soğuk': 1,
        'tatlı': 2,
        'yemek': 3
    };
    
    categories.forEach((cat, index) => {
        if (categoryMap[category] === -1 || categoryMap[category] === index) {
            cat.style.display = 'block';
        } else {
            cat.style.display = 'none';
        }
    });
}

// --- RECENTLY VIEWED ---
function addToRecentlyViewed(product) {
    // Remove if already exists
    recentlyViewed = recentlyViewed.filter(p => p.name !== product.name);
    // Add to beginning
    recentlyViewed.unshift(product);
    // Keep only last 6
    recentlyViewed = recentlyViewed.slice(0, 6);
    
    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
    renderRecentlyViewed();
}

function renderRecentlyViewed() {
    const grid = document.getElementById('recentlyViewedGrid');
    
    if (recentlyViewed.length === 0) {
        grid.innerHTML = '<p class="no-recent">Henüz ürün görüntülemediniz</p>';
        return;
    }
    
    grid.innerHTML = recentlyViewed.map(item => {
        const imgSrc = getProductImage(item.name);
        const imgHtml = imgSrc ? `<img src="${imgSrc}" alt="${item.name}">` : `<div class="placeholder">${item.icon}</div>`;
        return `
        <div class="menu-item" onclick="showProductDetail('${item.name}', ${item.price}, '${item.description}', '${item.icon}')">
            <div class="product-image">
                ${imgHtml}
            </div>
            <div class="item-name">${item.name}</div>
            <div class="item-price">₺${item.price}</div>
        </div>
    `}).join('');
}

// --- EXTEND EXISTING FUNCTIONS ---
const originalShowProductDetail = showProductDetail;
showProductDetail = function(name, price, description, icon) {
    originalShowProductDetail(name, price, description, icon);
    
    const product = { name, price, description, icon };
    addToRecentlyViewed(product);
    
    // Update favorite button state
    const isFavorited = favorites.some(f => f.name === name);
    const favBtn = document.getElementById('favoriteBtn');
    favBtn.classList.toggle('favorited', isFavorited);
    favBtn.innerHTML = isFavorited ? '💔 Favorilerden Çıkar' : '❤️ Favorilere Ekle';
};

// --- API YÖNETİMİ ---
async function loadFromAPI() {
    try {
        // Menü öğelerini yükle
        const menuRes = await fetch('/api/menu');
        const menuItems = await menuRes.json();
        renderMenuFromAPI(menuItems);
        
        // Site ayarlarını yükle
        const settingsRes = await fetch('/api/settings');
        const settings = await settingsRes.json();
        applySettings(settings);
        
        // Galeri öğelerini yükle
        const galleryRes = await fetch('/api/gallery');
        const galleryItems = await galleryRes.json();
        renderGalleryFromAPI(galleryItems);
        
    } catch (err) {
        console.log('API verisi yüklenemedi, statik veriler kullanılacak');
        renderBestsellers();
        renderDiscounts();
    }
}

function renderMenuFromAPI(items) {
    const categories = {
        sicak: document.querySelector('.menu-category:nth-child(1) .menu-items'),
        soguk: document.querySelector('.menu-category:nth-child(2) .menu-items'),
        tatli: document.querySelector('.menu-category:nth-child(3) .menu-items'),
        yemek: document.querySelector('.menu-category:nth-child(4) .menu-items')
    };
    
    // En çok satanları güncelle
    const discountsGrid = document.querySelector('.discounts-grid');

    // API'den gelen bestseller verilerini statik diziye aktar ve render et
    const apiBestsellers = items.filter(i => i.is_bestseller);
    if (apiBestsellers.length > 0) {
        bestsellersData.length = 0;
        apiBestsellers.forEach((item, idx) => {
            bestsellersData.push({
                name: item.name,
                price: item.price,
                description: item.description,
                image: item.image ? '/static/' + item.image : '/static/images/menu/default.jpg',
                icon: item.icon || '☕',
                badge: item.badge || ['EN ÇOK SATAN','FAVORİ','KLASİK','POPÜLER','TATLI','ÖNERİLEN'][idx % 6]
            });
        });
        renderBestsellers();
    }
    
    // API'den gelen indirim verilerini güncelle ve render et
    const apiDiscounts = items.filter(i => i.is_discount && i.discount_percent > 0);
    if (apiDiscounts.length > 0) {
        discountsData.length = 0;
        apiDiscounts.forEach(item => {
            const oldPrice = Math.round(item.price * (100 + item.discount_percent) / 100);
            discountsData.push({
                name: item.name,
                price: item.price,
                oldPrice: oldPrice,
                discount: item.discount_percent,
                description: item.description,
                image: item.image ? '/static/' + item.image : '/static/images/menu/default.jpg',
                icon: item.icon || '☕'
            });
        });
        renderDiscounts();
    }
    
    // Kategorileri güncelle
    items.forEach(item => {
        if (categories[item.category]) {
            const div = document.createElement('div');
            div.className = 'menu-item';
            div.onclick = () => showProductDetail(item.name, item.price, item.description, item.icon || '☕');
            div.innerHTML = `
                <div class="product-image">
                    <img src="${item.image ? '/static/' + item.image : '/static/images/menu/default.jpg'}" alt="${item.name}">
                </div>
                <div class="item-name">${item.name}</div>
                <div class="item-price">₺${item.price}</div>
                <div class="item-description">${item.description}</div>
                <button class="add-to-cart" onclick="event.stopPropagation(); addToCart('${item.name}', ${item.price})">Sepete Ekle</button>
            `;
            categories[item.category].appendChild(div);
        }
    });
}

function applySettings(settings) {
    document.title = settings.site_title || 'Kahve Tutkusu';
    
    // İletişim bilgilerini güncelle
    const contactInfo = document.querySelector('.contact-info');
    if (contactInfo && settings.address) {
        const items = contactInfo.querySelectorAll('.contact-item');
        if (items[0]) items[0].querySelector('p').innerHTML = settings.address.replace(/\\n/g, '<br>');
        if (items[1] && settings.phone) items[1].querySelector('p').textContent = settings.phone;
        if (items[2] && settings.working_hours) items[2].querySelector('p').textContent = settings.working_hours;
    }
}

function renderGalleryFromAPI(items) {
    const galleryGrid = document.querySelector('.gallery-grid');
    if (!galleryGrid) return;
    
    galleryGrid.innerHTML = items.map(item => `
        <div class="gallery-card">
            <div class="photo-frame">
                <div class="photo-placeholder">
                    <img src="${item.image ? '/static/' + item.image : '/static/images/menu/default.jpg'}" alt="${item.product_name || ''}">
                </div>
                <div class="photo-review">
                    <div class="review-stars">${'★'.repeat(item.review_stars)}${'☆'.repeat(5 - item.review_stars)}</div>
                    <div class="review-text">"${item.review_text}"</div>
                    <div class="review-author">- ${item.review_author}</div>
                    <div class="review-order">${item.product_name || ''}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// Rezervasyon formu submitReservation fonksiyonu yukarıda tanımlı

// --- REVIEWS FUNCTIONALITY ---
const REVIEWS_KEY = 'kahveTutkusuReviews';

function loadGalleryReviews() {
    const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY)) || [];
    const sorted = reviews.sort((a, b) => b.date - a.date);
    renderGalleryReviews(sorted);
}

function renderGalleryReviews(reviews) {
    const container = document.getElementById('galleryReviewsList');
    if (!container) return;
    if (reviews.length === 0) {
        container.innerHTML = '<p class="no-reviews">Henüz yorum yapılmamış. İlk yorumu siz yazın!</p>';
        return;
    }
    container.innerHTML = reviews.map(r => `
        <div class="review-item">
            <div class="review-name">${escapeHtml(r.name)}</div>
            <div class="review-date">${formatDate(r.date)}</div>
            <div class="review-text">${escapeHtml(r.message)}</div>
        </div>
    `).join('');
}

function submitReview(e) {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const message = document.getElementById('reviewMessage').value.trim();
    if (!name || !message) return;

    const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY)) || [];
    const newReview = {
        id: Date.now(),
        name,
        message,
        date: Date.now(),
        approved: true
    };
    reviews.push(newReview);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    document.getElementById('reviewForm').reset();

    // Anında galeriye ekle
    renderGalleryReviews(reviews.sort((a, b) => b.date - a.date));
    showNotification('Yorumunuz eklendi!');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('tr-TR');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    loadFromAPI();
    createParticles();
    addTiltEffect();
    initScrollReveal();
    initGalleryAnimations();
    initCoffeeFollowers();
    newQuote(); // Load random quote on page load
    calculateCoffee(); // Initialize calculator
    createDarkModeToggle();
    initMagneticButtons();
    initMemoryGame(); // Initialize memory game
    
    // Initialize new features
    updateFavoritesCount();
    renderRecentlyViewed();
    updateCartCount();
    loadGalleryReviews();
    renderBestsellers();
    renderDiscounts();
    initDiscountCountdown();
    startAutoCarousel();
    

    
    // Auto add favorite buttons to ALL menu items
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        const onclick = item.getAttribute('onclick');
        if (!onclick) return;
        
        const matches = onclick.match(/showProductDetail\('([^']+)',\s*(\d+),\s*'([^']+)',\s*'([^']+)'\)/);
        if (matches) {
            const [, name, price, description, icon] = matches;
            
            // Remove existing buttons if any
            const existingActions = item.querySelector('.product-actions-container');
            if (existingActions) existingActions.remove();
            
            const addBtn = item.querySelector('.add-to-cart');
            if (addBtn) {
                addBtn.remove();
                
                // Create container
                const container = document.createElement('div');
                container.className = 'product-actions-container';
                
                // Create favorite button
                const favBtn = document.createElement('button');
                favBtn.className = 'item-favorite-btn';
                favBtn.innerHTML = '❤️';
                favBtn.onclick = (e) => {
                    e.stopPropagation();
                    toggleItemFavorite(name, parseInt(price), description, icon);
                };
                
                // Check if already favorited
                if (favorites.some(f => f.name === name)) {
                    favBtn.classList.add('favorited');
                }
                
                container.appendChild(favBtn);
                container.appendChild(addBtn);
                item.appendChild(container);
            }
        }
    });
    
    // Disable spin button if no chances left
    if (dailyChances <= 0) {
        document.getElementById('spinBtn').disabled = true;
        document.getElementById('spinBtn').textContent = 'Bugün ki hakkınız bitti';
    }
});