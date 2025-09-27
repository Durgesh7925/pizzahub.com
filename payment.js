class Payment {
    constructor() {
        this.cartItems = this.loadCart();
        this.init();
    }

    init() {
        if (this.cartItems.length === 0) {
            // Redirect if cart is empty
            alert('Your cart is empty! Redirecting to menu page.');
            window.location.href = 'menu.html';
            return;
        }
        this.displayOrderSummary();
        this.setupEventListeners();
        this.setupPaymentMethodToggle();
    }

    loadCart() {
        const cart = localStorage.getItem('pizzaCart');
        return cart ? JSON.parse(cart) : [];
    }

    calculateTotals() {
        const subtotal = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = 2.99;
        const taxRate = 0.08;
        const tax = subtotal * taxRate;
        const total = subtotal + deliveryFee + tax;
        
        return { subtotal, deliveryFee, tax, total };
    }

    displayOrderSummary() {
        const paymentItems = document.getElementById('paymentItems');
        const { subtotal, tax, total } = this.calculateTotals();

        paymentItems.innerHTML = this.cartItems.map(item => `
            <div class="payment-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');

        document.getElementById('paymentSubtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('paymentTax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('paymentTotal').textContent = `$${total.toFixed(2)}`;
    }

    setupEventListeners() {
        document.getElementById('paymentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPayment();
        });
    }

    setupPaymentMethodToggle() {
        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        const creditCardForm = document.getElementById('creditCardForm');

        paymentMethods.forEach(method => {
            method.addEventListener('change', (e) => {
                if (e.target.id === 'creditCard') {
                    creditCardForm.style.display = 'block';
                } else {
                    creditCardForm.style.display = 'none';
                }
            });
        });
    }

    processPayment() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        
        // Show loading spinner
        loadingSpinner.classList.remove('d-none');

        // Simulate payment processing
        setTimeout(() => {
            loadingSpinner.classList.add('d-none');
            
            // Clear cart
            localStorage.removeItem('pizzaCart');
            
            // Show success modal
            // Ensure Bootstrap Modal is initialized and available
            if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                const successModal = new bootstrap.Modal(document.getElementById('successModal'));
                successModal.show();
            } else {
                alert('Order Placed Successfully! (Please ensure Bootstrap is loaded for modal)');
                goHome();
            }
            
        }, 3000);
    }
}

function goHome() {
    window.location.href = 'index.html';
}

// Initialize payment when page loads
document.addEventListener('DOMContentLoaded', () => {
    const payment = new Payment();
});