
// ===================================
// 1. SELECT HTML ELEMENTS
// ===================================

const providerGrid = document.getElementById("providerGrid");
const categoryFilter = document.getElementById("categoryFilter");
const areaFilter = document.getElementById("areaFilter");
const providerSearch = document.getElementById("providerSearch");

const bookingDialog = document.getElementById("bookingDialog");
const bookingForm = document.getElementById("bookingForm");

let providers = [];
let selectedProvider = null;


// ===================================
// 2. HELPER FUNCTIONS
// ===================================

function getName(p) {
    return p.provider_name || p.name || "Provider";
}

function getService(p) {
    return p.service_name || p.service || "Service";
}

function getCategory(p) {
    return p.category || "Home Services";
}

function getAreas(p) {
    let areas = p.areas_served || p.areas || p.area || [];

    if (typeof areas === "string") {
        return areas.split(/[;,]/).map(a => a.trim()).filter(Boolean);
    }

    return Array.isArray(areas) ? areas : [];
}

function getRating(p) {
    return p.rating_avg ?? p.rating ?? "N/A";
}

function getExperience(p) {
    return p.years_experience ?? p.experience ?? "N/A";
}

function getVerified(p) {
    return p.verified === true ||
           p.verified === 1 ||
           String(p.verified).toLowerCase() === "true";
}

function getPrice(p) {
    return p.min_price_pkr ?? p.price_min ?? p.price ?? 0;
}

function getMaxPrice(p) {
    return p.max_price_pkr ?? p.price_max ?? p.price ?? 0;
}

function money(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "Not listed";

    return "PKR " + number.toLocaleString("en-PK");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}


// ===================================
// 3. LOAD PROVIDERS FROM JSON
// ===================================

async function loadProviders() {
    try {
        const response = await fetch("./providers.json");

        if (!response.ok) {
            throw new Error("providers.json not found");
        }

        const data = await response.json();

        providers = Array.isArray(data)
            ? data
            : data.providers || [];

        loadAreas();
        showProviders(providers);

    } catch (error) {
        providerGrid.innerHTML = `
            <p>No provider data loaded. Check your providers.json file.</p>
        `;

        console.error(error);
    }
}


// ===================================
// 4. LOAD AREA FILTER
// ===================================

function loadAreas() {
    const areas = [
        ...new Set(providers.flatMap(p => getAreas(p)))
    ].sort();

    areas.forEach(area => {
        const option = document.createElement("option");

        option.value = area;
        option.textContent = area;

        areaFilter.appendChild(option);
    });
}


// ===================================
// 5. DISPLAY PROVIDER CARDS
// ===================================

function showProviders(list) {
    providerGrid.innerHTML = "";

    document.getElementById("resultsLabel").textContent =
        "Showing " + list.length + " providers";

    if (list.length === 0) {
        providerGrid.innerHTML = `
            <p>No providers found. Try another search.</p>
        `;
        return;
    }

    list.forEach(provider => {
        const card = document.createElement("div");

        card.className = "provider";

        const verified = getVerified(provider);

        card.innerHTML = `
            <h3>${escapeHTML(getName(provider))}</h3>

            <p>${escapeHTML(getService(provider))}</p>

            <span class="verified">
                ${verified ? "✓ Verified" : "Not Verified"}
            </span>

            <p>Rating: ★ ${escapeHTML(getRating(provider))}</p>

            <p>Experience: ${escapeHTML(getExperience(provider))} years</p>

            <p>Areas: ${escapeHTML(getAreas(provider).join(", ") || "Not listed")}</p>

            <p>
                Price: ${money(getPrice(provider))}
                - ${money(getMaxPrice(provider))}
            </p>

            <button type="button">View Profile</button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            openProfile(provider);
        });

        providerGrid.appendChild(card);
    });
}


// ===================================
// 6. SEARCH AND FILTER
// ===================================

function filterProviders() {
    const search = providerSearch.value.trim().toLowerCase();

    const category = categoryFilter.value;

    const area = areaFilter.value;

    const filtered = providers.filter(p => {
        const matchesCategory =
            category === "All" || getCategory(p) === category;

        const matchesArea =
            area === "All" || getAreas(p).includes(area);

        const matchesSearch = (
            getName(p).toLowerCase().includes(search) ||
            getService(p).toLowerCase().includes(search)
        );

        return matchesCategory && matchesArea && matchesSearch;
    });

    showProviders(filtered);
}

providerSearch.addEventListener("input", filterProviders);
categoryFilter.addEventListener("change", filterProviders);
areaFilter.addEventListener("change", filterProviders);


// ===================================
// 7. RESET FILTERS
// ===================================

document.getElementById("resetFilters").addEventListener("click", () => {
    providerSearch.value = "";
    categoryFilter.value = "All";
    areaFilter.value = "All";

    showProviders(providers);
});


// ===================================
// 8. CATEGORY BUTTONS
// ===================================

document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
        categoryFilter.value = card.dataset.category;

        providerSearch.value = "";
        areaFilter.value = "All";

        filterProviders();

        document.getElementById("providers").scrollIntoView({
            behavior: "smooth"
        });
    });
});


// ===================================
// 9. POPULAR SERVICE CARDS
// ===================================

document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("click", () => {
        categoryFilter.value = "Home Services";

        providerSearch.value = card.dataset.service;

        areaFilter.value = "All";

        filterProviders();

        document.getElementById("providers").scrollIntoView({
            behavior: "smooth"
        });
    });
});


// ===================================
// 10. HERO SEARCH
// ===================================

document.getElementById("heroForm").addEventListener("submit", event => {
    event.preventDefault();

    providerSearch.value =
        document.getElementById("heroInput").value;

    categoryFilter.value = "All";
    areaFilter.value = "All";

    filterProviders();

    document.getElementById("providers").scrollIntoView({
        behavior: "smooth"
    });
});


// ===================================
// 11. OPEN PROVIDER PROFILE
// ===================================

function openProfile(provider) {
    selectedProvider = provider;

    const areas = getAreas(provider);

    document.getElementById("selectedProvider").textContent =
        getName(provider) + " | " + getService(provider);

    const profile = document.createElement("div");

    profile.innerHTML = `
        <h2>${escapeHTML(getName(provider))}</h2>

        <p>Service: ${escapeHTML(getService(provider))}</p>

        <p>Rating: ★ ${escapeHTML(getRating(provider))}</p>

        <p>Experience: ${escapeHTML(getExperience(provider))} years</p>

        <p>Price: ${money(getPrice(provider))} - ${money(getMaxPrice(provider))}</p>

        <p>Areas: ${escapeHTML(areas.join(", "))}</p>

        <p>Status: ${getVerified(provider) ? "Verified" : "Not Verified"}</p>
    `;

    // Show profile details inside the booking dialog
    bookingForm.hidden = true;

    const oldProfile = document.getElementById("profileDetails");

    if (oldProfile) oldProfile.remove();

    profile.id = "profileDetails";

    document.querySelector("#bookingDialog h2").after(profile);

    bookingDialog.showModal();

    const bookButton = document.createElement("button");

    bookButton.id = "bookProfileButton";
    bookButton.type = "button";
    bookButton.textContent = "Book Now";

    profile.appendChild(bookButton);

    bookButton.addEventListener("click", showBookingForm);
}


// ===================================
// 12. SHOW BOOKING FORM
// ===================================

function showBookingForm() {
    const oldProfile = document.getElementById("profileDetails");

    if (oldProfile) oldProfile.remove();

    const areaSelect = document.getElementById("customerArea");

    areaSelect.innerHTML = '<option value="">Choose area</option>';

    getAreas(selectedProvider).forEach(area => {
        const option = document.createElement("option");

        option.value = area;
        option.textContent = area;

        areaSelect.appendChild(option);
    });

    document.querySelector("#bookingDialog h2").textContent =
        "Book Your Service";

    document.getElementById("selectedProvider").textContent =
        "Provider: " + getName(selectedProvider);

    bookingForm.hidden = false;

    document.getElementById("bookingDate").min =
        new Date().toISOString().split("T")[0];
}


// ===================================
// 13. GET SAVED BOOKINGS
// ===================================

function getBookings() {
    try {
        return JSON.parse(
            localStorage.getItem("sahulatBookings") || "[]"
        );
    } catch {
        return [];
    }
}


// ===================================
// 14. BOOKING FORM VALIDATION
// ===================================

bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();

    const phone = document.getElementById("customerPhone").value.trim();

    const area = document.getElementById("customerArea").value;

    const date = document.getElementById("bookingDate").value;

    const time = document.getElementById("bookingTime").value;

    const notes = document.getElementById("bookingNotes").value.trim();

    const message = document.getElementById("formMessage");

    if (!name || !phone || !area || !date || !time || !notes) {
        message.textContent = "Please complete every field.";
        return;
    }

    if (!/^(03\d{9}|\+923\d{9})$/.test(phone.replace(/[\s-]/g, ""))) {
        message.textContent = "Enter a valid Pakistani mobile number.";
        return;
    }

    if (date < new Date().toISOString().split("T")[0]) {
        message.textContent = "Please select today or a future date.";
        return;
    }

    const booking = {
        id: "SH" + Date.now(),
        provider: getName(selectedProvider),
        service: getService(selectedProvider),
        customer: name,
        phone: phone,
        area: area,
        date: date,
        time: time,
        notes: notes,
        status: "Pending"
    };

    const bookings = getBookings();

    bookings.unshift(booking);

    localStorage.setItem(
        "sahulatBookings",
        JSON.stringify(bookings)
    );

    bookingForm.reset();

    bookingDialog.close();

    showBookings();

    alert("Your booking request has been saved!");
});


// ===================================
// 15. SHOW MY BOOKINGS
// ===================================

function showBookings() {
    const bookings = getBookings();

    const bookingList = document.getElementById("bookingList");

    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML = `
            <p class="empty">You haven't made any bookings yet.</p>
        `;

        return;
    }

    bookings.forEach(booking => {
        const card = document.createElement("div");

        card.className = "booking-card";

        const status = String(booking.status || "Pending").toLowerCase();

        const allowed = ["pending", "confirmed", "completed", "cancelled"];

        const statusClass = allowed.includes(status) ? status : "pending";

        card.innerHTML = `
            <div>
                <h3>${escapeHTML(booking.service)}</h3>

                <p>Provider: ${escapeHTML(booking.provider)}</p>

                <p>Area: ${escapeHTML(booking.area)}</p>

                <p>Date: ${escapeHTML(booking.date)}</p>

                <p>Time: ${escapeHTML(booking.time)}</p>

                <p>Booking ID: ${escapeHTML(booking.id)}</p>
            </div>

            <span class="status status-${statusClass}">
                ${escapeHTML(booking.status || "Pending")}
            </span>
        `;

        bookingList.appendChild(card);
    });
}


// ===================================
// 16. CLOSE BOOKING DIALOG
// ===================================

document.getElementById("closeDialog").addEventListener("click", () => {
    bookingDialog.close();

    bookingForm.hidden = false;

    const profile = document.getElementById("profileDetails");

    if (profile) profile.remove();
});


// ===================================
// 17. START WEBSITE
// ===================================

showBookings();

loadProviders();
