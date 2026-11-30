
document.addEventListener("DOMContentLoaded", async () => {

    const protectedPages = [
        "dashboard.html",
        "post-item.html",
        "my-items.html",
        "profile.html"
    ];

    const page = location.pathname.split("/").filter(Boolean).pop() || "index";

    const current = page.endsWith(".html") ? page : `${page}.html`;
    if (protectedPages.includes(current) && !requireLogin()) {
        return;
    }

    // =====================================
    // DASHBOARD - LOAD, SEARCH AND FILTER
    // =====================================

    if (current === "dashboard.html") {

        const container = document.querySelector("#dashboard-items");
        const message = document.querySelector("#dashboard-message");
        const searchInput = document.querySelector("#item-search");
        const filterSelect = document.querySelector("#item-filter");
        const searchButton = document.querySelector("#search-button");

        async function loadDashboard() {

            const search = searchInput.value.trim();
            const type = filterSelect.value;

            const params = new URLSearchParams();

            if (search) params.set("search", search);
            if (type) params.set("type", type);

            try {
                message.textContent = "Loading items...";
                message.className = "message show";

                container.replaceChildren();

                const data = await apiRequest(
                    "/items?" + params.toString()
                );

                if (!data.items || data.items.length === 0) {
                    message.textContent = "No items found. Try another search!";
                    message.className = "empty";
                    return;
                }

                message.textContent =
                    `Showing ${data.items.length} item(s).`;

                message.className = "message show success";

                data.items.forEach(item => {

                    const card = document.createElement("div");
                    card.className = "item-card";

                    const tag = document.createElement("span");
                    tag.className = "tag";

                    if (item.type === "FOUND") {
                        tag.classList.add("found");
                    } else if (item.type === "LEND") {
                        tag.classList.add("lend");
                    }

                    tag.textContent = item.type;

                    const title = document.createElement("h3");
                    title.textContent = item.title;

                    const category = document.createElement("p");
                    category.textContent =
                        "Category: " + item.category;

                    const description = document.createElement("p");
                    description.textContent =
                        item.description || "No description provided.";

                    const location = document.createElement("p");
                    location.textContent =
                        "Location: " + item.location;

                    const date = document.createElement("p");
                    date.textContent =
                        "Date: " + (item.item_date || "Not specified");

                    const postedBy = document.createElement("p");
                    postedBy.textContent =
                        "Posted by: " + (item.posted_by || "Student");

                    card.append(
                        tag,
                        title,
                        category,
                        description,
                        location,
                        date,
                        postedBy
                    );

                    container.appendChild(card);
                });

            } catch (error) {

                showMessage(message, error.message, "error");

                if (
                    error.message.toLowerCase().includes("token") ||
                    error.message.toLowerCase().includes("authorization")
                ) {
                    logout();
                }
            }
        }

        searchButton.addEventListener("click", loadDashboard);

        filterSelect.addEventListener("change", loadDashboard);

        searchInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                loadDashboard();
            }
        });

        await loadDashboard();
    }

    // =====================================
    // POST ITEM - CREATE NEW ITEM
    // =====================================

    const postForm = document.querySelector("#post-item-form");

    if (postForm) {

        postForm.addEventListener("submit", async (e) => {

            e.preventDefault();

            const message = document.querySelector("#form-message");

            const submitButton = postForm.querySelector(
                'button[type="submit"]'
            );

            const item = {
                type: document.querySelector("#type").value,
                title: document.querySelector("#title").value.trim(),
                category: document.querySelector("#category").value.trim(),
                description: document.querySelector("#description").value.trim(),
                location: document.querySelector("#location").value.trim(),
                item_date: document.querySelector("#item_date").value
            };

            try {

                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";

                const data = await apiRequest("/items", {
                    method: "POST",
                    body: JSON.stringify(item)
                });

                showMessage(
                    message,
                    data.message || "Item posted successfully!",
                    "success"
                );

                postForm.reset();

            } catch (error) {

                showMessage(message, error.message, "error");

                if (
                    error.message.toLowerCase().includes("token") ||
                    error.message.toLowerCase().includes("authorization")
                ) {
                    logout();
                }

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Submit report";
            }
        });
    }

    // =====================================
    // MY ITEMS - DISPLAY USER ITEMS
    // =====================================

    if (current === "my-items.html") {

        const container = document.querySelector("#my-items-container");
        const message = document.querySelector("#items-message");

        async function loadMyItems() {

            try {

                message.textContent = "Loading your items...";
                message.className = "message show";

                const data = await apiRequest("/items/my-items");

                container.replaceChildren();

                if (!data.items || data.items.length === 0) {

                    message.textContent =
                        "You haven't posted any items yet.";

                    message.className = "message show";
                    return;
                }

                message.textContent =
                    `You have posted ${data.items.length} item(s).`;

                message.className = "message show success";

                data.items.forEach(item => {

                    const card = document.createElement("div");
                    card.className = "form-card";
                    card.style.marginBottom = "20px";

                    const title = document.createElement("h2");
                    title.textContent = item.title;

                    const details = document.createElement("p");
                    details.textContent =
                        `${item.type} | ${item.category} | ${item.location}`;

                    const description = document.createElement("p");
                    description.textContent =
                        item.description || "";

                    const date = document.createElement("p");
                    date.textContent =
                        `Date: ${item.item_date || "Not specified"}`;

                    const status = document.createElement("p");
                    status.textContent =
                        `Status: ${item.status}`;

                    const deleteButton = document.createElement("button");
                    deleteButton.className = "btn outline";
                    deleteButton.textContent = "Delete";

                    deleteButton.addEventListener("click", async () => {

                        if (!confirm("Are you sure you want to delete this item?")) {
                            return;
                        }

                        try {

                            deleteButton.disabled = true;

                            await apiRequest(`/items/${item.id}`, {
                                method: "DELETE"
                            });

                            card.remove();

                            const remaining =
                                container.querySelectorAll(".form-card").length;

                            message.textContent = remaining === 0
                                ? "You haven't posted any items yet."
                                : "Item deleted successfully.";

                            message.className = "message show success";

                        } catch (error) {

                            alert(error.message);
                            deleteButton.disabled = false;
                        }
                    });

                    card.append(
                        title,
                        details,
                        description,
                        date,
                        status,
                        deleteButton
                    );

                    container.appendChild(card);
                });

            } catch (error) {

                showMessage(message, error.message, "error");

                if (
                    error.message.toLowerCase().includes("token") ||
                    error.message.toLowerCase().includes("authorization")
                ) {
                    logout();
                }
            }
        }

        await loadMyItems();
    }

    // =====================================
    // PROFILE
    // =====================================

    if (current === "profile.html") {

        try {

            const data = await apiRequest("/auth/profile");
            const user = data.user || data;

            document.querySelector("#profile-name").textContent =
                user.name || "—";

            document.querySelector("#profile-roll").textContent =
                user.roll_no || "—";

            document.querySelector("#profile-email").textContent =
                user.email || "—";

            document.querySelector("#profile-role").textContent =
                user.role || "student";

        } catch (error) {

            showMessage(
                document.querySelector("#profile-message"),
                error.message
            );
        }
    }

});
