// Load recent items and homepage statistics
async function loadHome() {

    try {

        let response = await fetch(API + "/items");
        let data = await response.json();

        if (!response.ok) {
            throw new Error("Could not load items");
        }

        let items = data.items || [];

        // Homepage statistics
        let totalItems = document.getElementById("totalItems");
        let lostItems = document.getElementById("lostItems");
        let foundItems = document.getElementById("foundItems");

        let lostCount = 0;
        let foundCount = 0;

        for (let i = 0; i < items.length; i++) {

            if (items[i].type === "lost") {
                lostCount++;
            }

            if (items[i].type === "found") {
                foundCount++;
            }
        }

        if (totalItems != null) {
            totalItems.textContent = items.length;
        }

        if (lostItems != null) {
            lostItems.textContent = lostCount;
        }

        if (foundItems != null) {
            foundItems.textContent = foundCount;
        }

        // Display recent items
        let container = document.getElementById("recentItems");

        if (container == null) {
            return;
        }

        container.innerHTML = "";

        if (items.length === 0) {
            container.textContent = "No reports have been added yet.";
            return;
        }

        // Display up to 6 recent reports
        for (let i = 0; i < items.length && i < 6; i++) {

            let item = items[i];

            let card = document.createElement("div");
            card.className = "item-card";

            let typeText = document.createElement("p");
            typeText.textContent = item.type.toUpperCase();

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

            card.appendChild(typeText);
            card.appendChild(heading);
            card.appendChild(description);
            card.appendChild(categoryText);
            card.appendChild(locationText);
            card.appendChild(dateText);

            container.appendChild(card);
        }

    }
    catch (error) {

        let message = document.getElementById("homeMessage");

        if (message != null) {
            message.textContent = "Could not load reports. Please try again.";
        }

        console.log("Error loading homepage:", error);
    }
}


// Homepage search
let homeSearch = document.getElementById("homeSearch");

if (homeSearch != null) {

    homeSearch.addEventListener("submit", function(event) {

        event.preventDefault();

        let q = document.getElementById("searchText").value;
        let category = document.getElementById("searchCategory").value;
        let type = document.getElementById("searchType").value;

        let params = new URLSearchParams();

        if (q !== "") {
            params.set("q", q);
        }

        if (category !== "") {
            params.set("category", category);
        }

        if (type !== "") {
            params.set("type", type);
        }

        let target = "lost-items.html";

        if (type === "found") {
            target = "found-items.html";
        }

        window.location.href = target + "?" + params.toString();

    });
}


// Load homepage data
loadHome();