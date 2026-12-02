
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("active");
        menuToggle.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const searchInput = document.getElementById("matchSearch");
const filterButtons = document.querySelectorAll(".match-filter");
const partnerCards = document.querySelectorAll(".match-card");
const matchCount = document.getElementById("matchCount");
const noMatches = document.getElementById("noMatches");

let activeCategory = "all";

function getSkills(card, attribute) {
    return card.dataset[attribute]
        .split(",")
        .map(skill => skill.trim().toLowerCase());
}

function isMutualMatch(personA, personB) {
    const offersA = getSkills(personA, "offers");
    const wantsA = getSkills(personA, "wants");

    const offersB = getSkills(personB, "offers");
    const wantsB = getSkills(personB, "wants");

    const firstDirection = offersA.some(skill =>
        wantsB.includes(skill)
    );

    const secondDirection = offersB.some(skill =>
        wantsA.includes(skill)
    );

    return firstDirection && secondDirection;
}

function calculateMatches() {
    partnerCards.forEach(person => {
        const status = person.querySelector(".match-status");

        const hasMatch = Array.from(partnerCards).some(otherPerson => {
            return person !== otherPerson &&
                isMutualMatch(person, otherPerson);
        });

        status.textContent = hasMatch
            ? "Mutual Match"
            : "No Mutual Match Yet";

        status.classList.toggle("mutual", hasMatch);
        status.classList.toggle("no-mutual", !hasMatch);
    });
}

function filterPartners() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    partnerCards.forEach(card => {
        const name = card.dataset.name.toLowerCase();
        const category = card.dataset.category.toLowerCase();
        const cardText = card.textContent.toLowerCase();

        const matchesSearch =
            name.includes(searchTerm) ||
            cardText.includes(searchTerm);

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    matchCount.textContent =
        `Showing ${visibleCount} ${visibleCount === 1 ? "partner" : "partners"}`;

    noMatches.hidden = visibleCount !== 0;
}

if (searchInput) {
    searchInput.addEventListener("input", filterPartners);
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");
        activeCategory = button.dataset.category;

        filterPartners();
    });
});

partnerCards.forEach(card => {
    const button = card.querySelector(".exchange-btn");

    button.addEventListener("click", () => {
        const partnerName = button.dataset.partner;

        alert(
            `You selected ${partnerName}. Exchange requests will be available when we build the request system.`
        );
    });
});

calculateMatches();
filterPartners();
im