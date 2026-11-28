
// Student registration
let registerForm = document.getElementById("registerForm");

if (registerForm != null) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        let user = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {

            let response = await fetch(API + "/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(user)
            });

            let data = await response.json();

            if (response.ok) {

                showMessage("authMessage", "Registration successful! Please login.");

                registerForm.reset();

            }
            else {

                showMessage("authMessage", data.message, true);

            }

        }
        catch (error) {

            showMessage("authMessage", "Unable to register.", true);

            console.log(error);
        }

    });
}


// User login
let loginForm = document.getElementById("loginForm");

if (loginForm != null) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        let user = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {

            let response = await fetch(API + "/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(user)
            });

            let data = await response.json();

            if (response.ok) {

                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));

                showMessage("authMessage", "Login successful!");

                if (data.user.role === "admin") {
                    window.location.href = "admin.html";
                }
                else {
                    window.location.href = "dashboard.html";
                }

            }
            else {

                showMessage("authMessage", data.message, true);

            }

        }
        catch (error) {

            showMessage("authMessage", "Unable to login.", true);

            console.log(error);
        }

    });
}
