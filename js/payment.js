// payment.js - Ghana Payment Module
// Handles Mobile Money (MTN, Vodafone, AirtelTigo) and Card payments for a chocolate e-commerce site

const payment = {
    config: {
        currency: 'GHS',
        // Payment gateway configuration
        paystack: {
            publicKey: 'YOUR_PAYSTACK_PUBLIC_KEY',
            // Add other Paystack config options
        },
        // Mobile Money options
        mobileMoneyProviders: [
            { id: 'mtn', name: 'MTN Mobile Money', logo: 'assets/mtn-momo.png' },
            { id: 'vodafone', name: 'Vodafone Cash', logo: 'assets/vodafone-cash.png' },
            { id: 'airteltigo', name: 'AirtelTigo Money', logo: 'assets/airteltigo-money.png' }
        ]
    },

    initializeCheckout(items) {
        // Calculate total amount
        const amount = items.reduce((sum, item) => {
            const price = parseFloat(item.price.replace('GHS ', ''));
            return sum + (price * (item.quantity || 1));
        }, 0);

        // Create order summary
        const orderSummary = {
            items: items,
            total: amount,
            currency: this.config.currency,
            timestamp: new Date().toISOString(),
            orderId: this.generateOrderId()
        };

        // Store order details temporarily
        sessionStorage.setItem('pendingOrder', JSON.stringify(orderSummary));

        // Show payment options
        this.showPaymentOptions(orderSummary);
    },

    generateOrderId() {
        // Generate a simple order ID with timestamp and random number
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 10000);
        return `CHOCO-${timestamp}-${random}`;
    },

    showPaymentOptions(orderSummary) {
        // Create payment options modal
        const paymentOptionsModal = `
            <div id="paymentModal" class="modal">
                <div class="modal-content">
                    <span class="close-payment">&times;</span>
                    <h2>Checkout</h2>
                    <div class="order-summary">
                        <h3>Order Summary</h3>
                        <div class="order-items">
                            ${orderSummary.items.map(item => `
                                <div class="order-item">
                                    <span>${item.name} x ${item.quantity || 1}</span>
                                    <span>${item.price}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="order-total">
                            <strong>Total: ${this.config.currency} ${orderSummary.total.toFixed(2)}</strong>
                        </div>
                        <div class="order-id">
                            <small>Order ID: ${orderSummary.orderId}</small>
                        </div>
                    </div>
                    
                    <div class="payment-tabs">
                        <div class="tab-header">
                            <button class="tab-btn active" data-tab="mobile-money">Mobile Money</button>
                            <button class="tab-btn" data-tab="card-payment">Credit Card</button>
                        </div>
                        
                        <div class="tab-content">
                            <!-- Mobile Money Tab -->
                            <div id="mobile-money" class="tab-pane active">
                                <h3>Pay with Mobile Money</h3>
                                <div class="momo-providers">
                                    ${this.config.mobileMoneyProviders.map(provider => `
                                        <div class="momo-provider" data-provider="${provider.id}">
                                            <img src="${provider.logo}" alt="${provider.name}">
                                            <span>${provider.name}</span>
                                        </div>
                                    `).join('')}
                                </div>
                                
                                <form id="momoForm" class="payment-form">
                                    <div class="form-group" id="provider-detail" style="display:none;">
                                        <div id="selected-provider-info"></div>
                                    </div>
                                    <div class="form-group">
                                        <label for="momoNumber">Mobile Money Number</label>
                                        <input type="tel" id="momoNumber" pattern="[0-9]{10}" placeholder="0XX XXX XXXX" required>
                                        <small>Please enter your mobile money number</small>
                                    </div>
                                    <button type="submit" class="btn btn-primary">Pay ${this.config.currency} ${orderSummary.total.toFixed(2)}</button>
                                </form>
                            </div>
                            
                            <!-- Credit Card Tab -->
                            <div id="card-payment" class="tab-pane">
                                <h3>Pay with Card</h3>
                                <form id="cardForm" class="payment-form">
                                    <div class="form-group">
                                        <label for="cardName">Name on Card</label>
                                        <input type="text" id="cardName" required>
                                    </div>
                                    <div class="form-group">
                                        <label for="cardNumber">Card Number</label>
                                        <input type="text" id="cardNumber" placeholder="XXXX XXXX XXXX XXXX" required>
                                    </div>
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label for="expiryDate">Expiry Date</label>
                                            <input type="text" id="expiryDate" placeholder="MM/YY" required>
                                        </div>
                                        <div class="form-group">
                                            <label for="cvv">CVV</label>
                                            <input type="password" id="cvv" pattern="[0-9]{3,4}" required>
                                        </div>
                                    </div>
                                    <button type="submit" class="btn btn-primary">Pay ${this.config.currency} ${orderSummary.total.toFixed(2)}</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal to body if it doesn't exist
        if (!document.getElementById('paymentModal')) {
            document.body.insertAdjacentHTML('beforeend', paymentOptionsModal);
        }

        // Show modal
        const modal = document.getElementById('paymentModal');
        modal.style.display = 'block';

        // Setup event listeners for tabs
        const tabButtons = modal.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.getAttribute('data-tab');
                
                // Update active class on buttons
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Update active tab content
                const tabPanes = modal.querySelectorAll('.tab-pane');
                tabPanes.forEach(pane => pane.classList.remove('active'));
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Setup event listeners for Mobile Money providers
        const momoProviders = modal.querySelectorAll('.momo-provider');
        momoProviders.forEach(provider => {
            provider.addEventListener('click', () => {
                // Update active class
                momoProviders.forEach(p => p.classList.remove('active'));
                provider.classList.add('active');
                
                // Show selected provider
                const providerId = provider.getAttribute('data-provider');
                const providerInfo = this.config.mobileMoneyProviders.find(p => p.id === providerId);
                
                const providerDetail = document.getElementById('provider-detail');
                providerDetail.style.display = 'block';
                
                document.getElementById('selected-provider-info').innerHTML = `
                    <div class="selected-provider">
                        <img src="${providerInfo.logo}" alt="${providerInfo.name}">
                        <span>${providerInfo.name}</span>
                    </div>
                `;
                
                // Store selected provider
                sessionStorage.setItem('selectedProvider', providerId);
            });
        });

        // Close button
        const closeBtn = modal.querySelector('.close-payment');
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        };

        // Setup form submissions
        const momoForm = document.getElementById('momoForm');
        momoForm.onsubmit = (e) => this.processMobileMoneyPayment(e, orderSummary);
        
        const cardForm = document.getElementById('cardForm');
        cardForm.onsubmit = (e) => this.processCardPayment(e, orderSummary);
    },

    async processMobileMoneyPayment(e, orderSummary) {
        e.preventDefault();

        const selectedProvider = sessionStorage.getItem('selectedProvider');
        if (!selectedProvider) {
            alert('Please select a Mobile Money provider');
            return;
        }

        const momoNumber = document.getElementById('momoNumber').value;
        if (!momoNumber || momoNumber.length !== 10) {
            alert('Please enter a valid 10-digit Mobile Money number');
            return;
        }

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        try {
            // Integrate with Paystack or other payment gateway for Mobile Money
            const paymentData = {
                amount: orderSummary.total * 100, // Paystack uses amount in pesewas
                email: sessionStorage.getItem('customerEmail') || 'customer@example.com',
                currency: this.config.currency,
                mobile_money: {
                    phone: momoNumber,
                    provider: selectedProvider
                },
                reference: orderSummary.orderId
            };

            // In production, you'd use Paystack's API or SDK for the actual payment
            // For demo, we'll simulate the payment
            const result = await this.processPaymentWithGateway(paymentData, 'momo');

            // Handle success
            if (result.status === 'success') {
                // Clear cart after successful payment
                cart.items = [];
                cart.saveCart();
                cart.updateCartUI();

                // Hide payment modal
                document.getElementById('paymentModal').style.display = 'none';

                // Show success message and redirect to confirmation page
                this.showSuccessMessage(orderSummary, result.transaction_id);
            } else {
                throw new Error(result.message || 'Payment failed');
            }
        } catch (error) {
            alert('Payment failed: ' + error.message);
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    },

    async processCardPayment(e, orderSummary) {
        e.preventDefault();

        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        try {
            // Collect card details
            const cardName = document.getElementById('cardName').value;
            const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
            const expiryDate = document.getElementById('expiryDate').value;
            const cvv = document.getElementById('cvv').value;

            // Basic validation
            if (!cardName || !cardNumber || !expiryDate || !cvv) {
                throw new Error('Please fill in all card details');
            }

            // In production, you would use Paystack's SDK to tokenize card details
            // NEVER store card details directly
            const paymentData = {
                amount: orderSummary.total * 100, // Paystack uses amount in pesewas
                email: sessionStorage.getItem('customerEmail') || 'customer@example.com',
                currency: this.config.currency,
                card: {
                    number: '************' + cardNumber.slice(-4), // For logging only, don't actually send full number
                    cvv: '***', // Don't log or send CVV
                    expiry_month: expiryDate.split('/')[0],
                    expiry_year: '20' + expiryDate.split('/')[1]
                },
                reference: orderSummary.orderId
            };

            // In production, you'd use Paystack's API or SDK for the actual payment
            // For demo, we'll simulate the payment
            const result = await this.processPaymentWithGateway(paymentData, 'card');

            // Handle success
            if (result.status === 'success') {
                // Clear cart after successful payment
                cart.items = [];
                cart.saveCart();
                cart.updateCartUI();

                // Hide payment modal
                document.getElementById('paymentModal').style.display = 'none';

                // Show success message and redirect to confirmation page
                this.showSuccessMessage(orderSummary, result.transaction_id);
            } else {
                throw new Error(result.message || 'Payment failed');
            }
        } catch (error) {
            alert('Payment failed: ' + error.message);
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    },

    async processPaymentWithGateway(paymentData, method) {
        // In a real implementation, you would integrate with Paystack API here
        // For example:
        /*
        return fetch('https://api.paystack.co/transaction/initialize', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer YOUR_SECRET_KEY',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paymentData)
        }).then(response => response.json());
        */

        // For demo, we'll simulate the payment process
        console.log(`Processing ${method} payment:`, paymentData);
        
        // Simulate payment processing delay
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 90% success rate
                if (Math.random() < 0.9) {
                    resolve({
                        status: 'success',
                        message: 'Payment completed successfully',
                        transaction_id: 'TXN' + new Date().getTime()
                    });
                } else {
                    // Different error messages based on payment method
                    if (method === 'momo') {
                        reject(new Error('Mobile Money transaction failed. Please check your balance and try again.'));
                    } else {
                        reject(new Error('Card transaction declined. Please try another card or payment method.'));
                    }
                }
            }, 2000);
        });
    },

    showSuccessMessage(orderSummary, transactionId) {
        // Create success message modal
        const successModal = `
            <div id="successModal" class="modal success-modal">
                <div class="modal-content">
                    <h2>Payment Successful!</h2>
                    <div class="success-icon">✓</div>
                    <p>Your payment of ${this.config.currency} ${orderSummary.total.toFixed(2)} was successful.</p>
                    <p>Order ID: <strong>${orderSummary.orderId}</strong></p>
                    <p>Transaction ID: <strong>${transactionId}</strong></p>
                    <p>You will receive a confirmation email shortly.</p>
                    <button id="continueShoppingBtn" class="btn btn-primary">Continue Shopping</button>
                </div>
            </div>
        `;

        // Add success modal to body
        if (!document.getElementById('successModal')) {
            document.body.insertAdjacentHTML('beforeend', successModal);
        }

        // Show success modal
        const modal = document.getElementById('successModal');
        modal.style.display = 'block';

        // Continue shopping button
        const continueBtn = document.getElementById('continueShoppingBtn');
        continueBtn.onclick = () => {
            modal.style.display = 'none';
            window.location.href = 'index.html'; // Redirect to homepage or product page
        };

        // Save order details to order history
        this.saveOrderToHistory(orderSummary, transactionId);
    },

    saveOrderToHistory(orderSummary, transactionId) {
        // Get existing order history or initialize new one
        let orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
        
        // Add new order to history
        orderHistory.push({
            orderId: orderSummary.orderId,
            transactionId: transactionId,
            items: orderSummary.items,
            total: orderSummary.total,
            currency: orderSummary.currency,
            date: new Date().toISOString()
        });
        
        // Save updated history
        localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    },

    // Helper method to format phone numbers
    formatPhoneNumber(input) {
        // Format as XXX XXX XXXX
        const cleaned = input.replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `${match[1]} ${match[2]} ${match[3]}`;
        }
        return input;
    }
};

// Add event listeners when DOM content is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Format card number input with spaces
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            // Format as XXXX XXXX XXXX XXXX
            if (value.length > 0) {
                value = value.match(new RegExp('.{1,4}', 'g')).join(' ');
            }
            e.target.value = value;
        });
    }

    // Format expiry date input as MM/YY
    const expiryDateInput = document.getElementById('expiryDate');
    if (expiryDateInput) {
        expiryDateInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }

    // Format mobile money number
    const momoNumberInput = document.getElementById('momoNumber');
    if (momoNumberInput) {
        momoNumberInput.addEventListener('input', (e) => {
            e.target.value = payment.formatPhoneNumber(e.target.value);
        });
    }
});

// Make payment object available globally
window.payment = payment;