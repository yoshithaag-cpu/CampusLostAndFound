
const API = "/api";

// Get login token
function getToken() {
    return localStorage.getItem("token");
}

// Get logged-in user
function getUser() {
    let user = localStorage.getItem("user");

    if (user == null) {
        return null;
    }

    return JSON.parse(user);
}

// Add authorization header
function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
    };
}

// Display messages
function showMessage(id, message, error = false) {

    let element = document.getElementById(id);

    if (element == null) {
        return;
    }

    element.textContent = message;

    if (error) {
        element.style.color = "red";
    }
    else {
        element.style.color = "green";
    }
}


// Update navigation based on login role
function updateNavigation() {

    let user = getUser();

    let accountLink = document.getElementById("accountLink");
    let dashboardLink = document.getElementById("dashboardLink");
    let adminLink = document.getElementById("adminLink");

    if (user != null) {

        if (accountLink != null) {
            accountLink.textContent = "Logout";
            accountLink.href = "#";

            accountLink.addEventListener("click", logout);
        }

        if (dashboardLink != null) {
            dashboardLink.style.display = "inline";
        }

        if (adminLink != null) {

            if (user.role === "admin") {
                adminLink.style.display = "inline";
            }
            else {
                adminLink.style.display = "none";
            }
        }

    }
    else {

        if (accountLink != null) {
            accountLink.textContent = "Login";
            accountLink.href = "login.html";
        }

        if (dashboardLink != null) {
            dashboardLink.style.display = "none";
        }

        if (adminLink != null) {
            adminLink.style.display = "none";
        }
    }
}


// Logout
async function logout(event) {

    if (event != null) {
        event.preventDefault();
    }

    try {

        await fetch(API + "/logout", {
            method: "POST",
            headers: authHeaders()
        });

    }
    catch (error) {
        console.log("Logout error:", error);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "index.html";
}


// Logout button on dashboards
let logoutButton = document.getElementById("logoutButton");

if (logoutButton != null) {
    logoutButton.addEventListener("click", logout);
}


// Update navigation when page loads
updateNavigation();
