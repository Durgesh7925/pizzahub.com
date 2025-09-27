class Cart {
    constructor() {
        this.items = this.loadCart();
        this.init();
    }

    init() {
        // Only run display/summary logic if we are on the cart page (based on element IDs)
        if (document.getElementById('cartItems')) {
            this.displayCartItems();
            this.updateSummary();
            this.setupEventListeners();
        }
    }

    loadCart() {
        const cart = localStorage.getItem('pizzaCart');
        return cart ? JSON.parse(cart) : [];
    }

    saveCart() {
        localStorage.setItem('pizzaCart', JSON.stringify(this.items));
    }

    displayCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        const emptyCart = document.getElementById('emptyCart');
        const cartContainer = document.querySelector('.cart-container');

        if (this.items.length === 0) {
            if (cartContainer) cartContainer.classList.add('d-none');
            if (emptyCart) emptyCart.classList.remove('d-none');
            return;
        }

        if (cartContainer) cartContainer.classList.remove('d-none');
        if (emptyCart) emptyCart.classList.add('d-none');

        cartItemsContainer.innerHTML = this.items.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="cart.decreaseQuantity(${index})">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="cart.increaseQuantity(${index})">+</button>
                </div>
                <div class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="remove-btn" onclick="cart.removeItem(${index})">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        `).join('');
    }

    updateSummary() {
        const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = 2.99;
        const taxRate = 0.08;
        const tax = subtotal * taxRate;
        const total = subtotal + deliveryFee + tax;

        document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('total').textContent = `$${total.toFixed(2)}`;
    }

    increaseQuantity(index) {
        this.items[index].quantity++;
        this.saveCart();
        this.displayCartItems();
        this.updateSummary();
    }

    decreaseQuantity(index) {
        if (this.items[index].quantity > 1) {
            this.items[index].quantity--;
        } else {
            this.removeItem(index);
            return;
        }
        this.saveCart();
        this.displayCartItems();
        this.updateSummary();
    }

    removeItem(index) {
        this.items.splice(index, 1);
        this.saveCart();
        this.displayCartItems();
        this.updateSummary();
    }

    clearCart() {
        this.items = [];
        this.saveCart();
        this.displayCartItems();
        this.updateSummary();
    }

    setupEventListeners() {
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (this.items.length > 0) {
                    window.location.href = 'payment.html';
                } else {
                    showToast('Your cart is empty! Add items before checking out.', 'bg-danger');
                }
            });
        }
    }
}

function continueShopping() {
    window.location.href = 'menu.html'; // Changed to menu.html for better flow
}

// Add to cart function (to be used in index.html and menu.html)
function addToCart(itemName, itemPrice, itemImage) {
    const cart = JSON.parse(localStorage.getItem('pizzaCart') || '[]');
    const existingItem = cart.find(item => item.name === itemName);
    const price = parseFloat(itemPrice);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: itemName,
            price: price,
            image: itemImage,
            quantity: 1
        });
    }

    localStorage.setItem('pizzaCart', JSON.stringify(cart));
    
    // Show success message
    showToast(`${itemName} added to cart!`, 'bg-success');
}

function showToast(message, bgColor) {
    // Create toast element if it doesn't exist
    let toast = document.getElementById('cartToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'cartToast';
        toast.className = `toast align-items-center text-white ${bgColor} border-0`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.right = '20px';
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        document.body.appendChild(toast);
    } else {
        toast.className = `toast align-items-center text-white ${bgColor} border-0`;
        toast.querySelector('.toast-body').textContent = message;
    }

    // Show toast
    if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
        const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
        bsToast.show();
    }
}

// Initialize cart and handle menu button clicks
document.addEventListener('DOMContentLoaded', function() {
    const cart = new Cart(); // Initialize the Cart object

    // Select all 'Order' or 'Add to cart' buttons with class .btn-outline-light
    const orderButtons = document.querySelectorAll('.btn-outline-light');
    orderButtons.forEach(button => {
        // Exclude category filter buttons by checking for parent class
        const parentCategory = button.closest('.choose-category');
        if (parentCategory) return;
        
        button.addEventListener('click', function(e) {
            e.preventDefault(); 
            // Find the closest parent element that represents a single menu item
            const pizzaElement = this.closest('.pizza, .menu');
            if (pizzaElement) {
                // Name: Can be in h3, h4, or h5
                let nameElement = pizzaElement.querySelector('h3, h4, h5');
                const name = nameElement ? nameElement.textContent.trim() : 'Unknown Item';

                // Price: Assumed to be in an element with class .text-warning
                let priceElement = pizzaElement.querySelector('.text-warning');
                const priceText = priceElement ? priceElement.textContent.trim() : '$0.00';
                
                // Use regex to safely extract the price number
                const priceMatch = priceText.match(/(\d+\.?\d*)/); 
                const price = priceMatch ? priceMatch[0] : 0; 
                
                // Image: Assumed to be in an img tag
                let imageElement = pizzaElement.querySelector('img');
                // Use a default image if none is found
                const image = imageElement ? imageElement.src : './images/default.jpg';
                
                if (parseFloat(price) > 0) {
                    addToCart(name, price, image);
                } else {
                    console.error("Could not find valid item price for adding to cart for item:", name);
                    showToast(`Error adding ${name} to cart. Missing price.`, 'bg-danger');
                }
            }
        });
    });
});