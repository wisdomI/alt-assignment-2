// Product data
const products = [
    {
        id: 1,
        name: "Red Bench",
        category: "people",
        price: 3.89,
        image: "Assets/images/img 1.png",
        bestSeller: true
    },
    {
        id: 2,
        name: "Egg Balloon",
        category: "food",
        price: 93.89,
        image: "Assets/images/img 2.png",
        bestSeller: false
    },
    {
        id: 3,
        name: "Egg Balloon",
        category: "food",
        price: 93.89,
        image: "Assets/images/img 2.png",
        bestSeller: false
    },
    {
        id: 4,
        name: "Man",
        category: "people",
        price: 100.00,
        image: "Assets/images/img 3.png",
        bestSeller: false
    },
    {
        id: 5,
        name: "Architecture",
        category: "landmarks",
        price: 101.00,
        image: "Assets/images/img 4.png",
        bestSeller: false
    },
    {
        id: 6,
        name: "Architecture",
        category: "landmarks",
        price: 101.00,
        image: "Assets/images/img 4.png",
        bestSeller: false
    }
];

// DOM Elements
const sortSelect = document.getElementById('sortSelect');
const productsGrid = document.querySelector('.products-grid');
const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
const priceCheckboxes = document.querySelectorAll('input[name="price"]');
const pagination = document.querySelector('.pagination');

// Cart elements
const cartDropdown = document.getElementById('cartDropdown');
const cartClearBtn = document.getElementById('cartClearBtn');
const cartIcon = document.querySelector('.cart-icon');
const cartContainer = document.querySelector('.cart-container');

// Mobile filter elements
const mobileFilterBtn = document.getElementById('mobileFilterBtn');
const mobileFilterOverlay = document.getElementById('mobileFilterOverlay');
const mobileFilterClose = document.getElementById('mobileFilterClose');
const clearFiltersBtn = document.getElementById('clearFilters');
const saveFiltersBtn = document.getElementById('saveFilters');

// State
let currentPage = 2;
let filteredProducts = [...products];
let sortBy = 'price';
let cartItems = [
    {
        id: 0,
        name: "Samurai King Resting",
        category: "pets",
        price: 10000.00,
        image: "Assets/images/HeroPup.png",
        quantity: 1
    }
];
let cartCount = 1;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    setupEventListeners();
    updateCartDisplay(); // Initialize cart display with the Samurai King item
});

// Event Listeners
function setupEventListeners() {
    // Sort functionality
    sortSelect.addEventListener('change', function(e) {
        sortBy = e.target.value;
        sortProducts();
        renderProducts();
    });

    // Category filters
    categoryCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            filterProducts();
            renderProducts();
            syncFiltersToMobile(); // Sync with mobile filters
        });
    });

    // Price filters
    priceCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            filterProducts();
            renderProducts();
            syncFiltersToMobile(); // Sync with mobile filters
        });
    });

    // Pagination
    pagination.addEventListener('click', function(e) {
        if (e.target.classList.contains('page-btn')) {
            const pageText = e.target.textContent;
            if (pageText === '<') {
                if (currentPage > 1) {
                    currentPage--;
                    updatePagination();
                }
            } else if (pageText === '>') {
                if (currentPage < 4) {
                    currentPage++;
                    updatePagination();
                }
            } else {
                currentPage = parseInt(pageText);
                updatePagination();
            }
        }
    });

    // Add to cart buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart-btn')) {
            addToCart(e.target);
        }
    });

    // Mobile filter functionality
    if (mobileFilterBtn) {
        mobileFilterBtn.addEventListener('click', openMobileFilter);
    }
    
    if (mobileFilterClose) {
        mobileFilterClose.addEventListener('click', closeMobileFilter);
    }
    
    if (mobileFilterOverlay) {
        mobileFilterOverlay.addEventListener('click', function(e) {
            if (e.target === mobileFilterOverlay) {
                closeMobileFilter();
            }
        });
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
    
    if (saveFiltersBtn) {
        saveFiltersBtn.addEventListener('click', saveFilters);
    }

    // Cart functionality
    if (cartIcon) {
        cartIcon.addEventListener('click', toggleCart);
    }
    
    if (cartClearBtn) {
        cartClearBtn.addEventListener('click', clearCart);
    }
    
    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        if (cartContainer && !cartContainer.contains(e.target) && cartDropdown.classList.contains('active')) {
            closeCart();
        }
    });
}

// Filter products based on selected categories and price ranges
function filterProducts() {
    const selectedCategories = Array.from(categoryCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    const selectedPriceRanges = Array.from(priceCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    filteredProducts = products.filter(product => {
        // Category filter
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category);
        
        // Price filter
        let priceMatch = true;
        if (selectedPriceRanges.length > 0) {
            priceMatch = selectedPriceRanges.some(range => {
                switch(range) {
                    case 'under20':
                        return product.price < 20;
                    case '20-100':
                        return product.price >= 20 && product.price <= 100;
                    case '100-200':
                        return product.price > 100 && product.price <= 200;
                    case 'over200':
                        return product.price > 200;
                    default:
                        return true;
                }
            });
        }

        return categoryMatch && priceMatch;
    });

    sortProducts();
}

// Sort products
function sortProducts() {
    filteredProducts.sort((a, b) => {
        switch(sortBy) {
            case 'price':
                return a.price - b.price;
            case 'name':
                return a.name.localeCompare(b.name);
            case 'category':
                return a.category.localeCompare(b.category);
            default:
                return 0;
        }
    });
}

// Render products grid
function renderProducts() {
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        ${product.bestSeller ? '<div class="best-seller-label">Best Seller</div>' : ''}
        <img src="${product.image}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <div class="product-cart-text">ADD TO CART</div>
        </div>
        <div class="product-details">
            <div class="product-category">${capitalizeFirst(product.category)}</div>
            <h3 class="product-name">${product.name}</h3>
            <div class="product-price">$${product.price.toFixed(2)}</div>
        </div>
    `;
    return card;
}

// Add to cart functionality
function addToCart(button) {
    const productId = parseInt(button.dataset.productId);
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // Add to cart
        const existingItem = cartItems.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cartItems.push({...product, quantity: 1});
        }
        
        // Update cart count
        cartCount += 1;
        updateCartDisplay();
        
        // Visual feedback
        button.textContent = 'ADDED!';
        button.style.backgroundColor = '#28a745';
        
        setTimeout(() => {
            button.textContent = 'ADD TO CART';
            button.style.backgroundColor = '#000';
        }, 1500);
        
        // Show notification
        showNotification(`${product.name} added to cart!`);
        
        // Add cart animation
        animateCartIcon();
    }
}

// Update cart display
function updateCartDisplay() {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        if (cartCount > 0) {
            cartCountElement.textContent = cartCount;
            cartCountElement.classList.remove('hidden');
        } else {
            cartCountElement.classList.add('hidden');
        }
    }
}

// Animate cart icon when item is added
function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    const cartCountElement = document.querySelector('.cart-count');
    
    if (cartIcon && cartCountElement) {
        // Add bounce animation
        cartIcon.style.transform = 'scale(1.2)';
        cartCountElement.style.transform = 'scale(1.3)';
        cartCountElement.style.backgroundColor = '#ff4757';
        
        setTimeout(() => {
            cartIcon.style.transform = 'scale(1)';
            cartCountElement.style.transform = 'scale(1)';
            cartCountElement.style.backgroundColor = '#ff6b6b';
        }, 200);
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 4px;
        z-index: 1000;
        font-size: 14px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2700);
}

// Update pagination
function updatePagination() {
    const pageButtons = pagination.querySelectorAll('.page-btn');
    pageButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === currentPage.toString()) {
            btn.classList.add('active');
        }
    });
}

// Utility function
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Smooth scrolling for better UX
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Handle window resize for responsive behavior
window.addEventListener('resize', function() {
    // Re-render products on resize to ensure proper layout
    renderProducts();
});

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
        const focusedElement = document.activeElement;
        if (focusedElement.classList.contains('checkbox-label') || 
            focusedElement.classList.contains('page-btn') ||
            focusedElement.classList.contains('add-to-cart-btn')) {
            e.preventDefault();
            focusedElement.click();
        }
    }
});

// Initialize filters based on current state
function initializeFilters() {
    // Set initial sort
    sortSelect.value = sortBy;
    
    // Set initial pagination
    updatePagination();
}

// Call initialization
initializeFilters();

// Mobile Filter Functions
function openMobileFilter() {
    if (mobileFilterOverlay) {
        mobileFilterOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
}

function closeMobileFilter() {
    if (mobileFilterOverlay) {
        mobileFilterOverlay.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }
}

function clearAllFilters() {
    // Clear all checkboxes
    const allCheckboxes = document.querySelectorAll('.mobile-filter-content input[type="checkbox"]');
    allCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Also clear desktop filters
    const desktopCheckboxes = document.querySelectorAll('.filters-sidebar input[type="checkbox"]');
    desktopCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset filters and re-render
    filteredProducts = [...products];
    sortProducts();
    renderProducts();
}

function saveFilters() {
    // Sync mobile filter selections with desktop filters
    const mobileCategoryCheckboxes = document.querySelectorAll('.mobile-filter-content input[name="category"]');
    const mobilePriceCheckboxes = document.querySelectorAll('.mobile-filter-content input[name="price"]');
    
    const desktopCategoryCheckboxes = document.querySelectorAll('.filters-sidebar input[name="category"]');
    const desktopPriceCheckboxes = document.querySelectorAll('.filters-sidebar input[name="price"]');
    
    // Sync category filters
    mobileCategoryCheckboxes.forEach((mobileCheckbox, index) => {
        if (desktopCategoryCheckboxes[index]) {
            desktopCategoryCheckboxes[index].checked = mobileCheckbox.checked;
        }
    });
    
    // Sync price filters
    mobilePriceCheckboxes.forEach((mobileCheckbox, index) => {
        if (desktopPriceCheckboxes[index]) {
            desktopPriceCheckboxes[index].checked = mobileCheckbox.checked;
        }
    });
    
    // Apply filters and close modal
    filterProducts();
    renderProducts();
    closeMobileFilter();
}

// Sync desktop filters with mobile filters when they change
function syncFiltersToMobile() {
    const desktopCategoryCheckboxes = document.querySelectorAll('.filters-sidebar input[name="category"]');
    const desktopPriceCheckboxes = document.querySelectorAll('.filters-sidebar input[name="price"]');
    
    const mobileCategoryCheckboxes = document.querySelectorAll('.mobile-filter-content input[name="category"]');
    const mobilePriceCheckboxes = document.querySelectorAll('.mobile-filter-content input[name="price"]');
    
    // Sync category filters
    desktopCategoryCheckboxes.forEach((desktopCheckbox, index) => {
        if (mobileCategoryCheckboxes[index]) {
            mobileCategoryCheckboxes[index].checked = desktopCheckbox.checked;
        }
    });
    
    // Sync price filters
    desktopPriceCheckboxes.forEach((desktopCheckbox, index) => {
        if (mobilePriceCheckboxes[index]) {
            mobilePriceCheckboxes[index].checked = desktopCheckbox.checked;
        }
    });
}

// Cart Dropdown Functions
function toggleCart() {
    if (cartDropdown) {
        cartDropdown.classList.toggle('active');
    }
}

function openCart() {
    if (cartDropdown) {
        cartDropdown.classList.add('active');
    }
}

function closeCart() {
    if (cartDropdown) {
        cartDropdown.classList.remove('active');
    }
}

function clearCart() {
    // Clear cart items
    cartItems = [];
    cartCount = 0;
    updateCartDisplay();
    
    // Close cart dropdown
    closeCart();
    
    // Show notification
    showNotification('Cart cleared!');
}
