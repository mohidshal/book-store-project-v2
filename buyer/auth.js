
// ========================================
// BUYER AUTHENTICATION
// ========================================

// Buyer API address
const API_URL = "http://localhost:5001/api/buyers";

// Message element
const messageBox = document.getElementById("auth-message");


// Display success or error messages
function showMessage(message, type) {

    messageBox.textContent = message;

    messageBox.className = "auth-message " + type;

}


// Save login information
function saveBuyerSession(data) {

    // Save JWT token for authenticated requests
    sessionStorage.setItem("buyerToken", data.token);

    // Save buyer's basic profile
    sessionStorage.setItem(
        "buyerInfo",
        JSON.stringify(data.buyer)
    );

}


// ========================================
// BUYER REGISTRATION
// ========================================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = registerForm.elements.name.value.trim();

        const email = registerForm.elements.email.value.trim();

        const phone = registerForm.elements.phone.value.trim();

        const password = registerForm.elements.password.value;

        const confirmPassword =
            registerForm.elements.confirmPassword.value;

        const button = registerForm.querySelector("button");

        // Check matching passwords
        if (password !== confirmPassword) {

            showMessage("Passwords do not match!", "error");

            return;

        }

        button.disabled = true;

        button.textContent = "Creating Account...";

        try {

            const response = await fetch(
                `${API_URL}/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        name,
                        email,
                        phone,
                        password

                    })

                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message || "Registration failed"
                );

            }


            // Store buyer session
            saveBuyerSession(data);


            showMessage(
                "Account created successfully!",
                "success"
            );


            // Redirect to homepage
            setTimeout(() => {

                window.location.href = "index.html";

            }, 1000);


        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            button.disabled = false;

            button.textContent = "Create Account";

        }

    });

}


// ========================================
// BUYER LOGIN
// ========================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = loginForm.elements.email.value.trim();

        const password = loginForm.elements.password.value;

        const button = loginForm.querySelector("button");

        button.disabled = true;

        button.textContent = "Logging in...";


        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        email,
                        password

                    })

                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message || "Login failed"
                );

            }


            // Store buyer session
            saveBuyerSession(data);


            showMessage(
                "Login successful!",
                "success"
            );


            // Go to homepage
            setTimeout(() => {

                window.location.href = "index.html";

            }, 1000);


        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            button.disabled = false;

            button.textContent = "Login";

        }

    });

}