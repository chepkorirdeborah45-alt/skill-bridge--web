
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

const searchInput = document.getElementById("skillSearch");
const searchButton = document.getElementById("searchButton");
const filterButtons = document.querySelectorAll(".filter-btn");
const skillCards = document.querySelectorAll(".explore-skill-card");
const resultsCount = document.getElementById("resultsCount");
const noResults = document.getElementById("noResults");
const loadMoreBtn = document.getElementById("loadMoreBtn");

const skillsPerPage = 8;
let activeCategory = "all";
let visibleLimit = skillsPerPage;

function filterSkills() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    let matchingCards = [];

    skillCards.forEach(card => {
        const skillName = card.dataset.name.toLowerCase();
        const category = card.dataset.category.toLowerCase();
        const cardText = card.textContent.toLowerCase();

        const matchesSearch =
            skillName.includes(searchTerm) ||
            cardText.includes(searchTerm);

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory;

        if (matchesSearch && matchesCategory) {
            matchingCards.push(card);
        }
    });

    skillCards.forEach(card => {
        card.style.display = "none";
    });

    matchingCards.forEach((card, index) => {
        if (index < visibleLimit) {
            card.style.display = "";
        }
    });

    resultsCount.textContent =
        `Showing ${Math.min(visibleLimit, matchingCards.length)} of ${matchingCards.length} skills`;

    noResults.hidden = matchingCards.length !== 0;

    loadMoreBtn.classList.toggle(
        "hidden",
        matchingCards.length <= visibleLimit
    );
}

searchInput.addEventListener("input", () => {
    visibleLimit = skillsPerPage;
    filterSkills();
});

searchButton.addEventListener("click", () => {
    visibleLimit = skillsPerPage;
    filterSkills();
});

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");
        activeCategory = button.dataset.category;

        visibleLimit = skillsPerPage;
        filterSkills();
    });
});

loadMoreBtn.addEventListener("click", () => {
    visibleLimit += skillsPerPage;
    filterSkills();
});

filterSkills();
