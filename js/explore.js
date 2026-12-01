
const searchInput = document.getElementById("skillSearch");
const searchButton = document.getElementById("searchButton");
const filterButtons = document.querySelectorAll(".filter-btn");
const skillCards = document.querySelectorAll(".explore-skill-card");
const resultsCount = document.getElementById("resultsCount");
const noResults = document.getElementById("noResults");

let activeCategory = "all";

function filterSkills() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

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
            card.style.display = "";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    resultsCount.textContent =
        `Showing ${visibleCount} ${visibleCount === 1 ? "skill" : "skills"}`;

    noResults.hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", filterSkills);

searchButton.addEventListener("click", filterSkills);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(filter => {
            filter.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.category;

        filterSkills();
    });
});

filterSkills();
