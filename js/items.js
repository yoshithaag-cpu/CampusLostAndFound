// Load lost or found items
async function loadItems() {

    let itemsList = document.getElementById("itemsList");

    if (itemsList == null) {
        return;
    }

    let page = window.location.pathname;
    let type = "";

    if (page.includes("lost-items")) {
        type = "lost";
    }

    if (page.includes("found-items")) {
        type = "found";
    }

    let params = new URLSearchParams(window.location.search);

    if (type !== "") {
        params.set("type", type);
    }

    // Get search and filter values
    let search = document.getElementById("searchText");
    let category = document.getElementById("searchCategory");
    let location = document.getElementById("searchLocation");
    let sort = document.getElementById("searchSort");

    if (search != null && search.value !== "") {
        params.set("q", search.value);
    }

    if (category != null && category.value !== "") {
        params.set("category", category.value);
    }

    if (location != null && location.value !== "") {
        params.set("location", location.value);
    }

    if (sort != null) {
        params.set("sort", sort.value);
    }

    try {

        let response = await fetch(API + "/items?" + params.toString());
        let data = await response.json();

        if (!response.ok) {
            throw new Error("Could not retrieve items");
        }

        itemsList.innerHTML = "";

        if (!data.items || data.items.length === 0) {
            itemsList.textContent = "No matching reports found.";
            return;
        }

        // Display each item
        for (let i = 0; i < data.items.length; i++) {

            let item = data.items[i];

            let card = document.createElement("div");
            card.className = "item-card";

            let heading = document.createElement("h3");
            heading.textContent = item.title;

            let description = document.createElement("p");
            description.textContent = item.description;

            let categoryText = document.createElement("p");
            categoryText.textContent = "Category: " + item.category;

            let locationText = document.createElement("p");
            locationText.textContent = "Location: " + item.location;

            let dateText = document.createElement("p");
            dateText.textContent = "Date: " + item.itemDate;

            let typeText = document.createElement("p");
            typeText.textContent = item.type.toUpperCase();

            card.appendChild(typeText);
            card.appendChild(heading);
            card.appendChild(description);
            card.appendChild(categoryText);
            card.appendChild(locationText);
            card.appendChild(dateText);

            // Only found items can receive claims
            if (item.type === "found") {

                let claimButton = document.createElement("button");
                claimButton.textContent = "Submit Claim";

                claimButton.addEventListener("click", function() {
                    claimItem(item._id);
                });

                card.appendChild(claimButton);
            }

            itemsList.appendChild(card);
        }

    }
    catch (error) {

        let message = document.getElementById("itemsMessage");

        if (message != null) {
            message.textContent = "Unable to load items.";
        }

        console.log("Error loading items:", error);
    }
}


// Search and filter form
let itemSearch = document.getElementById("itemSearch");

if (itemSearch != null) {

    itemSearch.addEventListener("submit", function(event) {

        event.preventDefault();

        loadItems();

    });
}


// Report a new item
let reportForm = document.getElementById("reportForm");

if (reportForm != null) {

    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // Check whether the user is logged in
        if (getToken() == null) {

            alert("Please log in before reporting an item.");

            window.location.href = "login.html";

            return;
        }

        let item = {
            title: document.getElementById("title").value,
            type: document.getElementById("type").value,
            category: document.getElementById("category").value,
            description: document.getElementById("description").value,
            location: document.getElementById("location").value,
            itemDate: document.getElementById("itemDate").value,
            imageUrl: document.getElementById("imageUrl").value
        };

        try {

            let response = await fetch(API + "/items", {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify(item)
            });

            let data = await response.json();

            if (response.ok) {

                showMessage("reportMessage", data.message);

                reportForm.reset();

            }
            else {

                showMessage("reportMessage", data.message, true);

            }

        }
        catch (error) {

            showMessage("reportMessage", "Unable to submit report.", true);

            console.log("Error submitting report:", error);
        }

    });
}


// Submit a claim for a found item
async function claimItem(itemId) {

    if (getToken() == null) {

        alert("Please log in before submitting a claim.");

        window.location.href = "login.html";

        return;
    }

    let message = prompt("Explain why this item belongs to you:");

    if (message == null || message.trim() === "") {
        return;
    }

    try {

        let response = await fetch(API + "/items/" + itemId + "/claims", {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({
                message: message
            })
        });

        let data = await response.json();

        alert(data.message);

    }
    catch (error) {

        alert("Unable to submit claim.");

        console.log("Error submitting claim:", error);
    }
}


// Load items when the page opens
loadItems();