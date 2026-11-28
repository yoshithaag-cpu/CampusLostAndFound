
// Load admin dashboard
async function loadAdmin() {

    let user = getUser();

    if (getToken() == null || user == null || user.role !== "admin") {
        window.location.href = "login.html";
        return;
    }

    try {

        // Load statistics
        let response = await fetch(API + "/admin/summary", {
            headers: authHeaders()
        });

        let data = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load statistics");
        }

        let stats = document.getElementById("adminStats");

        stats.innerHTML = `
            <div class="stat-card">
                <h3>${data.totalItems}</h3>
                <p>Total Reports</p>
            </div>

            <div class="stat-card">
                <h3>${data.lostItems}</h3>
                <p>Lost Items</p>
            </div>

            <div class="stat-card">
                <h3>${data.foundItems}</h3>
                <p>Found Items</p>
            </div>

            <div class="stat-card">
                <h3>${data.pendingClaims}</h3>
                <p>Pending Claims</p>
            </div>
        `;


        // Load pending claims
        let claimResponse = await fetch(API + "/admin/claims", {
            headers: authHeaders()
        });

        let claimData = await claimResponse.json();

        let claims = document.getElementById("adminClaims");

        claims.innerHTML = "";

        if (claimData.length === 0) {
            claims.textContent = "No claims found.";
        }

        for (let i = 0; i < claimData.length; i++) {

            let claim = claimData[i];

            let div = document.createElement("div");
            div.className = "panel";

            let text = document.createElement("p");

            text.textContent =
                claim.itemTitle + " - " +
                claim.message + " - " +
                claim.status;

            div.appendChild(text);

            if (claim.status === "pending") {

                let approveButton = document.createElement("button");

                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", function() {
                    updateClaim(claim._id, "approved");
                });

                let rejectButton = document.createElement("button");

                rejectButton.textContent = "Reject";

                rejectButton.addEventListener("click", function() {
                    updateClaim(claim._id, "rejected");
                });

                div.appendChild(approveButton);
                div.appendChild(rejectButton);
            }

            claims.appendChild(div);
        }


        // Load item reports
        let itemResponse = await fetch(API + "/items");

        let itemData = await itemResponse.json();

        let items = document.getElementById("adminItems");

        items.innerHTML = "";

        for (let i = 0; i < itemData.items.length; i++) {

            let item = itemData.items[i];

            let div = document.createElement("div");
            div.className = "panel";

            let text = document.createElement("p");

            text.textContent =
                item.title + " - " +
                item.type + " - " +
                item.status;

            let select = document.createElement("select");

            select.innerHTML = `
                <option value="open">Open</option>
                <option value="claimed">Claimed</option>
                <option value="removed">Removed</option>
            `;

            select.value = item.status;

            let button = document.createElement("button");

            button.textContent = "Update Status";

            button.addEventListener("click", function() {
                updateItem(item._id, select.value);
            });

            div.appendChild(text);
            div.appendChild(select);
            div.appendChild(button);

            items.appendChild(div);
        }

    }
    catch (error) {

        console.log(error);

        document.getElementById("adminStats").textContent =
            "Unable to load admin dashboard.";
    }
}


// Approve or reject a claim
async function updateClaim(id, status) {

    try {

        let response = await fetch(API + "/admin/claims/" + id, {
            method: "PATCH",
            headers: authHeaders(),
            body: JSON.stringify({
                status: status
            })
        });

        let data = await response.json();

        alert(data.message);

        loadAdmin();

    }
    catch (error) {
        alert("Unable to update claim.");
    }
}


// Update item status
async function updateItem(id, status) {

    try {

        let response = await fetch(API + "/admin/items/" + id, {
            method: "PATCH",
            headers: authHeaders(),
            body: JSON.stringify({
                status: status
            })
        });

        let data = await response.json();

        alert(data.message);

        loadAdmin();

    }
    catch (error) {
        alert("Unable to update item.");
    }
}


loadAdmin();
