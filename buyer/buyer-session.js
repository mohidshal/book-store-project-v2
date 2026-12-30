
const BUYER_API = "http://localhost:5001/api";

const accountActions = document.getElementById(
    "account-actions"
);


// ===================================
// DISPLAY GUEST OPTIONS
// ===================================

function showGuestOptions() {

    accountActions.innerHTML = `
        <a href="login.html">Login</a>

        <a href="register.html" class="register-link">
            Register
        </a>
    `;

}


// ===================================
// DISPLAY LOGGED-IN BUYER
// ===================================

function showBuyerProfile(buyer) {

    accountActions.innerHTML = "";

    // Update sidebar buyer information
const sidebarName = document.querySelector(
    ".sidebar-bottom .user-info strong"
);

const sidebarAvatar = document.querySelector(
    ".sidebar-bottom .user-avatar"
);

if (sidebarName) {
    sidebarName.textContent = buyer.name;
}

if (sidebarAvatar) {
    sidebarAvatar.textContent =
        buyer.name.trim().charAt(0).toUpperCase();
}

    // Welcome message
    const welcome = document.createElement("span");

    welcome.className = "buyer-welcome";

    welcome.textContent = `Hi, ${buyer.name}`;


    // Logout button
    const logoutButton = document.createElement("button");

    logoutButton.className = "logout-btn";

    logoutButton.textContent = "Logout";


    logoutButton.addEventListener("click", () => {

        // Remove buyer session
        sessionStorage.removeItem("buyerToken");

        sessionStorage.removeItem("buyerInfo");

        // Return to login page
        window.location.href = "login.html";

    });


    accountActions.appendChild(welcome);

    accountActions.appendChild(logoutButton);

}


// ===================================
// VERIFY BUYER SESSION
// ===================================

async function checkBuyerSession() {

    const token = sessionStorage.getItem("buyerToken");

    if (!token) {

        showGuestOptions();

        return;

    }


    try {

        const response = await fetch(
            `${BUYER_API}/buyers/me`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error("Session expired");

        }


        showBuyerProfile(data.buyer);

    } catch (error) {

        // Clear invalid session
        sessionStorage.removeItem("buyerToken");

        sessionStorage.removeItem("buyerInfo");

        showGuestOptions();

        console.error("Authentication error:", error);

    }

}


// Start session verification
if (accountActions) {
    checkBuyerSession();
}
