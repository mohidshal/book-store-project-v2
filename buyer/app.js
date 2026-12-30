
// ======================================================
// OLD DIPLOMA & COLLEGE BOOKS VERIFIED STORE
// BUYER PANEL - COMPLETE APP.JS
// HTML + CSS + JAVASCRIPT + NODE.JS + MONGODB
// ======================================================


// ======================================================
// 1. API CONFIGURATION
// ======================================================

const API_URL = "http://localhost:5001/api/books";
const ORDERS_API_URL = "http://localhost:5001/api/orders";
const BUYERS_API_URL = "http://localhost:5001/api/buyers";


// ======================================================
// 2. GET HTML ELEMENTS
// ======================================================

const bookGrid = document.getElementById("book-grid");

const searchInput = document.getElementById("search-input");

const categoryFilter = document.getElementById("category-filter");

const conditionFilter = document.getElementById("condition-filter");

const sortFilter = document.getElementById("sort-filter");

const cartContent = document.getElementById("cart-content");

const modal = document.getElementById("book-modal");

// Support both modal IDs used in your previous HTML versions
const modalContent =
    document.getElementById("modal-details") ||
    document.getElementById("modal-content");

const toast = document.getElementById("toast");

const loadingMessage = document.getElementById("loading-message");

const errorMessage = document.getElementById("error-message");

const bookCount = document.getElementById("book-count");


// ======================================================
// 3. BOOK DATA
// Books will now come from your MongoDB database.
// ======================================================

let books = [];


// ======================================================
// 4. CART DATA
// Cart is saved in browser localStorage.
// ======================================================

function loadCart() {

    try {

        const savedCart = JSON.parse(
            localStorage.getItem("buyerCart")
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart
            .filter(item =>
                item &&
                item.bookId &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            )
            .map(item => ({
                bookId: String(item.bookId),
                quantity: Number(item.quantity)
            }));

    } catch (error) {

        console.error("Could not load cart:", error);

        return [];

    }

}


let cart = loadCart();


// ======================================================
// 5. SAVE CART
// ======================================================

function saveCart() {

    localStorage.setItem(
        "buyerCart",
        JSON.stringify(cart)
    );

    updateCartCount();

}


// ======================================================
// 6. HELPER FUNCTIONS
// ======================================================

// Escape HTML to prevent unsafe text insertion
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// Format prices in Pakistani Rupees
function formatPrice(price) {

    return "Rs. " + Number(price || 0).toLocaleString("en-PK");

}


// Get book image
function getBookImage(book) {

    const image =
        book.images?.[0] ||
        book.image ||
        "";

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    // Fallback when no public image URL exists
    return "https://placehold.co/400x500/e5e7eb/202c4b?text=Book+Image";

}


// Display notification
let toastTimer;

function showToast(message) {

    if (!toast) {
        console.log(message);
        return;
    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// ======================================================
// 7. FETCH BOOKS FROM MONGODB
// ======================================================

async function loadBooks() {

    try {

        if (loadingMessage) {
            loadingMessage.classList.remove("hidden");
            loadingMessage.textContent = "Loading available books...";
        }

        if (errorMessage) {
            errorMessage.classList.add("hidden");
        }


        // Request books from your Buyer API
        const response = await fetch(API_URL);

        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load books"
            );

        }


        // Read books from API response
        const receivedBooks = Array.isArray(data)
            ? data
            : data.books;


        if (!Array.isArray(receivedBooks)) {

            throw new Error("Invalid book data received from server");

        }


        // Convert MongoDB documents into frontend format
        books = receivedBooks.map(book => ({

            id: String(book._id || book.id),

            title: book.title || "Untitled Book",

            author: book.author || "Unknown Author",

            category: book.category || "Uncategorized",

            price: Number(book.price || 0),

            condition: book.condition || "Good",

            stock: Number(book.stock || 0),

            description: book.description || "",

            sellerName: book.sellerName || "Book Seller",

            image: getBookImage(book)

        }));


        renderBooks();

        renderCart();

        updateCartCount();


    } catch (error) {

        console.error("Book loading error:", error);

        books = [];

        renderBooks();

        if (errorMessage) {

            errorMessage.textContent =
                "Unable to load books. Please check your Buyer API connection.";

            errorMessage.classList.remove("hidden");

        }

        if (bookCount) {
            bookCount.textContent = "Books unavailable";
        }

    } finally {

        if (loadingMessage) {
            loadingMessage.classList.add("hidden");
        }

    }

}


// ======================================================
// 8. DISPLAY BOOKS
// SEARCH, FILTER AND SORT
// ======================================================

function renderBooks() {

    if (!bookGrid) return;


    const searchValue = searchInput?.value
        .trim()
        .toLowerCase() || "";


    const categoryValue = categoryFilter?.value || "all";

    const conditionValue = conditionFilter?.value || "all";

    const sortValue = sortFilter?.value || "newest";


    // Filter books
    let filteredBooks = books.filter(book => {

        const matchesSearch =

            book.title.toLowerCase().includes(searchValue) ||

            book.author.toLowerCase().includes(searchValue) ||

            book.category.toLowerCase().includes(searchValue);


        const matchesCategory =

            categoryValue === "all" ||

            categoryValue === "" ||

            book.category === categoryValue;


        const matchesCondition =

            conditionValue === "all" ||

            conditionValue === "" ||

            book.condition === conditionValue;


        return (
            matchesSearch &&
            matchesCategory &&
            matchesCondition
        );

    });


    // Sort books by price
    if (sortValue === "low" || sortValue === "price-low") {

        filteredBooks.sort(
            (a, b) => a.price - b.price
        );

    }


    if (sortValue === "high" || sortValue === "price-high") {

        filteredBooks.sort(
            (a, b) => b.price - a.price
        );

    }


    // Update book count
    if (bookCount) {

        bookCount.textContent =
            `${filteredBooks.length} books available`;

    }


    // Show empty message
    if (filteredBooks.length === 0) {

        bookGrid.innerHTML = `
            <div class="empty-message">
                <h3>No Books Found</h3>
                <p>Try another search or filter.</p>
            </div>
        `;

        return;

    }


    // Generate book cards
    bookGrid.innerHTML = filteredBooks.map(book => `

        <article class="book-card">

            <img
                src="${escapeHTML(book.image)}"
                alt="${escapeHTML(book.title)}"
                loading="lazy"
            >

            <div class="book-info">

                <span class="condition">
                    ${escapeHTML(book.condition)}
                </span>

                <h3>
                    ${escapeHTML(book.title)}
                </h3>

                <p class="author">
                    By ${escapeHTML(book.author)}
                </p>

                <p class="category">
                    ${escapeHTML(book.category)}
                </p>

                <p class="category">
                    ${book.stock} copies available
                </p>

                <div class="book-price">
                    ${formatPrice(book.price)}
                </div>

                <div class="book-actions">

                    <button
                        class="details-btn"
                        data-action="details"
                        data-id="${escapeHTML(book.id)}"
                    >
                        Details
                    </button>

                    <button
                        class="add-btn"
                        data-action="add"
                        data-id="${escapeHTML(book.id)}"
                    >
                        Add to Cart
                    </button>

                </div>

            </div>

        </article>

    `).join("");

}


// ======================================================
// 9. ADD BOOK TO CART
// ======================================================

function addToCart(bookId) {

    const book = books.find(
        item => item.id === String(bookId)
    );


    if (!book) {

        showToast("Book not found!");

        return;

    }


    if (book.stock <= 0) {

        showToast("This book is out of stock!");

        return;

    }


    const existingItem = cart.find(
        item => item.bookId === book.id
    );


    if (existingItem) {

        if (existingItem.quantity >= book.stock) {

            showToast("Maximum available stock reached!");

            return;

        }

        existingItem.quantity++;

    } else {

        cart.push({

            bookId: book.id,

            quantity: 1

        });

    }


    saveCart();

    showToast("Book added to your cart!");

}


// ======================================================
// 10. UPDATE CART COUNT
// ======================================================

function updateCartCount() {

    const totalQuantity = cart.reduce(

        (total, item) => total + item.quantity,

        0

    );


    const cartCount = document.getElementById("cart-count");

    const topCartCount = document.getElementById("top-cart-count");


    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    if (topCartCount) {
        topCartCount.textContent = totalQuantity;
    }

}


// ======================================================
// 11. DISPLAY SHOPPING CART
// ======================================================

function renderCart() {

    if (!cartContent) return;


    // Match cart records with MongoDB book data
    const cartItems = cart.map(item => {

        const book = books.find(
            book => book.id === item.bookId
        );

        return {
            ...item,
            book
        };

    });


    // Empty cart
    if (cartItems.length === 0) {

        cartContent.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">🛒</div>

                <h3>Your Cart is Empty</h3>

                <p>Explore books and add your favourites.</p>

                <br>

                <button
                    class="add-btn"
                    data-view="browse"
                >
                    Browse Books
                </button>

            </div>

        `;

        return;

    }


    // Calculate subtotal for available books
    const subtotal = cartItems.reduce(

        (total, item) => {

            if (!item.book) return total;

            return total +
                item.book.price * item.quantity;

        },

        0

    );


    // Generate cart
    cartContent.innerHTML = `

        <div class="cart-layout">

            <div class="cart-items">

                <h3>
                    Selected Books (${cartItems.length})
                </h3>

                ${cartItems.map(item => {

                    // Book may have become unavailable
                    if (!item.book) {

                        return `

                            <div class="cart-row">

                                <div class="cart-row-info">

                                    <h3>Book No Longer Available</h3>

                                    <p>Please remove this item.</p>

                                </div>

                                <button
                                    class="remove-btn"
                                    data-action="remove"
                                    data-id="${escapeHTML(item.bookId)}"
                                >
                                    Remove
                                </button>

                            </div>

                        `;

                    }


                    const book = item.book;

                    return `

                        <div class="cart-row">

                            <img
                                src="${escapeHTML(book.image)}"
                                alt="${escapeHTML(book.title)}"
                            >

                            <div class="cart-row-info">

                                <h3>
                                    ${escapeHTML(book.title)}
                                </h3>

                                <p>
                                    ${escapeHTML(book.author)}
                                </p>

                                <strong>
                                    ${formatPrice(book.price)}
                                </strong>

                                <div class="quantity-controls">

                                    <button
                                        data-action="decrease"
                                        data-id="${escapeHTML(item.bookId)}"
                                        aria-label="Decrease quantity"
                                    >−</button>

                                    <span>${item.quantity}</span>

                                    <button
                                        data-action="increase"
                                        data-id="${escapeHTML(item.bookId)}"
                                        aria-label="Increase quantity"
                                    >+</button>

                                </div>

                            </div>


                            <button
                                class="remove-btn"
                                data-action="remove"
                                data-id="${escapeHTML(item.bookId)}"
                            >
                                Remove
                            </button>

                        </div>

                    `;

                }).join("")}

            </div>


            <div class="cart-summary">

                <h3>Order Summary</h3>

                <div class="summary-row">

                    <span>Subtotal</span>

                    <span>${formatPrice(subtotal)}</span>

                </div>


                <div class="summary-row">

                    <span>Delivery</span>

                    <span>Calculated at checkout</span>

                </div>


                <div class="summary-row total-row">

                    <span>Total</span>

                    <span>${formatPrice(subtotal)}</span>

                </div>


                <button
                    class="checkout-btn"
                    id="checkout-btn"
                >
                    Continue to Checkout
                </button>

                <p class="category">
                    Delivery charges will be calculated at checkout.
                </p>

            </div>

        </div>

    `;

}

// ======================================================
// CHECKOUT SUMMARY
// ======================================================

function renderCheckoutSummary() {

    const summary = document.getElementById("checkout-summary");

    if (!summary) return;

    let total = 0;

    summary.innerHTML = cart.map(item => {

        const book = books.find(
            book => book.id === item.bookId
        );

        if (!book) return "";

        const itemTotal = book.price * item.quantity;

        total += itemTotal;

        return `
            <div class="summary-row">
                <span>
                    ${escapeHTML(book.title)} × ${item.quantity}
                </span>

                <span>
                    ${formatPrice(itemTotal)}
                </span>
            </div>
        `;

    }).join("");

    summary.innerHTML += `
        <hr>

        <div class="summary-row total-row">
            <strong>Total</strong>
            <strong>${formatPrice(total)}</strong>
        </div>
    `;
}

// ======================================================
// ORDER TRACKING TIMELINE
// ======================================================

function renderOrderTracking(status) {

    const steps = [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered"
    ];

    // Handle cancelled orders separately
    if (status === "Cancelled") {

        return `
            <div class="order-tracking cancelled-tracking">

                <h4>Order Tracking</h4>

                <p class="cancelled-message">
                    Your order has been cancelled.
                </p>

            </div>
        `;
    }

    // Find current order progress
    const currentIndex = steps.indexOf(status);

    const activeIndex = currentIndex >= 0
        ? currentIndex
        : 0;

    return `

        <div class="order-tracking">

            <div class="tracking-header">

                <h4>Order Tracking</h4>

                <span>
                    Current Status: ${escapeHTML(status || "Pending")}
                </span>

            </div>

            <ol class="tracking-steps">

                ${steps.map((step, index) => {

                    let stepClass = "";

                    if (index < activeIndex) {
                        stepClass = "completed";
                    }

                    if (index === activeIndex) {
                        stepClass = "current";
                    }

                    return `

                        <li class="tracking-step ${stepClass}">

                            <span class="tracking-dot"></span>

                            <span class="tracking-label">
                                ${step}
                            </span>

                        </li>

                    `;

                }).join("")}

            </ol>

            <p class="tracking-note">
                Order progress is updated by the store.
            </p>

        </div>

    `;
}


// ======================================================
// DISPLAY ORDERS SAVED IN MONGODB
// ======================================================

async function renderOrders() {

    const ordersContent = document.getElementById("orders-content");

    if (!ordersContent) return;

    const token = sessionStorage.getItem("buyerToken");

    if (!token) {
        ordersContent.innerHTML = `
            <div class="empty-state">
                <h3>Please Login to View Your Orders</h3>
                <p>Your orders are linked to your buyer account.</p>
                <a class="add-btn" href="login.html">Login</a>
            </div>
        `;
        return;
    }

    ordersContent.innerHTML = `<p class="category">Loading your orders...</p>`;

    try {
        const response = await fetch(`${ORDERS_API_URL}/my-orders`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load orders.");
        }

        const orders = Array.isArray(data.orders) ? data.orders : [];

        if (orders.length === 0) {
            ordersContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📦</div>
                    <h3>No Orders Yet</h3>
                    <p>Your successfully placed orders will appear here.</p>
                    <button class="add-btn" data-view="browse">Browse Books</button>
                </div>
            `;
            return;
        }

        ordersContent.innerHTML = orders.map(order => {
            const orderDate = order.createdAt
                ? new Date(order.createdAt).toLocaleString("en-PK", {
                    dateStyle: "medium",
                    timeStyle: "short"
                })
                : "Date unavailable";

            const orderItems = (order.items || []).map(item => `
                <div class="order-item">
                    <div>
                        <strong>${escapeHTML(item.title || "Book")}</strong>
                        <p>Quantity: ${Number(item.quantity) || 0}</p>
                    </div>
                    <strong>${formatPrice(item.lineTotal ?? (item.unitPrice * item.quantity))}</strong>
                </div>
            `).join("");

            const shortOrderId = String(order._id || "").slice(-8).toUpperCase();
            const address = order.shippingAddress || {};
            const trackingMarkup = renderOrderTracking(
            order.status || "Pending"
);

            return `
                <article class="order-card">
                    <div class="order-card-header">
                        <div>
                            <h3>Order #${escapeHTML(shortOrderId)}</h3>
                            <p>${escapeHTML(orderDate)}</p>
                        </div>
                        <span class="order-status">${escapeHTML(order.status || "Pending")}</span>
                    </div>

                    <div class="order-items-list">
                        ${orderItems}
                    </div>
                    ${trackingMarkup}

                    <div class="order-card-footer">
                        <div>
                            <p><strong>Payment:</strong> Cash on Delivery</p>
                            <p><strong>Delivery:</strong> ${escapeHTML(address.city || "")}</p>
                        </div>
                        <div class="order-total">
                            <span>Total</span>
                            <strong>${formatPrice(order.total)}</strong>
                        </div>
                    </div>
                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Order history error:", error);
        ordersContent.innerHTML = `
            <div class="empty-state">
                <h3>Unable to Load Orders</h3>
                <p>${escapeHTML(error.message)}</p>
                <button class="add-btn" onclick="renderOrders()">Try Again</button>
            </div>
        `;
    }
}

// ======================================================
// MY ACCOUNT - UPDATE SIDEBAR INFORMATION
// ======================================================

function updateBuyerSidebar(buyer) {

    const sidebarName = document.querySelector(
        ".sidebar-bottom .user-info strong"
    );

    const sidebarAvatar = document.querySelector(
        ".sidebar-bottom .user-avatar"
    );

    const welcomeMessage = document.querySelector(
        ".buyer-welcome"
    );

    if (sidebarName) {
        sidebarName.textContent = buyer.name;
    }

    if (sidebarAvatar) {
        sidebarAvatar.textContent =
            buyer.name.charAt(0).toUpperCase();
    }

    if (welcomeMessage) {
        welcomeMessage.textContent = `Hi, ${buyer.name}`;
    }

}

// ======================================================
// DISPLAY BUYER ACCOUNT
// ======================================================

async function renderAccount() {

    const accountContent = document.getElementById(
        "account-content"
    );

    if (!accountContent) return;

    const token = sessionStorage.getItem("buyerToken");

    // Check login
    if (!token) {

        accountContent.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">👤</div>

                <h3>Please Login</h3>

                <p>Login to manage your buyer account.</p>

                <a href="login.html" class="add-btn">
                    Login
                </a>

            </div>
        `;

        return;
    }

    accountContent.innerHTML = `
        <p>Loading your account information...</p>
    `;

    try {

        // Fetch profile from MongoDB
        const response = await fetch(
            `${BUYERS_API_URL}/me`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load account."
            );
        }

        const buyer = data.buyer;

        // Save updated buyer information locally
        sessionStorage.setItem(
            "buyerInfo",
            JSON.stringify(buyer)
        );

        updateBuyerSidebar(buyer);

        // Display account forms
        accountContent.innerHTML = `

            <div class="account-grid">

                <!-- PROFILE INFORMATION -->

                <div class="account-card">

                    <h3>Personal Information</h3>

                    <p class="account-description">
                        Manage your registered buyer information.
                    </p>

                    <form id="profile-form">

                        <label for="profile-name">
                            Full Name
                        </label>

                        <input
                            type="text"
                            id="profile-name"
                            name="name"
                            value="${escapeHTML(buyer.name)}"
                            required
                            minlength="2"
                        >

                        <label for="profile-email">
                            Email Address
                        </label>

                        <input
                            type="email"
                            id="profile-email"
                            name="email"
                            value="${escapeHTML(buyer.email)}"
                            required
                        >

                        <label for="profile-phone">
                            Phone Number
                        </label>

                        <input
                            type="tel"
                            id="profile-phone"
                            name="phone"
                            value="${escapeHTML(buyer.phone)}"
                            required
                        >

                        <button
                            type="submit"
                            class="account-submit-btn"
                        >
                            Save Changes
                        </button>

                        <p
                            id="profile-message"
                            class="account-message"
                            aria-live="polite"
                        ></p>

                    </form>

                </div>

                <!-- CHANGE PASSWORD -->

                <div class="account-card">

                    <h3>Change Password</h3>

                    <p class="account-description">
                        Keep your buyer account secure.
                    </p>

                    <form id="password-form">

                        <label for="current-password">
                            Current Password
                        </label>

                        <input
                            type="password"
                            id="current-password"
                            name="currentPassword"
                            placeholder="Enter current password"
                            required
                        >

                        <label for="new-password">
                            New Password
                        </label>

                        <input
                            type="password"
                            id="new-password"
                            name="newPassword"
                            placeholder="Enter new password"
                            minlength="6"
                            maxlength="72"
                            required
                        >

                        <label for="confirm-password">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            id="confirm-password"
                            name="confirmPassword"
                            placeholder="Confirm new password"
                            minlength="6"
                            maxlength="72"
                            required
                        >

                        <button
                            type="submit"
                            class="account-submit-btn"
                        >
                            Change Password
                        </button>

                        <p
                            id="password-message"
                            class="account-message"
                            aria-live="polite"
                        ></p>

                    </form>

                </div>

            </div>

            <!-- ACCOUNT LOGOUT -->

            <div class="account-logout-card">

                <div>
                    <h3>Logout</h3>

                    <p>
                        Sign out of your buyer account.
                    </p>
                </div>

                <button
                    type="button"
                    id="account-logout-btn"
                    class="logout-btn"
                >
                    Logout
                </button>

            </div>

        `;

        // Connect profile form
        document.getElementById("profile-form")
            .addEventListener(
                "submit",
                updateBuyerProfile
            );

        // Connect password form
        document.getElementById("password-form")
            .addEventListener(
                "submit",
                changeBuyerPassword
            );

        // Connect logout button
        document.getElementById("account-logout-btn")
            .addEventListener(
                "click",
                logoutBuyer
            );

    } catch (error) {

        console.error("Account error:", error);

        accountContent.innerHTML = `
            <div class="empty-state">

                <h3>Unable to Load Account</h3>

                <p>${escapeHTML(error.message)}</p>

                <a href="login.html" class="add-btn">
                    Login Again
                </a>

            </div>
        `;

    }

}

// ======================================================
// UPDATE BUYER PROFILE
// ======================================================

async function updateBuyerProfile(event) {

    event.preventDefault();

    const form = event.target;

    const message = document.getElementById(
        "profile-message"
    );

    const button = form.querySelector(
        'button[type="submit"]'
    );

    const token = sessionStorage.getItem("buyerToken");

    const profileData = {

        name: form.elements.name.value.trim(),

        email: form.elements.email.value.trim(),

        phone: form.elements.phone.value.trim()

    };

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const response = await fetch(
            `${BUYERS_API_URL}/me`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify(profileData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Profile update failed."
            );
        }

        // Update browser session
        sessionStorage.setItem(
            "buyerInfo",
            JSON.stringify(data.buyer)
        );

        // Update sidebar
        updateBuyerSidebar(data.buyer);

        message.textContent = data.message;
        message.className = "account-message success";

        showToast("Profile updated successfully!");

    } catch (error) {

        message.textContent = error.message;
        message.className = "account-message error";

    } finally {

        button.disabled = false;
        button.textContent = "Save Changes";

    }

}

// ======================================================
// CHANGE BUYER PASSWORD
// ======================================================

async function changeBuyerPassword(event) {

    event.preventDefault();

    const form = event.target;

    const message = document.getElementById(
        "password-message"
    );

    const button = form.querySelector(
        'button[type="submit"]'
    );

    const currentPassword =
        form.elements.currentPassword.value;

    const newPassword =
        form.elements.newPassword.value;

    const confirmPassword =
        form.elements.confirmPassword.value;

    const token = sessionStorage.getItem("buyerToken");

    // Check password confirmation
    if (newPassword !== confirmPassword) {

        message.textContent =
            "New passwords do not match.";

        message.className = "account-message error";

        return;
    }

    if (newPassword.length < 6) {

        message.textContent =
            "Password must contain at least 6 characters.";

        message.className = "account-message error";

        return;
    }

    button.disabled = true;
    button.textContent = "Updating...";

    try {

        const response = await fetch(
            `${BUYERS_API_URL}/change-password`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({

                    currentPassword,
                    newPassword

                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Password change failed."
            );
        }

        form.reset();

        message.textContent = data.message;

        message.className = "account-message success";

        showToast("Password changed successfully!");

    } catch (error) {

        message.textContent = error.message;

        message.className = "account-message error";

    } finally {

        button.disabled = false;
        button.textContent = "Change Password";

    }

}

// ======================================================
// BUYER LOGOUT
// ======================================================

function logoutBuyer() {

    sessionStorage.removeItem("buyerToken");

    sessionStorage.removeItem("buyerInfo");

    localStorage.removeItem("buyerCart");

    window.location.href = "login.html";

}


// ======================================================
// 12. CHANGE CART QUANTITY OR REMOVE BOOK
// ======================================================

function updateCartItem(action, bookId) {

    const item = cart.find(
        item => item.bookId === String(bookId)
    );


    const book = books.find(
        book => book.id === String(bookId)
    );


    if (!item) return;


    // Increase quantity
    if (action === "increase") {

        if (!book || item.quantity >= book.stock) {

            showToast("Maximum available stock reached!");

            return;

        }

        item.quantity++;

    }


    // Decrease quantity
    if (action === "decrease") {

        if (item.quantity > 1) {

            item.quantity--;

        }

    }


    // Remove item
    if (action === "remove") {

        cart = cart.filter(
            item => item.bookId !== String(bookId)
        );

        showToast("Book removed from cart!");

    }


    saveCart();

    renderCart();

}


// ======================================================
// 13. BOOK DETAILS MODAL
// ======================================================

function showBookDetails(bookId) {

    const book = books.find(
        item => item.id === String(bookId)
    );


    if (!book || !modal || !modalContent) return;


    modalContent.innerHTML = `

        <div class="modal-product">

            <img
                src="${escapeHTML(book.image)}"
                alt="${escapeHTML(book.title)}"
            >

            <div>

                <span class="condition">
                    ${escapeHTML(book.condition)}
                </span>

                <h2>
                    ${escapeHTML(book.title)}
                </h2>

                <p>
                    Author: ${escapeHTML(book.author)}
                </p>

                <p>
                    Category: ${escapeHTML(book.category)}
                </p>

                <p>
                    Seller: ${escapeHTML(book.sellerName)}
                </p>

                <p>
                    Available Stock: ${book.stock}
                </p>

                <p>
                    ${escapeHTML(book.description)}
                </p>

                <h3 class="book-price">
                    ${formatPrice(book.price)}
                </h3>

                <br>

                <button
                    class="add-btn"
                    data-action="add"
                    data-id="${escapeHTML(book.id)}"
                >
                    Add to Cart
                </button>

            </div>

        </div>

    `;


    // Support the old hidden class and hidden attribute
    modal.hidden = false;

    modal.classList.remove("hidden");

}


// ======================================================
// 14. NAVIGATION BETWEEN VIEWS
// ======================================================

function switchView(viewName) {

    // Hide all pages
    document.querySelectorAll(".view").forEach(view => {

        view.classList.remove("active");

    });


    // Remove active navigation status
    document.querySelectorAll(".nav-link").forEach(button => {

        button.classList.remove("active");

    });


    // Find requested page
    const selectedView = document.getElementById(
        `${viewName}-view`
    );


    if (!selectedView) return;


    selectedView.classList.add("active");


    // Activate sidebar item
    document.querySelector(
        `.nav-link[data-view="${viewName}"]`
    )?.classList.add("active");


    // Update header
    const titles = {
    browse: "Browse Books",
    cart: "My Shopping Cart",
    checkout: "Checkout",
    orders: "My Orders",
    account: "My Account"
};


    const pageTitle = document.getElementById("page-title");

    if (pageTitle) {

        pageTitle.textContent =
            titles[viewName] || "Buyer Panel";

    }


    // Render cart when opened
if (viewName === "cart") {
    renderCart();
}

// Render checkout summary when opened
if (viewName === "checkout") {
    renderCheckoutSummary();
}

// Load this buyer's saved orders when My Orders is opened
if (viewName === "orders") {
    renderOrders();
}

// Load buyer profile when My Account is opened
if (viewName === "account") {
    renderAccount();
}

}


// ======================================================
// 15. NAVIGATION EVENT LISTENERS
// ======================================================

document.querySelectorAll("[data-view]").forEach(button => {

    button.addEventListener("click", () => {

        switchView(button.dataset.view);

    });

});


// ======================================================
// 16. BOOK SEARCH AND FILTER EVENTS
// ======================================================

if (searchInput) {

    searchInput.addEventListener("input", renderBooks);

}


if (categoryFilter) {

    categoryFilter.addEventListener("change", renderBooks);

}


if (conditionFilter) {

    conditionFilter.addEventListener("change", renderBooks);

}


if (sortFilter) {

    sortFilter.addEventListener("change", renderBooks);

}


// ======================================================
// 17. BOOK CARD BUTTON EVENTS
// ======================================================

if (bookGrid) {

    bookGrid.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;


        const action = button.dataset.action;

        const id = button.dataset.id;


        if (action === "add") {

            addToCart(id);

        }


        if (action === "details") {

            showBookDetails(id);

        }

    });

}


// ======================================================
// 18. BOOK DETAILS MODAL BUTTON EVENTS
// ======================================================

if (modalContent) {

    modalContent.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;


        if (button.dataset.action === "add") {

            addToCart(button.dataset.id);

        }

    });

}


// ======================================================
// 19. CART BUTTON EVENTS
// ======================================================

if (cartContent) {

    cartContent.addEventListener("click", event => {

        const button = event.target.closest("button");

        if (!button) return;


        // Return to Browse Books
        if (button.dataset.view === "browse") {

            switchView("browse");

            return;

        }


        // Cart item actions
        if (button.dataset.action) {

            updateCartItem(
                button.dataset.action,
                button.dataset.id
            );

            return;

        }


        // Open Checkout Page
if (button.id === "checkout-btn") {

    if (cart.length === 0) {

        showToast("Your cart is empty!");

        return;
    }

    switchView("checkout");

}

    });

}


// ======================================================
// 20. CLOSE BOOK DETAILS MODAL
// ======================================================

if (modal) {

    modal.addEventListener("click", event => {

        if (event.target.closest("[data-close-modal]")) {

            modal.hidden = true;

            modal.classList.add("hidden");

        }

    });

}


// Close modal using Escape key
document.addEventListener("keydown", event => {

    if (event.key === "Escape" && modal) {

        modal.hidden = true;

        modal.classList.add("hidden");

    }

});

// ======================================================
// CHECKOUT FORM SUBMISSION
// ======================================================

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            showToast("Your cart is empty!");
            switchView("cart");
            return;
        }

        // Orders must belong to a registered and logged-in buyer.
        const token = sessionStorage.getItem("buyerToken");

        if (!token) {
            showToast("Please login before placing an order.");
            window.location.href = "login.html";
            return;
        }

        const customerName = document.getElementById("customer-name").value.trim();
        const customerPhone = document.getElementById("customer-phone").value.trim();
        const customerAddress = document.getElementById("customer-address").value.trim();
        const customerCity = document.getElementById("customer-city").value.trim();
        const paymentMethod = document.querySelector(
            'input[name="payment-method"]:checked'
        )?.value;

        if (!customerName || !customerPhone || !customerAddress || !customerCity) {
            showToast("Please complete all delivery details!");
            return;
        }

        const submitButton = checkoutForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton ? submitButton.textContent : "Place Order";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Placing Order...";
        }

        try {
            const response = await fetch(ORDERS_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        bookId: item.bookId,
                        quantity: item.quantity
                    })),
                    shippingAddress: {
                        fullName: customerName,
                        phone: customerPhone,
                        address: customerAddress,
                        city: customerCity
                    },
                    paymentMethod
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Order could not be placed.");
            }

            // Clear the cart only after the server confirms the order.
            const placedOrderId = data.order?._id || "";
            cart = [];
            saveCart();
            renderCart();
            checkoutForm.reset();

            // Refresh available stock from MongoDB, then show saved orders.
            await loadBooks();
            switchView("orders");

            const shortOrderId = placedOrderId
                ? String(placedOrderId).slice(-8).toUpperCase()
                : "";

            showToast(
                shortOrderId
                    ? `Order placed successfully! Order #${shortOrderId}`
                    : "Order placed successfully!"
            );

        } catch (error) {
            console.error("Order submission error:", error);
            showToast(error.message || "Unable to place your order.");

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }

    });

}


// ======================================================
// 21. INITIALIZE BUYER PANEL
// ======================================================

// Display existing cart count
updateCartCount();

// Load real books from MongoDB
loadBooks();

