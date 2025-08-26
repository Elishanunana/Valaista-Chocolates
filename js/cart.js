const cart = {
    items: [],

    init() {
        this.loadCart();
        this.setupCartUI();
        this.setupEventListeners();
        this.updateCartUI();
    },

    setupCartUI() {
        const navbarLinks = document.querySelector('.navbar-links');
        const cartButton = `
            <div class="cart-widget">
                <button id="cartBtn" class="nav-button">
                    🛒 Cart (<span id="cartCount">0</span>)
                </button>
            </div>
        `;
        navbarLinks.insertAdjacentHTML('beforeend', cartButton);

        const cartModal = `
            <div id="cartModal" class="modal">
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h2>Your Cart</h2>
                    <div id="cartItems"></div>
                    <div id="cartTotal">Total: GHS 0</div>
                    <div id="emptyCartMessage" style="display: none; text-align: center; padding: 20px;">
                        Your cart is empty
                    </div>
                    <button id="checkoutBtn" class="btn">Proceed to Checkout</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', cartModal);

        const checkoutModal = `
            <div id="checkoutModal" class="modal">
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h2>Checkout</h2>
                    <form id="checkoutForm">
                        <div class="form-group">
                            <label>Delivery Address</label>
                            <input type="text" id="address" required>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="phone" required>
                        </div>
                        <div class="payment-options">
                            <h3>Payment Method</h3>
                            <label>
                                <input type="radio" name="paymentMethod" value="momo" checked>
                                Mobile Money
                            </label>
                            <label>
                                <input type="radio" name="paymentMethod" value="card">
                                Credit/Debit Card
                            </label>
                        </div>
                        <div id="checkoutTotal"></div>
                        <button type="submit" class="btn">Complete Purchase</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', checkoutModal);
    },

    setupEventListeners() {
        document.querySelector('.navbar-links').addEventListener('click', (e) => {
            if (e.target.id === 'cartBtn') {
                this.showCart();
            }
        });

        document.body.addEventListener('click', (e) => {
            if (e.target.classList.contains('close')) {
                this.hideModals();
            } else if (e.target.id === 'checkoutBtn') {
                this.checkout();
            } else if (e.target.closest('.product-card button')) {
                const card = e.target.closest('.product-card');
                const product = {
                    name: card.querySelector('h3').textContent,
                    price: card.querySelector('.price').textContent,
                    image: card.querySelector('img').src
                };
                this.addItem(product);
            } else if (e.target.closest('.cart-item button')) {
                const index = e.target.closest('.cart-item button').dataset.index;
                this.removeItem(index);
            }
        });

        document.getElementById('checkoutForm').onsubmit = (e) => {
            e.preventDefault();
            this.processCheckout();
        };
    },

    addItem(product) {
        this.items.push(product);
        this.saveCart();
        this.updateCartUI();
        this.showNotification(`${product.name} added to cart!`);
    },

    removeItem(index) {
        this.items.splice(index, 1);
        this.saveCart();
        this.updateCartUI();
    },

    showCart() {
        this.updateCartUI();
        document.getElementById('cartModal').style.display = 'block';
    },

    hideModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    },

    updateCartUI() {
        const cartItems = document.getElementById('cartItems');
        const cartCount = document.getElementById('cartCount');
        const cartTotal = document.getElementById('cartTotal');
        const emptyCartMessage = document.getElementById('emptyCartMessage');
        const checkoutBtn = document.getElementById('checkoutBtn');

        cartCount.textContent = this.items.length;

        if (this.items.length === 0) {
            emptyCartMessage.style.display = 'block';
            cartItems.style.display = 'none';
            checkoutBtn.style.display = 'none';
        } else {
            emptyCartMessage.style.display = 'none';
            cartItems.style.display = 'block';
            checkoutBtn.style.display = 'block';

            cartItems.innerHTML = this.items.map((item, index) => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>${item.price}</p>
                    </div>
                    <button data-index="${index}">Remove</button>
                </div>
            `).join('');
        }

        const total = this.getCartTotal();
        cartTotal.textContent = `Total: GHS ${total.toFixed(2)}`;
    },

    getCartTotal() {
        return this.items.reduce((sum, item) => {
            const price = parseFloat(item.price.replace('GHS ', ''));
            return sum + price;
        }, 0);
    },

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    },

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    },

    loadCart() {
        try {
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
                this.items = JSON.parse(savedCart);
            }
        } catch (e) {
            console.error('Error loading cart from localStorage', e);
        }
    },

    checkout() {
        if (this.items.length === 0) {
            this.showNotification('Your cart is empty');
            return;
        }

        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            this.showNotification('Please login to checkout');
            const loginModal = document.getElementById('login-modal');
            if (loginModal) {
                this.hideModals();
                loginModal.style.display = 'flex';
                return;
            }
        }

        this.hideModals();
        const checkoutModal = document.getElementById('checkoutModal');
        const checkoutTotal = document.getElementById('checkoutTotal');
        checkoutModal.style.display = 'block';
        checkoutTotal.textContent = `Total: GHS ${this.getCartTotal().toFixed(2)}`;
    },

    processCheckout() {
        const address = document.getElementById('address').value;
        const phone = document.getElementById('phone').value;
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

        const order = {
            items: this.items,
            total: this.getCartTotal(),
            address,
            phone,
            paymentMethod,
            userId: JSON.parse(localStorage.getItem('currentUser')).username,
            orderDate: new Date().toISOString()
        };

        if (paymentMethod === 'momo') {
            this.processMomoPayment(order);
        } else {
            this.processCardPayment(order);
        }
    },

    processMomoPayment(order) {
        this.showNotification('Processing Mobile Money payment...');
        setTimeout(() => {
            this.completeOrder(order);
        }, 2000);
    },

    processCardPayment(order) {
        this.showNotification('Processing card payment...');
        setTimeout(() => {
            this.completeOrder(order);
        }, 2000);
    },

    completeOrder(order) {
        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
        } catch (e) {
            console.error('Error saving order to localStorage', e);
        }

        this.items = [];
        this.saveCart();
        this.updateCartUI();
        this.hideModals();
        this.showNotification('Order placed successfully! Thank you for your purchase.');
    }
};

document.addEventListener('DOMContentLoaded', () => cart.init());