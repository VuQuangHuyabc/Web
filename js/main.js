// Cart Management System
class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.updateCartUI();
    }

    loadCart() {
        const savedCart = localStorage.getItem('loveful_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    saveCart() {
        localStorage.setItem('loveful_cart', JSON.stringify(this.cart));
        this.updateCartUI();
    }

    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id && item.variant === product.variant);
        
        if (existingItem) {
            existingItem.quantity += product.quantity || 1;
        } else {
            this.cart.push({
                ...product,
                quantity: product.quantity || 1,
                addedAt: new Date().toISOString()
            });
        }
        
        this.saveCart();
        this.showNotification('Product added to cart!', 'success');
    }

    removeFromCart(productId, variant = null) {
        this.cart = this.cart.filter(item => {
            if (variant) {
                return !(item.id === productId && item.variant === variant);
            }
            return item.id !== productId;
        });
        this.saveCart();
        this.showNotification('Product removed from cart', 'info');
    }

    updateQuantity(productId, variant, quantity) {
        const item = this.cart.find(item => item.id === productId && item.variant === variant);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId, variant);
            } else {
                item.quantity = quantity;
                this.saveCart();
            }
        }
    }

    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.cart.reduce((total, item) => {
            const price = item.salePrice || item.price;
            return total + (price * item.quantity);
        }, 0);
    }

    updateCartUI() {
        const cartCount = document.getElementById('cart-count');
        if (cartCount) {
            cartCount.textContent = this.getTotalItems();
        }

        // Update cart page if on cart page
        if (window.location.pathname.includes('cart.html')) {
            this.renderCartPage();
        }
    }

    renderCartPage() {
        const cartContainer = document.getElementById('cart-items');
        const cartSummary = document.getElementById('cart-summary');
        
        if (!cartContainer) return;

        if (this.cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-cart-x display-1 text-muted"></i>
                    <h3 class="mt-3">Your cart is empty</h3>
                    <p class="text-muted">Add some products to get started!</p>
                    <a href="products.html" class="btn btn-primary">Continue Shopping</a>
                </div>
            `;
            if (cartSummary) cartSummary.style.display = 'none';
            return;
        }

        let cartHTML = '';
        this.cart.forEach(item => {
            const price = item.salePrice || item.price;
            const itemTotal = price * item.quantity;
            
            cartHTML += `
                <div class="cart-item">
                    <div class="row align-items-center">
                        <div class="col-md-2">
                            <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                        </div>
                        <div class="col-md-4">
                            <h5 class="mb-1">${item.name}</h5>
                            ${item.variant ? `<p class="text-muted mb-1">Variant: ${item.variant}</p>` : ''}
                            <p class="mb-0">$${price.toFixed(2)}</p>
                        </div>
                        <div class="col-md-3">
                            <div class="quantity-controls">
                                <button onclick="cartManager.updateQuantity('${item.id}', '${item.variant || ''}', ${item.quantity - 1})">-</button>
                                <input type="number" value="${item.quantity}" min="1" onchange="cartManager.updateQuantity('${item.id}', '${item.variant || ''}', parseInt(this.value))">
                                <button onclick="cartManager.updateQuantity('${item.id}', '${item.variant || ''}', ${item.quantity + 1})">+</button>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <h5 class="mb-0">$${itemTotal.toFixed(2)}</h5>
                        </div>
                        <div class="col-md-1">
                            <button class="btn btn-sm btn-outline-danger" onclick="cartManager.removeFromCart('${item.id}', '${item.variant || ''}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        cartContainer.innerHTML = cartHTML;

        if (cartSummary) {
            const subtotal = this.getTotalPrice();
            const shipping = subtotal > 50 ? 0 : 5.99;
            const tax = subtotal * 0.08;
            const total = subtotal + shipping + tax;

            cartSummary.innerHTML = `
                <h5 class="mb-4">Order Summary</h5>
                <div class="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Shipping:</span>
                    <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                    <span>Tax:</span>
                    <span>$${tax.toFixed(2)}</span>
                </div>
                <hr>
                <div class="d-flex justify-content-between mb-3">
                    <strong>Total:</strong>
                    <strong>$${total.toFixed(2)}</strong>
                </div>
                <button class="btn btn-primary w-100" onclick="proceedToCheckout()">Proceed to Checkout</button>
                <a href="products.html" class="btn btn-outline-secondary w-100 mt-2">Continue Shopping</a>
            `;
            cartSummary.style.display = 'block';
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
        notification.style.zIndex = '9999';
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Product Management
class ProductManager {
    constructor() {
        this.products = this.loadProducts();
    }

    loadProducts() {
        // Load products from the Products directory structure
        const products = [];
        
        // Product 1 - Main collection
        products.push({
            id: 'product-1',
            name: 'Classic Engraved Keychain',
            price: 12.99,
            salePrice: 9.99,
            description: 'Elegant engraved keychain perfect for personal gifts and special occasions.',
            image: 'Products/1/main-image-1.jpeg',
            images: [
                'Products/1/main-image-1.jpeg',
                'Products/1/main-image-2.jpeg',
                'Products/1/main-image-3.jpeg',
                'Products/1/main-image-4.jpeg',
                'Products/1/main-image-5.jpeg'
            ],
            variants: ['Silver', 'Gold', 'Bronze'],
            category: 'classic',
            featured: true
        });

        // Product 2 - Variant collection
        products.push({
            id: 'product-2',
            name: 'Premium Custom Keychain',
            price: 18.99,
            salePrice: 14.99,
            description: 'High-quality custom keychain with premium materials and detailed engraving.',
            image: 'Products/2/variant-image-1.jpeg',
            images: [
                'Products/2/variant-image-1.jpeg',
                'Products/2/variant-image-2.jpeg',
                'Products/2/variant-image-3.jpeg',
                'Products/2/variant-image-4.jpeg',
                'Products/2/variant-image-5.jpeg'
            ],
            variants: ['Black', 'Blue', 'Red', 'Green'],
            category: 'premium',
            featured: true
        });

        // Add more products from remaining folders
        for (let i = 3; i <= 6; i++) {
            products.push({
                id: `product-${i}`,
                name: `Engraved Keychain Collection ${i}`,
                price: 15.99,
                salePrice: 11.99,
                description: `Beautiful engraved keychain design ${i} with custom engraving options.`,
                image: `Products/${i}/main-image-1.jpeg`,
                images: [`Products/${i}/main-image-1.jpeg`],
                variants: ['Standard', 'Deluxe'],
                category: 'collection',
                featured: i <= 4
            });
        }

        return products;
    }

    getFeaturedProducts() {
        return this.products.filter(product => product.featured);
    }

    getProductById(id) {
        return this.products.find(product => product.id === id);
    }

    getProductsByCategory(category) {
        return this.products.filter(product => product.category === category);
    }

    searchProducts(query) {
        return this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase())
        );
    }
}

// Initialize managers
const cartManager = new CartManager();
const productManager = new ProductManager();

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function addToCart(productId, variant = null) {
    const product = productManager.getProductById(productId);
    if (product) {
        const cartProduct = { ...product };
        if (variant) {
            cartProduct.variant = variant;
        }
        cartManager.addToCart(cartProduct);
    }
}

function removeFromCart(productId, variant = null) {
    cartManager.removeFromCart(productId, variant);
}

function updateQuantity(productId, variant, quantity) {
    cartManager.updateQuantity(productId, variant, quantity);
}

function proceedToCheckout() {
    // In a real application, this would redirect to a checkout page
    alert('Checkout functionality would be implemented here. For now, this is a demo.');
}

// Newsletter Subscription
function subscribeNewsletter(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    
    // Simulate newsletter subscription
    cartManager.showNotification(`Successfully subscribed with ${email}!`, 'success');
    event.target.reset();
}

// Product Gallery Functions
function changeMainImage(imageUrl, thumbnailElement) {
    const mainImage = document.querySelector('.main-image img');
    if (mainImage) {
        mainImage.src = imageUrl;
        
        // Update active thumbnail
        document.querySelectorAll('.thumbnail').forEach(thumb => {
            thumb.classList.remove('active');
        });
        if (thumbnailElement) {
            thumbnailElement.classList.add('active');
        }
    }
}

function selectVariant(variant, element) {
    // Update selected variant
    document.querySelectorAll('.variant-option').forEach(option => {
        option.classList.remove('selected');
    });
    element.classList.add('selected');
    
    // Update product image if variant has specific image
    const productId = document.querySelector('input[name="product_id"]').value;
    const product = productManager.getProductById(productId);
    if (product && product.variants.includes(variant)) {
        // In a real app, you might have variant-specific images
        console.log(`Selected variant: ${variant}`);
    }
}

// Initialize page-specific content
document.addEventListener('DOMContentLoaded', function() {
    // Load featured products on home page
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        loadFeaturedProducts();
    }

    // Load all products on products page
    if (window.location.pathname.includes('products.html')) {
        loadAllProducts();
    }

    // Load product detail on product page
    if (window.location.pathname.includes('product.html')) {
        loadProductDetail();
    }
});

function loadFeaturedProducts() {
    const container = document.getElementById('featured-products');
    if (!container) return;

    const featuredProducts = productManager.getFeaturedProducts();
    let html = '';

    featuredProducts.forEach(product => {
        const discount = product.salePrice ? Math.round((1 - product.salePrice / product.price) * 100) : 0;
        
        html += `
            <div class="col-md-6 col-lg-4">
                <div class="card product-card h-100">
                    <div class="position-relative overflow-hidden">
                        <img src="${product.image}" class="card-img-top" alt="${product.name}">
                        ${product.salePrice ? `<span class="position-absolute top-0 end-0 m-2 badge bg-danger">${discount}% OFF</span>` : ''}
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">
                            <a href="product.html?id=${product.id}" class="product-title">${product.name}</a>
                        </h5>
                        <p class="card-text text-muted small">${product.description}</p>
                        <div class="product-price mt-auto">
                            $${product.salePrice || product.price}
                            ${product.salePrice ? `<span class="original-price">$${product.price}</span>` : ''}
                        </div>
                        <div class="mt-3">
                            <button class="btn btn-add-cart" onclick="addToCart('${product.id}')">
                                <i class="bi bi-cart-plus me-2"></i>Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function loadAllProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;

    const products = productManager.products;
    let html = '';

    products.forEach(product => {
        const discount = product.salePrice ? Math.round((1 - product.salePrice / product.price) * 100) : 0;
        
        html += `
            <div class="col-md-6 col-lg-4">
                <div class="card product-card h-100">
                    <div class="position-relative overflow-hidden">
                        <img src="${product.image}" class="card-img-top" alt="${product.name}">
                        ${product.salePrice ? `<span class="position-absolute top-0 end-0 m-2 badge bg-danger">${discount}% OFF</span>` : ''}
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">
                            <a href="product.html?id=${product.id}" class="product-title">${product.name}</a>
                        </h5>
                        <p class="card-text text-muted small">${product.description}</p>
                        <div class="product-price mt-auto">
                            $${product.salePrice || product.price}
                            ${product.salePrice ? `<span class="original-price">$${product.price}</span>` : ''}
                        </div>
                        <div class="mt-3">
                            <button class="btn btn-add-cart" onclick="addToCart('${product.id}')">
                                <i class="bi bi-cart-plus me-2"></i>Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) return;

    const product = productManager.getProductById(productId);
    if (!product) return;

    // Update product information
    document.querySelector('.product-title').textContent = product.name;
    document.querySelector('.product-description').textContent = product.description;
    document.querySelector('.product-price').innerHTML = `
        $${product.salePrice || product.price}
        ${product.salePrice ? `<span class="original-price">$${product.price}</span>` : ''}
    `;

    // Load product images
    const mainImage = document.querySelector('.main-image img');
    const thumbnailList = document.querySelector('.thumbnail-list');
    
    if (mainImage) {
        mainImage.src = product.image;
    }

    if (thumbnailList && product.images && product.images.length > 1) {
        let thumbnailsHTML = '';
        product.images.forEach((image, index) => {
            thumbnailsHTML += `
                <div class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeMainImage('${image}', this)">
                    <img src="${image}" alt="Product view ${index + 1}">
                </div>
            `;
        });
        thumbnailList.innerHTML = thumbnailsHTML;
    }

    // Load variants
    const variantsContainer = document.querySelector('.product-variants');
    if (variantsContainer && product.variants) {
        let variantsHTML = '';
        product.variants.forEach(variant => {
            variantsHTML += `
                <button class="variant-option" onclick="selectVariant('${variant}', this)">
                    ${variant}
                </button>
            `;
        });
        variantsHTML += `
            <input type="hidden" name="product_id" value="${product.id}">
            <input type="hidden" name="selected_variant" value="${product.variants[0]}">
        `;
        variantsContainer.innerHTML = variantsHTML;
    }

    // Update add to cart button
    const addToCartBtn = document.querySelector('.btn-add-to-cart');
    if (addToCartBtn) {
        addToCartBtn.onclick = function() {
            const selectedVariant = document.querySelector('input[name="selected_variant"]')?.value;
            addToCart(productId, selectedVariant);
        };
    }
}

// Search functionality
function searchProducts() {
    const query = document.getElementById('search-input').value;
    const results = productManager.searchProducts(query);
    
    // Display search results (implement as needed)
    console.log('Search results:', results);
}

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Form validation
function validateForm(form) {
    let isValid = true;
    form.querySelectorAll('input[required], textarea[required], select[required]').forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('is-invalid');
            isValid = false;
        } else {
            field.classList.remove('is-invalid');
        }
    });
    return isValid;
}

// Contact form submission
function submitContactForm(event) {
    event.preventDefault();
    
    if (!validateForm(event.target)) {
        cartManager.showNotification('Please fill in all required fields', 'warning');
        return;
    }

    // Simulate form submission
    cartManager.showNotification('Message sent successfully! We will contact you soon.', 'success');
    event.target.reset();
}
