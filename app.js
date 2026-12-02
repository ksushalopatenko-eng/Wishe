// Sample wishlists and gifts
const sampleData = {
    lists: [
        {
            id: "holiday",
            name: "Christmas wishes",
            occasion: "Christmas",
            description: "My Christmas gift ideas.",
            gifts: [
                {
                    id: "g1",
                    name: "Rituals Gift Card",
                    description: "A gift card for my favourite body care products.",
                    price: 50,
                    category: "Style",
                    reserved: false,
                },
                {
                    id: "g2",
                    name: "The North Face Hoodie",
                    description: "A comfortable hoodie for everyday wear.",
                    price: 85,
                    category: "Style",
                    reserved: false,
                },
            ],
        },
        {
            id: "birthday",
            name: "Birthday wishes",
            occasion: "Birthday",
            description: "Things I would love for my birthday.",
            gifts: [
                {
                    id: "g3",
                    name: "Concert Tickets",
                    description: "Tickets to see my favourite artist live.",
                    price: 75,
                    category: "Experience",
                    reserved: false,
                },
                {
                    id: "g4",
                    name: "Dior Lipstick",
                    description: "Rouge Dior lipstick in a classic shade.",
                    price: 48,
                    category: "Style",
                    reserved: false,
                },
            ],
        },
    ],
    limit: 150,
    name: "Guest",
};
const STORAGE_KEY = "wishmake-v2";

// Load previously saved information
let state;

try {
    state = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!state) {
        state = sampleData;
    }
} catch (error) {
    state = sampleData;
}

// Save information in the browser
function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        showNotice("Browser storage is unavailable.");
    }
}

// 2. Common functions

// Select an HTML element
function select(selector) {
    return document.querySelector(selector);
}

// Display prices in euros
function formatMoney(amount) {
    return "€" + Number(amount).toFixed(2);
}

// Generate a unique ID
function makeId() {
    return String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7);
}

// Display user input safely
function escapeHtml(text) {
    const element = document.createElement("span");
    element.textContent = text == null ? "" : String(text);

    return element.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// Display feedback messages
function showNotice(message) {
    const notice = select("#notice");

    if (notice) {
        notice.textContent = message;
    }
}

// Collect gifts from all wishlists
function getAllGifts() {
    let gifts = [];

    for (const list of state.lists) {
        gifts = gifts.concat(list.gifts);
    }

    return gifts;
}

// Create a statistics card
function statCard(label, value) {
    return `
        <article class="card">
            <p>${label}</p>
            <div class="stat">${value}</div>
        </article>
    `;
}

// Create a gift card
function giftCard(gift, buttonsHtml) {
    return `
        <article class="card">
            <h3>${escapeHtml(gift.name)}</h3>
            <p class="gift-category">${escapeHtml(gift.category || "Other")}</p>
            <p>${escapeHtml(gift.description)}</p>
            <div class="price">${formatMoney(gift.price)}</div>
            <div class="actions">${buttonsHtml}</div>
        </article>
    `;
}

//Navigation and colour theme

const currentPage = document.body.dataset.page;

// Highlight the current navigation link
const navigationLinks = document.querySelectorAll("nav a");
const pageName = location.pathname.split("/").pop() || "index.html";

for (const link of navigationLinks) {
    if (link.getAttribute("href") === pageName) {
        link.setAttribute("aria-current", "page");
    }
}

// Open and close the mobile navigation
const menuButton = select(".menu");
const navigation = select(".navlinks");

if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
        const isOpen = navigation.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
    });
}

// Dashboard statistics and welcome message
if (currentPage === "dashboard") {
    // Display the user's name
    select("#welcome").textContent = "Welcome, " + state.name + "!";

    const allGifts = getAllGifts();
    let reservedCount = 0;

    // Count reserved gifts
    for (const gift of allGifts) {
        if (gift.reserved) {
            reservedCount++;
        }
    }

    // Display dashboard statistics
    select("#stats").innerHTML =
        statCard("My wishlists", state.lists.length) +
        statCard("Gift ideas", allGifts.length) +
        statCard("Reserved gifts", reservedCount);
}

//Display all wishlists
if (currentPage === "wishlists") {
    let content = "";

    for (const list of state.lists) {
        content += `
            <article class="card">
                <span class="tag">${escapeHtml(list.occasion)}</span>
                <h3>${escapeHtml(list.name)}</h3>
                <p>${escapeHtml(list.description)}</p>
                <p>${list.gifts.length} gifts</p>
                <a class="button" href="wishlist.html?id=${encodeURIComponent(list.id)}">
                    Open wishlist
                </a>
            </article>
        `;
    }

    select("#lists").innerHTML = content;
}

//Create a new wishlist

if (currentPage === "create") {
    const listForm = select("#listform");

    listForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newList = {
            id: makeId(),
            name: listForm.elements.name.value,
            occasion: listForm.elements.occasion.value,
            description: listForm.elements.description.value,
            gifts: [],
        };

        state.lists.push(newList);
        saveState();

        // Open the new wishlist
        location.href = "wishlist.html?id=" + encodeURIComponent(newList.id);
    });
}

//Manage an individual wishlist

if (currentPage === "wishlist") {
    const listId = new URLSearchParams(location.search).get("id");
    const list = state.lists.find((item) => item.id === listId) || state.lists[0];
    const giftForm = select("#giftform");
    let editingGiftId = null;

    select("#listtitle").textContent = list.name;
    select("#listdescription").textContent = list.description;

    // Display all gifts in the wishlist
    function renderGifts() {
        let content = "";

        for (const gift of list.gifts) {
            content += giftCard(
                gift,
                `
                <button data-edit="${escapeHtml(gift.id)}">Edit</button>
                <button class="secondary" data-delete="${escapeHtml(gift.id)}">Delete</button>
            `,
            );
        }

        if (content === "") {
            content = "<p>No gifts yet. Add your first gift above.</p>";
        }

        select("#ownedgifts").innerHTML = content;
    }

    // Reset the gift form
    function resetGiftForm() {
        editingGiftId = null;
        giftForm.reset();
        select("#formtitle").textContent = "Add a gift";
        select("#cancel").hidden = true;
    }

    // Add or update a gift
    giftForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const gift = {
            id: editingGiftId || makeId(),
            name: giftForm.elements.name.value,
            description: giftForm.elements.description.value,
            price: Number(giftForm.elements.price.value),
            category: giftForm.elements.category.value,
            reserved: false,
        };

        if (editingGiftId) {
            const index = list.gifts.findIndex((item) => item.id === editingGiftId);
            gift.reserved = list.gifts[index].reserved;
            list.gifts[index] = gift;
        } else {
            list.gifts.push(gift);
        }

        saveState();
        resetGiftForm();
        renderGifts();
        showNotice("Gift saved successfully.");
    });

    select("#cancel").addEventListener("click", resetGiftForm);

    // Edit or delete a gift
    select("#ownedgifts").addEventListener("click", function (event) {
        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const giftId = button.dataset.edit || button.dataset.delete;
        const gift = list.gifts.find((item) => item.id === giftId);

        if (!gift) {
            return;
        }

        if (button.dataset.edit) {
            editingGiftId = gift.id;
            giftForm.elements.name.value = gift.name;
            giftForm.elements.description.value = gift.description;
            giftForm.elements.price.value = gift.price;
            giftForm.elements.category.value = gift.category;

            select("#formtitle").textContent = "Edit gift";
            select("#cancel").hidden = false;

            giftForm.scrollIntoView({ behavior: "smooth" });
        } else if (button.dataset.delete) {
            const modal = bootstrap.Modal.getOrCreateInstance(
                select("#deleteGiftModal"),
            );

            select("#confirm-delete").onclick = function () {
                list.gifts = list.gifts.filter((item) => item.id !== gift.id);

                if (editingGiftId === gift.id) {
                    resetGiftForm();
                }

                saveState();
                renderGifts();

                modal.hide();
                showNotice("Gift deleted.");
            };

            modal.show();
        }
    });
    renderGifts();
}

//Gift planner

if (currentPage === "discover") {
    let giftsToShow = getAllGifts();

    // Search and filter gifts
    function renderResults() {
        const searchText = select("#search").value.toLowerCase();
        const maxPrice = select("#maxprice").value;
        const status = select("#status").value;

        let matches = [];

        for (const gift of giftsToShow) {
            const matchesSearch = gift.name.toLowerCase().includes(searchText);
            const matchesPrice = maxPrice === "" || gift.price <= Number(maxPrice);

            let matchesStatus = false;

            if (status === "All") {
                matchesStatus = true;
            } else if (status === "Available" && !gift.reserved) {
                matchesStatus = true;
            } else if (status === "Reserved" && gift.reserved) {
                matchesStatus = true;
            }

            if (matchesSearch && matchesPrice && matchesStatus) {
                matches.push(gift);
            }
        }

        select("#resultcount").textContent = matches.length + " gifts found";

        let content = "";

        for (const gift of matches) {
            let buttonHtml;

            if (gift.reserved) {
                buttonHtml = "<button disabled>Reserved</button>";
            } else {
                buttonHtml = `
                    <button data-reserve="${escapeHtml(gift.id)}">
                        Reserve gift
                    </button>
                `;
            }

            content += giftCard(gift, buttonHtml);
        }

        if (matches.length === 0) {
            content = "<p>No gifts match your search.</p>";
        }

        select("#discovergifts").innerHTML = content;
    }

    // Update results when filters change
    select(".gift-filters").addEventListener("input", renderResults);

    // Reserve a selected gift
    select("#discovergifts").addEventListener("click", function (event) {
        const button = event.target.closest("[data-reserve]");

        if (!button || button.disabled) {
            return;
        }

        const gift = giftsToShow.find((item) => item.id === button.dataset.reserve);

        if (gift) {
            gift.reserved = true;
            saveState();
            renderResults();
            showNotice("Gift reserved successfully.");
        }
    });

    renderResults();
}

//Budget planner

if (currentPage === "budget") {
    const budgetForm = select("#budgetform");

    budgetForm.elements.limit.value = state.limit;

    // Calculate and display the budget
    function renderBudget() {
        const allGifts = getAllGifts();

        let reservedGifts = [];
        let totalSpent = 0;

        for (const gift of allGifts) {
            if (gift.reserved) {
                reservedGifts.push(gift);
                totalSpent += gift.price;
            }
        }

        const remaining = state.limit - totalSpent;

        select("#budgetstats").innerHTML =
            statCard("Spending limit", formatMoney(state.limit)) +
            statCard("Reserved total", formatMoney(totalSpent)) +
            statCard("Remaining budget", formatMoney(remaining));

        // Update the progress bar
        let percentage = 0;

        if (state.limit > 0) {
            percentage = (totalSpent / state.limit) * 100;
        } else if (totalSpent > 0) {
            percentage = 100;
        }

        if (percentage > 100) {
            percentage = 100;
        }

        select("#progress").value = percentage;

        // Display budget feedback
        if (remaining < 0) {
            select("#budgetmessage").textContent =
                "You are over budget by " + formatMoney(-remaining);
        } else {
            select("#budgetmessage").textContent =
                "You have " + formatMoney(remaining) + " left to spend.";
        }

        // Display reserved gifts
        let content = "";

        for (const gift of reservedGifts) {
            content += `
                <div class="rowitem">
                    <span>${escapeHtml(gift.name)} · ${formatMoney(gift.price)}</span>
                    <button class="secondary" data-release="${escapeHtml(gift.id)}">
                        Release
                    </button>
                </div>
            `;
        }

        if (reservedGifts.length === 0) {
            content =
                '<p>No reserved gifts yet. <a href="planner.html">Browse gifts</a>.</p>';
        }

        select("#reserved").innerHTML = content;
    }

    // Update the spending limit
    budgetForm.addEventListener("submit", function (event) {
        event.preventDefault();

        state.limit = Number(budgetForm.elements.limit.value);

        saveState();
        renderBudget();
        showNotice("Budget updated.");
    });

    // Cancel a gift reservation
    select("#reserved").addEventListener("click", function (event) {
        const button = event.target.closest("[data-release]");

        if (!button) {
            return;
        }

        const gift = getAllGifts().find(
            (item) => item.id === button.dataset.release,
        );

        if (gift) {
            gift.reserved = false;

            saveState();
            renderBudget();
            showNotice("Gift reservation cancelled.");
        }
    });

    renderBudget();
}

//Login and signup

const authForm = select(".auth");

if (authForm) {
    authForm.addEventListener("submit", function (event) {
        event.preventDefault();

        // Save the display name from the signup form
        if (authForm.elements.name) {
            state.name = authForm.elements.name.value;
            saveState();
        }

        // Open the dashboard
        location.href = "dashboard.html";
    });
}
// Profile settings
if (currentPage === "profile") {
    const profileForm = select("#profileform");

    // Display the saved name
    profileForm.elements.name.value = state.name;

    // Save the updated name
    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();

        state.name = profileForm.elements.name.value;
        saveState();
        showNotice("Your profile has been updated.");
    });
}

//Contact form
if (currentPage === "contact") {
    const contactForm = select("#contactform");

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        showNotice("Thank you for testing our contact form.");
        contactForm.reset();
    });
}
//Occasion calendar

if (currentPage === "calendar") {
    const eventForm = select("#eventform");

    // Add an example occasion
    if (!state.events) {
        state.events = [
            {
                id: "sample-event",
                name: "Christmas Day",
                date: "2026-12-25",
                notes: "Plan gifts before Christmas.",
            },
        ];
    }

    // Display saved occasions
    function renderEvents() {
        const sortedEvents = state.events.slice().sort(function (a, b) {
            return a.date.localeCompare(b.date);
        });

        let content = "";

        for (const occasion of sortedEvents) {
            const date = new Date(occasion.date + "T12:00:00");
            const day = date.getDate();

            const month = date.toLocaleString("en-IE", {
                month: "short",
                year: "numeric",
            });

            content += `
                <article class="event-row">
                    <div class="date-tile">
                        ${day}
                        <small>${month}</small>
                    </div>
                    <div>
                        <h3>${escapeHtml(occasion.name)}</h3>
                        <p>${escapeHtml(occasion.notes)}</p>
                    </div>
                    <button class="secondary" data-remove-event="${escapeHtml(occasion.id)}">
                        Remove
                    </button>
                </article>
            `;
        }

        if (sortedEvents.length === 0) {
            content = "<p>No occasions yet. Add your first occasion above.</p>";
        }

        select("#events").innerHTML = content;
    }

    // Add a new occasion
    eventForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newEvent = {
            id: makeId(),
            name: eventForm.elements.name.value,
            date: eventForm.elements.date.value,
            notes: eventForm.elements.notes.value,
        };

        state.events.push(newEvent);

        saveState();
        eventForm.reset();
        renderEvents();
        showNotice("Occasion added.");
    });

    // Remove an occasion
    select("#events").addEventListener("click", function (event) {
        const button = event.target.closest("[data-remove-event]");

        if (!button) {
            return;
        }

        const eventId = button.dataset.removeEvent;

        state.events = state.events.filter(function (occasion) {
            return occasion.id !== eventId;
        });

        saveState();
        renderEvents();
        showNotice("Occasion removed.");
    });

    renderEvents();
}
//Help centre search

if (currentPage === "guide") {
    const helpSearch = select("#help-search");
    const questions = document.querySelectorAll("#help-questions details");

    function searchQuestions() {
        const searchText = helpSearch.value.toLowerCase();
        let matchCount = 0;

        for (const question of questions) {
            const questionText = question.textContent.toLowerCase();

            if (questionText.includes(searchText)) {
                question.hidden = false;
                matchCount++;
            } else {
                question.hidden = true;
            }
        }

        select("#help-count").textContent = matchCount + " matching answers";
    }

    helpSearch.addEventListener("input", searchQuestions);
}

//Scroll animations

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
).matches;

function revealSections() {
    const sections = document.querySelectorAll(".reveal");

    for (const section of sections) {
        const position = section.getBoundingClientRect().top;

        if (position < window.innerHeight) {
            section.classList.add("visible");
        }
    }
}

if (!prefersReducedMotion) {
    document.body.classList.add("reveal-ready");

    window.addEventListener("scroll", revealSections);
    window.addEventListener("resize", revealSections);

    revealSections();
}

// Homepage gift animation
const hero = document.querySelector(".hero");
const heroContainer = document.querySelector(".hero-container");

if (hero && heroContainer) {
    const lid = document.querySelector(".gift-lid");
    const surprise = document.querySelector(".gift-surprise");

    function openGift() {
        const distance = hero.offsetHeight - heroContainer.offsetHeight;
        let progress = -hero.getBoundingClientRect().top / Math.max(distance, 1);

        if (progress < 0) {
            progress = 0;
        }
        if (progress > 1) {
            progress = 1;
        }
        // Move the gift lid upwards
        lid.style.transform =
            "translate(-50%, " +
            -128 * progress +
            "px) rotate(" +
            (-7 - 13 * progress) +
            "deg)";

        // Reveal the surprise inside
        surprise.style.transform =
            "translate(-50%, " + -78 * progress + "px) rotate(7deg)";

        surprise.style.opacity = progress;
    }

    if (prefersReducedMotion) {
        lid.style.transform = "translate(-50%, -128px) rotate(-20deg)";
        surprise.style.transform = "translate(-50%, -78px) rotate(7deg)";
        surprise.style.opacity = 1;
    } else {
        window.addEventListener("scroll", openGift);
        window.addEventListener("resize", openGift);
        openGift();
    }
}

//Interactive birthday wishlist
const birthdaySection = select(".birthday-section");

if (birthdaySection) {
    const giftButtons = document.querySelectorAll(".birthday-section .gift-item");
    const budgetInput = select("#birthday-budget");
    const leftToSpend = select("#birthday-left");
    const feedback = select("#birthday-feedback");
    const resetButton = select("#birthday-reset");

    // Calculate the remaining budget
    function updateBirthday() {
        let total = 0;
        let selectedCount = 0;

        for (const button of giftButtons) {
            if (button.getAttribute("aria-pressed") === "true") {
                total += Number(button.dataset.price);
                selectedCount++;
            }
        }

        const budget = Math.max(0, Number(budgetInput.value) || 0);
        const remaining = budget - total;

        leftToSpend.textContent = formatMoney(remaining);

        if (remaining < 0) {
            leftToSpend.classList.add("over-budget");
            feedback.textContent = "You are over budget. Try removing a gift.";
        } else {
            leftToSpend.classList.remove("over-budget");

            if (selectedCount === 1) {
                feedback.textContent = "1 gift selected.";
            } else if (selectedCount > 1) {
                feedback.textContent = selectedCount + " gifts selected.";
            } else {
                feedback.textContent = "Select a gift to get started.";
            }
        }
    }

    // Select or deselect a gift
    for (const button of giftButtons) {
        button.addEventListener("click", function () {
            const selected = button.getAttribute("aria-pressed") === "true";

            if (selected) {
                button.setAttribute("aria-pressed", "false");
                button.querySelector(".gift-check").textContent = "+";
            } else {
                button.setAttribute("aria-pressed", "true");
                button.querySelector(".gift-check").textContent = "✓";
            }

            updateBirthday();
        });
    }

    // Update the calculation when the budget changes
    budgetInput.addEventListener("input", updateBirthday);

    // Reset all selected gifts and the budget
    resetButton.addEventListener("click", function () {
        for (const button of giftButtons) {
            button.setAttribute("aria-pressed", "false");
            button.querySelector(".gift-check").textContent = "+";
        }

        budgetInput.value = 50;
        updateBirthday();
    });

    updateBirthday();
}

// Privacy banner
const privacyBanner = document.querySelector("#privacy-banner");

if (privacyBanner) {
    privacyBanner.hidden = false;

    document
        .querySelector("#accept-privacy")
        .addEventListener("click", function () {
            localStorage.setItem("wishmake-privacy", "accepted");
            privacyBanner.hidden = true;
        });

    document
        .querySelector("#reject-privacy")
        .addEventListener("click", function () {
            localStorage.setItem("wishmake-privacy", "rejected");
            privacyBanner.hidden = true;
        });
}
