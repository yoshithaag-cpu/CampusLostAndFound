
// Load user dashboard
async function loadDashboard() {

    if (getToken() == null) {
        window.location.href = "login.html";
        return;
    }

    try {

        let response = await fetch(API + "/dashboard", {
            headers: authHeaders()
        });

        let data = await response.json();

        if (response.status === 401 || response.status === 403) {
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load dashboard");
        }

        // Display personal listings
        let listings = document.getElementById("dashboardListings");

        listings.innerHTML = "";

        if (data.listings.length === 0) {
            listings.textContent = "You have not reported any items.";
        }

        for (let i = 0; i < data.listings.length; i++) {

            let item = data.listings[i];

            let row = document.createElement("p");

            row.textContent =
                item.title + " - " +
                item.type + " - " +
                item.status;

            listings.appendChild(row);
        }


        // Display personal claims
        let claims = document.getElementById("dashboardClaims");

        claims.innerHTML = "";

        if (data.claims.length === 0) {
            claims.textContent = "You have not submitted any claims.";
        }

        for (let i = 0; i < data.claims.length; i++) {

            let claim = data.claims[i];

            let row = document.createElement("p");

            row.textContent =
                claim.itemTitle + " - " +
                claim.status;

            claims.appendChild(row);
        }

    }
    catch (error) {

        console.log(error);

        document.getElementById("dashboardListings").textContent =
            "Unable to load dashboard.";
    }
}


loadDashboard();
