
document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";
    const USERS_KEY = "skillBridgeUsers";
    const REQUESTS_KEY = "skillBridgeRequests";

    // Mobile navigation
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            menuToggle.classList.toggle("active");

            menuToggle.setAttribute(
                "aria-expanded",
                navLinks.classList.contains("active")
            );
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                menuToggle.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // Page elements
    const searchInput = document.getElementById("matchSearch");
    const filterButtons = document.querySelectorAll(".match-filter");
    const partnersGrid = document.getElementById("partnersGrid");
    const matchCount = document.getElementById("matchCount");
    const noMatches = document.getElementById("noMatches");

    let activeCategory = "all";
    let partnerCards = [];

    // Read browser storage safely
    function readStorage(key, fallback) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data ?? fallback;
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return fallback;
        }
    }

    function getCurrentUser() {
        return readStorage(CURRENT_USER_KEY, null);
    }

    function getUsers() {
        const users = readStorage(USERS_KEY, []);
        return Array.isArray(users) ? users : [];
    }

    function getRequests() {
        const requests = readStorage(REQUESTS_KEY, []);
        return Array.isArray(requests) ? requests : [];
    }

    function getUserProfile(user) {
        if (!user || !user.id) return null;

        return readStorage(
            `skillBridgeProfile_${user.id}`,
            null
        );
    }

    function getSkills(profile, property) {
        const skills = profile?.[property];

        if (!Array.isArray(skills)) return [];

        return skills
            .filter(skill => typeof skill === "string" && skill.trim())
            .map(skill => skill.trim());
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // Create a notification for another member
    function createNotification(recipientId, notification) {
        const notificationKey = `skillBridgeNotifications_${recipientId}`;

        const notifications = readStorage(notificationKey, []);

        if (!Array.isArray(notifications)) return;

        const newNotification = {
            id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title: notification.title,
            message: notification.message,
            type: notification.type || "general",
            link: notification.link || "",
            read: false,
            createdAt: new Date().toISOString()
        };

        notifications.unshift(newNotification);

        localStorage.setItem(
            notificationKey,
            JSON.stringify(notifications)
        );
    }

    // Identify partner categories using their skills
    function getCategory(profile) {
        const details = [
            profile?.profession || "",
            ...getSkills(profile, "skillsOffered")
        ].join(" ").toLowerCase();

        const categories = [
            {
                name: "technology",
                keywords: /javascript|programming|coding|web development|software|computer|html|css|python|database|network|technology/
            },
            {
                name: "culinary",
                keywords: /cooking|chef|baking|baker|food|culinary|pastry|catering/
            },
            {
                name: "design",
                keywords: /design|fashion|tailoring|sewing|graphic|illustration|interior design|styling/
            },
            {
                name: "creative",
                keywords: /photography|photographer|videography|video editing|music|art|drawing|painting|creative/
            },
            {
                name: "business",
                keywords: /business|marketing|accounting|finance|entrepreneur|sales|management|entrepreneurship/
            },
            {
                name: "beauty",
                keywords: /beauty|hairdressing|makeup|make-up|barber|salon|nail|skincare|cosmetology/
            },
            {
                name: "trades",
                keywords: /plumbing|carpentry|electrical|electrician|masonry|welding|mechanic|construction/
            },
            {
                name: "agriculture",
                keywords: /agriculture|farming|gardening|livestock|poultry|crop|horticulture/
            }
        ];

        const matchedCategory = categories.find(category =>
            category.keywords.test(details)
        );

        return matchedCategory ? matchedCategory.name : "other";
    }

    // Check whether two members can exchange skills
    function isMutualMatch(profileA, profileB) {
        const offersA = getSkills(profileA, "skillsOffered")
            .map(skill => skill.toLowerCase());

        const wantsA = getSkills(profileA, "skillsWanted")
            .map(skill => skill.toLowerCase());

        const offersB = getSkills(profileB, "skillsOffered")
            .map(skill => skill.toLowerCase());

        const wantsB = getSkills(profileB, "skillsWanted")
            .map(skill => skill.toLowerCase());

        const firstDirection = offersA.some(skill =>
            wantsB.includes(skill)
        );

        const secondDirection = offersB.some(skill =>
            wantsA.includes(skill)
        );

        return firstDirection && secondDirection;
    }

    // Create partner cards
    function createPartnerCard(user, profile, currentProfile) {
        const fullName = profile.fullName || user.fullName || "SkillBridge Member";
        const profession = profile.profession || "Skill Learner";
        const location = profile.location || "Location not provided";

        const offeredSkills = getSkills(profile, "skillsOffered");
        const wantedSkills = getSkills(profile, "skillsWanted");

        const category = getCategory(profile);

        const profilePhoto = profile.profilePhoto || "";

        const photoHTML = profilePhoto
            ? `<img src="${escapeHTML(profilePhoto)}" alt="${escapeHTML(fullName)}" loading="lazy">`
            : `<div class="partner-placeholder"><i class="fa-solid fa-user"></i></div>`;

        const offersText = offeredSkills.length
            ? escapeHTML(offeredSkills.join(", "))
            : "Not added yet";

        const wantsText = wantedSkills.length
            ? escapeHTML(wantedSkills.join(", "))
            : "Not added yet";

        const hasMutualMatch = currentProfile
            ? isMutualMatch(currentProfile, profile)
            : false;

        const matchStatus = hasMutualMatch
            ? "Mutual Match"
            : "Potential Partner";

        return `
            <article class="match-card"
                data-user-id="${escapeHTML(user.id)}"
                data-category="${category}"
                data-name="${escapeHTML(fullName.toLowerCase())}"
                data-offers="${escapeHTML(offeredSkills.join(","))}"
                data-wants="${escapeHTML(wantedSkills.join(","))}">

                <div class="match-card-image">
                    ${photoHTML}
                    <span class="match-status ${hasMutualMatch ? "mutual" : "no-mutual"}">
                        ${matchStatus}
                    </span>
                </div>

                <div class="match-card-content">
                    <div class="partner-meta">
                        <h3>${escapeHTML(fullName)}</h3>
                        <span>
                            <i class="fa-solid fa-location-dot"></i>
                            ${escapeHTML(location)}
                        </span>
                    </div>

                    <p class="partner-profession">
                        ${escapeHTML(profession)}
                    </p>

                    <div class="match-skills">
                        <div>
                            <span>CAN TEACH</span>
                            <p>${offersText}</p>
                        </div>

                        <div>
                            <span>WANTS TO LEARN</span>
                            <p>${wantsText}</p>
                        </div>
                    </div>

                    <button
                        class="exchange-btn"
                        type="button"
                        data-partner-id="${escapeHTML(user.id)}"
                        data-partner="${escapeHTML(fullName)}">

                        Request Exchange
                        <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>
            </article>
        `;
    }

    // Load registered members
    function loadPartners() {
        if (!partnersGrid) return;

        const currentUser = getCurrentUser();
        const users = getUsers();

        const currentProfile = getUserProfile(currentUser);

        const otherUsers = users.filter(user =>
            !currentUser ||
            String(user.id) !== String(currentUser.id)
        );

        const members = otherUsers
            .map(user => ({
                user,
                profile: getUserProfile(user)
            }))
            .filter(member => member.profile);

        partnersGrid.innerHTML = members.map(member =>
            createPartnerCard(
                member.user,
                member.profile,
                currentProfile
            )
        ).join("");

        partnerCards = Array.from(
            partnersGrid.querySelectorAll(".match-card")
        );

        updateRequestButtons();
        filterPartners();
    }

    // Restore request button states
    function updateRequestButtons() {
        const currentUser = getCurrentUser();
        const requests = getRequests();

        partnerCards.forEach(card => {
            const button = card.querySelector(".exchange-btn");

            if (!button) return;

            const recipientId = card.dataset.userId;

            const existingRequest = requests.find(request =>
                String(request.senderId) === String(currentUser?.id) &&
                String(request.recipientId) === String(recipientId) &&
                ["pending", "accepted"].includes(request.status)
            );

            if (existingRequest) {
                button.innerHTML = existingRequest.status === "accepted"
                    ? 'Exchange Active <i class="fa-solid fa-check"></i>'
                    : 'Request Sent <i class="fa-solid fa-check"></i>';

                button.disabled = true;
                button.classList.add("request-sent");
            } else {
                button.innerHTML =
                    'Request Exchange <i class="fa-solid fa-arrow-right"></i>';

                button.disabled = false;
                button.classList.remove("request-sent");
            }
        });
    }

    // Search and category filters
    function filterPartners() {
        const searchTerm = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let visibleCount = 0;

        partnerCards.forEach(card => {
            const name = (card.dataset.name || "").toLowerCase();
            const category = (card.dataset.category || "").toLowerCase();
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

        if (matchCount) {
            matchCount.textContent =
                `Showing ${visibleCount} ${visibleCount === 1 ? "partner" : "partners"}`;
        }

        if (noMatches) {
            noMatches.hidden = visibleCount !== 0;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterPartners);
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(filter =>
                filter.classList.remove("active")
            );

            button.classList.add("active");
            activeCategory = button.dataset.category || "all";

            filterPartners();
        });
    });

    // Send exchange requests
    function sendExchangeRequest(button) {
        const currentUser = getCurrentUser();

        if (!currentUser) {
            alert("Please log in before sending an exchange request.");
            window.location.href = "login.html";
            return;
        }

        const card = button.closest(".match-card");

        if (!card) return;

        const recipientId = card.dataset.userId;

        const users = getUsers();

        const recipient = users.find(user =>
            String(user.id) === String(recipientId)
        );

        if (!recipient) {
            alert("This member's account could not be found.");
            return;
        }

        const senderProfile = getUserProfile(currentUser);
        const recipientProfile = getUserProfile(recipient);

        if (!senderProfile || !recipientProfile) {
            alert("A member profile could not be loaded.");
            return;
        }

        const requests = getRequests();

        const existingRequest = requests.find(request =>
            String(request.senderId) === String(currentUser.id) &&
            String(request.recipientId) === String(recipient.id) &&
            ["pending", "accepted"].includes(request.status)
        );

        if (existingRequest) {
            alert("You already have an active request with this member.");
            updateRequestButtons();
            return;
        }

        const senderName =
            senderProfile.fullName ||
            currentUser.fullName ||
            "A SkillBridge member";

        const request = {
            id: `${currentUser.id}-${recipient.id}-${Date.now()}`,
            senderId: currentUser.id,
            senderName,
            senderEmail: currentUser.email,

            recipientId: recipient.id,
            recipientName: recipientProfile.fullName || recipient.fullName,

            senderOffers: getSkills(senderProfile, "skillsOffered"),
            senderWants: getSkills(senderProfile, "skillsWanted"),

            recipientOffers: getSkills(recipientProfile, "skillsOffered"),
            recipientWants: getSkills(recipientProfile, "skillsWanted"),

            status: "pending",
            createdAt: new Date().toISOString()
        };

        requests.push(request);

        try {
            localStorage.setItem(
                REQUESTS_KEY,
                JSON.stringify(requests)
            );

            try {
                createNotification(recipient.id, {
                    title: "New Exchange Request",
                    message: `${senderName} wants to exchange skills with you.`,
                    type: "request",
                    link: "dashboard.html#exchangeSection"
                });
            } catch (notificationError) {
                console.error(
                    "Exchange request saved, but notification could not be created:",
                    notificationError
                );
            }

            button.innerHTML =
                'Request Sent <i class="fa-solid fa-check"></i>';

            button.disabled = true;
            button.classList.add("request-sent");

            alert(`Your exchange request to ${request.recipientName} has been sent.`);
        } catch (error) {
            console.error("Could not save exchange request:", error);
            alert("Unable to save your request. Please try again.");
        }
    }

    // Handle request buttons
    if (partnersGrid) {
        partnersGrid.addEventListener("click", event => {
            const button = event.target.closest(".exchange-btn");

            if (!button || button.disabled) return;

            sendExchangeRequest(button);
        });
    }

    // Refresh when another tab changes accounts, profiles or requests
    window.addEventListener("storage", event => {
        if (
            event.key === USERS_KEY ||
            event.key === REQUESTS_KEY ||
            event.key === CURRENT_USER_KEY ||
            event.key?.startsWith("skillBridgeProfile_")
        ) {
            loadPartners();
        }
    });

    // Initial page setup
    loadPartners();
});
