// Cart functionality
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('herbalCrownCart')) || [];
        this.updateCartCount();
        this.init();
    }

    init() {
        // Initialize cart page if we're on the cart page
        if (document.querySelector('.cart-items')) {
            this.renderCart();
            this.setupCartEventListeners();
        }

        // Initialize products page if we're on the products page
        if (document.getElementById('products-grid')) {
            this.fetchProducts();
            this.setupFilterListeners();
        }

        // Initialize home page featured products
        if (document.querySelector('.featured-products .products-grid')) {
            this.fetchFeaturedProducts();
        }
    }

    async fetchProducts(category = 'all') {
        try {
            let url = '/api/products';
            if (category && category !== 'all') {
                url += `?category=${category}`;
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch products');

            const products = await response.json();
            this.renderProducts(products);
        } catch (error) {
            console.error('Error fetching products:', error);
            const grid = document.getElementById('products-grid');
            if (grid) grid.innerHTML = '<p>Error loading products. Please try again later.</p>';
        }
    }

    async fetchFeaturedProducts() {
        try {
            const response = await fetch('/api/products');
            if (!response.ok) throw new Error('Failed to fetch products');

            const products = await response.json();
            // Take first 3 for featured
            const featured = products.slice(0, 3);

            const grid = document.querySelector('.featured-products .products-grid');
            if (!grid) return;

            grid.innerHTML = featured.map(product => `
                <div class="product-card">
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p class="price">₨${product.price.toFixed(0)}</p>
                    <button class="add-to-cart" 
                        data-id="${product.id}" 
                        data-name="${product.name}" 
                        data-price="${product.price}"
                        data-image="${product.image}">
                        Add to Cart
                    </button>
                </div>
            `).join('');

            // Note: We're relying on the global event listener for add-to-cart clicks now
        } catch (error) {
            console.error('Error fetching featured products:', error);
        }
    }

    renderProducts(products) {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        if (products.length === 0) {
            grid.innerHTML = `
                <div class="coming-soon-container fade-in">
                    <h2 class="coming-soon-text">COMING SOON</h2>
                </div>
            `;
            return;
        }

        grid.innerHTML = products.map(product => `
            <div class="product-card" data-category="${product.category}">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="description">${product.description}</p>
                <p class="price">₨${product.price.toFixed(0)}</p>
                <button class="add-to-cart" 
                    data-id="${product.id}" 
                    data-name="${product.name}" 
                    data-price="${product.price}"
                    data-image="${product.image}">
                    Add to Cart
                </button>
            </div>
        `).join('');
    }

    addItem(id, name, price, image, quantity) {
        // Ensure ID is string for comparison consistency
        const idStr = String(id);
        const existingItem = this.items.find(item => String(item.id) === idStr);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ id: idStr, name, price, image, quantity });
        }

        this.saveCart();
        this.updateCartCount();
    }

    removeItem(id) {
        const idStr = String(id);
        this.items = this.items.filter(item => String(item.id) !== idStr);
        this.saveCart();
        this.updateCartCount();

        if (document.querySelector('.cart-items')) {
            this.renderCart();
        }
    }

    updateQuantity(id, quantity) {
        const idStr = String(id);
        const item = this.items.find(item => String(item.id) === idStr);

        if (item) {
            if (quantity <= 0) {
                this.removeItem(id);
            } else {
                item.quantity = quantity;
                this.saveCart();

                if (document.querySelector('.cart-items')) {
                    this.renderCart();
                }
            }
        }
    }

    getTotalCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    saveCart() {
        localStorage.setItem('herbalCrownCart', JSON.stringify(this.items));
    }

    updateCartCount() {
        document.querySelectorAll('.cart-count').forEach(element => {
            element.textContent = this.getTotalCount();
        });
    }

    showConfirmation(productName) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = '#2c5f2d'; // Primary color
        notification.style.color = 'white';
        notification.style.padding = '15px 25px';
        notification.style.borderRadius = '30px';
        notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
        notification.style.zIndex = '1000';
        notification.innerHTML = `<i class="fas fa-check-circle"></i> ${productName} added to cart!`;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.5s';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }

    renderCart() {
        const cartItemsContainer = document.getElementById('cart-items');
        const emptyCartMessage = document.getElementById('empty-cart');
        const subtotalElement = document.getElementById('subtotal');
        const totalElement = document.getElementById('total');

        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = '';
            emptyCartMessage.style.display = 'block';
            subtotalElement.textContent = '₨0';
            totalElement.textContent = '₨0';
            return;
        }
        emptyCartMessage.style.display = 'none';

        let html = '';
        this.items.forEach(item => {
            // Handle legacy items without image property
            let imageSrc = item.image;
            if (!imageSrc) {
                if (item.name === 'Herbal Crown') {
                    imageSrc = 'assets/images/hair_oil.png';
                } else {
                    imageSrc = 'https://via.placeholder.com/80x80?text=Product';
                }
            }

            html += `
                <tr class="cart-item">
                    <td>
                        <div class="cart-item-info">
                            <img src="${imageSrc}" alt="${item.name}" class="cart-item-img">
                            <span class="cart-item-name">${item.name}</span>
                        </div>
                    </td>
                    <td>₨${item.price.toFixed(0)}</td>
                    <td>
                        <div class="cart-quantity-controls">
                            <button class="quantity-btn minus" data-id="${item.id}">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn plus" data-id="${item.id}">+</button>
                        </div>
                    </td>
                    <td>₨${(item.price * item.quantity).toFixed(0)}</td>
                    <td>
                        <button class="remove-btn" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        cartItemsContainer.innerHTML = html;

        const subtotal = this.getTotalPrice();
        const shipping = 0;
        const total = subtotal + shipping;

        subtotalElement.textContent = `₨${subtotal.toFixed(0)}`;
        totalElement.textContent = `₨${total.toFixed(0)}`;

        this.setupCartEventListeners();
    }

    setupCartEventListeners() {
        // Quantity buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.closest('.quantity-btn').dataset.id;
                const item = this.items.find(item => String(item.id) === String(id));
                if (item) {
                    this.updateQuantity(id, item.quantity - 1);
                }
            });
        });

        document.querySelectorAll('.quantity-btn.plus').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.closest('.quantity-btn').dataset.id;
                const item = this.items.find(item => String(item.id) === String(id));
                if (item) {
                    this.updateQuantity(id, item.quantity + 1);
                }
            });
        });

        // Remove buttons
        document.querySelectorAll('.remove-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.closest('.remove-btn').dataset.id;
                this.removeItem(id);
            });
        });

        // Checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            // Remove old listeners to avoid duplicates if re-rendering
            const newBtn = checkoutBtn.cloneNode(true);
            checkoutBtn.parentNode.replaceChild(newBtn, checkoutBtn);

            newBtn.addEventListener('click', () => {
                if (this.items.length === 0) {
                    alert('Your cart is empty. Add some products first!');
                    return;
                }
                // Redirect to checkout page
                window.location.href = 'checkout.html';
            });
        }
    }

    setupFilterListeners() {
        const filterButtons = document.querySelectorAll('.filter-btn');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));

                // Add active class to clicked button
                button.classList.add('active');

                // Get filter value
                const filterValue = button.dataset.filter;

                // Filter products
                this.fetchProducts(filterValue);
            });
        });
    }
}

// Checkout Page Functionality
class Checkout {
    constructor(cart) {
        this.cart = cart;
        this.init();
    }

    init() {
        if (!document.querySelector('.checkout-page')) return;

        this.renderOrderSummary();
        this.setupForm();
    }

    renderOrderSummary() {
        const container = document.getElementById('checkout-items');
        const subtotalEl = document.getElementById('checkout-subtotal');
        const totalEl = document.getElementById('checkout-total');

        if (!container) return;

        if (this.cart.items.length === 0) {
            container.innerHTML = '<p>Your cart is empty.</p>';
            window.location.href = 'cart.html'; // Redirect back if empty
            return;
        }

        let html = '';
        this.cart.items.forEach(item => {
            html += `
                <div class="summary-row" style="font-size: 0.9rem; margin-bottom: 10px;">
                    <span>${item.name} x ${item.quantity}</span>
                    <span>₨${(item.price * item.quantity).toFixed(0)}</span>
                </div>
            `;
        });

        container.innerHTML = html;
        const total = this.cart.getTotalPrice();
        subtotalEl.textContent = `₨${total.toFixed(0)}`;
        totalEl.textContent = `₨${total.toFixed(0)}`;
    }

    setupForm() {
        const form = document.getElementById('checkout-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing...';

            const orderData = {
                customer: {
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    address: document.getElementById('address').value,
                    city: document.getElementById('city').value,
                    zip: document.getElementById('zip').value,
                    payment: document.querySelector('input[name="payment"]:checked').value
                },
                items: this.cart.items,
                total: this.cart.getTotalPrice()
            };

            try {
                const response = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                });

                const result = await response.json();

                if (result.success) {
                    // Clear cart
                    this.cart.items = [];
                    this.cart.saveCart();
                    this.cart.updateCartCount();
                    // Redirect to thank you page
                    window.location.href = 'thank-you.html';
                } else {
                    alert('Error placing order: ' + result.error);
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Place Order';
                }

            } catch (error) {
                console.error('Checkout error:', error);
                alert('Connection error. Please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Place Order';
            }
        });
    }
}


// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const cart = new Cart();
    const checkout = new Checkout(cart); // Pass cart instance to checkout

    // Global Add to Cart Delegation (for consistent 3D card support)
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const id = e.target.dataset.id;
            const name = e.target.dataset.name;
            const price = parseFloat(e.target.dataset.price);
            const image = e.target.dataset.image;
            cart.addItem(id, name, price, image, 1);
            cart.showConfirmation(name);
        }
    });

    // Contact Form Handling
    const contactForm = document.querySelector('.contact-form-box form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';

            const formData = {
                name: contactForm.querySelector('input[type="text"]').value,
                email: contactForm.querySelector('input[type="email"]').value,
                message: contactForm.querySelector('textarea').value
            };

            try {
                const response = await fetch('/api/messages', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    alert('Message sent successfully!');
                    contactForm.reset();
                } else {
                    alert('Error sending message: ' + result.error);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Failed to send message. Please try again.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
});