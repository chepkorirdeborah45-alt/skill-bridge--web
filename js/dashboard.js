
document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";
    const USERS_KEY = "skillBridgeUsers";
    const REQUESTS_KEY = "skillBridgeRequests";

    function readStorage(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return fallback;
        }
    }

    const currentUser = readStorage(CURRENT_USER_KEY, null);

    if (!currentUser || !currentUser.id) {
        alert("Please log in to access your dashboard.");
        window.location.href = "login.html";
        return;
    }

    const PROFILE_KEY = `skillBridgeProfile_${currentUser.id}`;
    const users = readStorage(USERS_KEY, []);

    const accountExists = users.some(
        user => String(user.id) === String(currentUser.id)
    );

    if (!accountExists) {
        localStorage.removeItem(CURRENT_USER_KEY);
        alert("Your account could not be found. Please log in again.");
        window.location.href = "login.html";
        return;
    }

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");

    const profileForm = document.getElementById("dashboardProfileForm");
    const profilePhoto = document.getElementById("profilePhoto");
    const profilePhotoPreview = document.getElementById("profilePhotoPreview");

    const fullNameInput = document.getElementById("fullName");
    const professionInput = document.getElementById("profession");
    const locationInput = document.getElementById("location");
    const bioInput = document.getElementById("bio");

    const sidebarAvatar = document.getElementById("sidebarAvatar");
    const headerAvatar = document.getElementById("headerAvatar");
    const sidebarName = document.getElementById("sidebarName");
    const welcomeName = document.getElementById("welcomeName");

    const offeredList = document.getElementById("skillsOfferedList");
    const wantedList = document.getElementById("skillsWantedList");

    const newSkillOffered = document.getElementById("newSkillOffered");
    const newSkillWanted = document.getElementById("newSkillWanted");

    const addOfferedSkill = document.getElementById("addOfferedSkill");
    const addWantedSkill = document.getElementById("addWantedSkill");
    const saveSkillsBtn = document.getElementById("saveSkillsBtn");

    const deleteAccountBtn = document.getElementById("deleteAccountBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const totalRequests = document.getElementById("totalRequests");
    const activeExchanges = document.getElementById("activeExchanges");
    const skillMatches = document.getElementById("skillMatches");

    const incomingContainer = document.getElementById("dashboardIncomingRequests");
    const sentContainer = document.getElementById("dashboardSentRequests");
    const activeContainer = document.getElementById("dashboardActiveExchanges");

    const incomingCount = document.getElementById("incomingRequestCount");
    const sentCount = document.getElementById("sentRequestCount");
    const activeCount = document.getElementById("activeRequestCount");

    const emptyIncoming = document.getElementById("emptyIncoming");
    const emptySent = document.getElementById("emptySent");
    const emptyActive = document.getElementById("emptyActive");

    let profile = getProfile();
    let skillsOffered = [...(profile.skillsOffered || [])];
    let skillsWanted = [...(profile.skillsWanted || [])];
    let selectedPhoto = profile.profilePhoto || "";

    // Profile management
    function getProfile() {
        const savedProfile = readStorage(PROFILE_KEY, null);

        return savedProfile || {
            fullName: currentUser.fullName || "",
            email: currentUser.email || "",
            profession: "",
            location: "",
            bio: "",
            skillsOffered: [],
            skillsWanted: [],
            profilePhoto: "",
            createdAt: new Date().toISOString()
        };
    }

    function saveProfile() {
        try {
            profile.updatedAt = new Date().toISOString();

            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

            const savedUsers = readStorage(USERS_KEY, []);

            const updatedUsers = savedUsers.map(user => {
                if (String(user.id) === String(currentUser.id)) {
                    return { ...user, fullName: profile.fullName };
                }

                return user;
            });

            localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

            currentUser.fullName = profile.fullName;

            localStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify(currentUser)
            );

            return true;
        } catch (error) {
            console.error("Could not save profile:", error);
            alert("Unable to save your changes. Your photo may be too large for browser storage.");
            return false;
        }
    }

    function loadProfile() {
        if (fullNameInput) fullNameInput.value = profile.fullName || "";
        if (professionInput) professionInput.value = profile.profession || "";
        if (locationInput) locationInput.value = profile.location || "";
        if (bioInput) bioInput.value = profile.bio || "";

        updateProfileDisplay();
        renderSkills();
    }

    function updateProfileDisplay() {
        const name = profile.fullName || "Your Name";
        const photo = profile.profilePhoto;

        if (sidebarName) sidebarName.textContent = name;
        if (welcomeName) welcomeName.textContent = name;

        [sidebarAvatar, headerAvatar, profilePhotoPreview].forEach(avatar => {
            if (!avatar) return;

            if (photo) {
                avatar.innerHTML = `<img src="${photo}" alt="Profile picture">`;
            } else {
                avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
            }
        });
    }

    function compressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = event => {
                const image = new Image();

                image.onload = () => {
                    const canvas = document.createElement("canvas");
                    const maxSize = 600;

                    let width = image.width;
                    let height = image.height;

                    if (width > height && width > maxSize) {
                        height = Math.round(height * maxSize / width);
                        width = maxSize;
                    } else if (height > maxSize) {
                        width = Math.round(width * maxSize / height);
                        height = maxSize;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    const context = canvas.getContext("2d");
                    context.drawImage(image, 0, 0, width, height);

                    resolve(canvas.toDataURL("image/jpeg", 0.75));
                };

                image.onerror = () => reject(new Error("Invalid image."));
                image.src = event.target.result;
            };

            reader.onerror = () => reject(new Error("Could not read image."));
            reader.readAsDataURL(file);
        });
    }

    if (profilePhoto) {
        profilePhoto.addEventListener("change", async () => {
            const file = profilePhoto.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("Please select a valid image.");
                profilePhoto.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert("Your image must not exceed 5MB.");
                profilePhoto.value = "";
                return;
            }

            try {
                selectedPhoto = await compressImage(file);

                if (profilePhotoPreview) {
                    profilePhotoPreview.innerHTML =
                        `<img src="${selectedPhoto}" alt="Profile picture preview">`;
                }
            } catch (error) {
                console.error(error);
                alert("Could not process your image. Please try another one.");
                profilePhoto.value = "";
            }
        });
    }

    if (profileForm) {
        profileForm.addEventListener("submit", event => {
            event.preventDefault();

            profile.fullName = fullNameInput.value.trim();
            profile.profession = professionInput.value.trim();
            profile.location = locationInput.value.trim();
            profile.bio = bioInput.value.trim();
            profile.email = currentUser.email;
            profile.profilePhoto = selectedPhoto;

            if (!profile.createdAt) {
                profile.createdAt = new Date().toISOString();
            }

            if (saveProfile()) {
                updateProfileDisplay();
                alert("Your profile has been updated successfully.");
            }
        });
    }

    // Skills management
    function renderSkills() {
        renderSkillList(offeredList, skillsOffered);
        renderSkillList(wantedList, skillsWanted);
    }

    function renderSkillList(container, skills) {
        if (!container) return;

        container.innerHTML = "";

        if (skills.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-skills";
            emptyMessage.textContent = "No skills added yet.";
            container.appendChild(emptyMessage);
            return;
        }

        skills.forEach((skill, index) => {
            const skillItem = document.createElement("div");
            skillItem.className = "skill-tag";

            const skillName = document.createElement("span");
            skillName.textContent = skill;

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-skill";
            removeButton.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            removeButton.setAttribute("aria-label", `Remove ${skill}`);

            removeButton.addEventListener("click", () => {
                skills.splice(index, 1);
                renderSkills();
            });

            skillItem.appendChild(skillName);
            skillItem.appendChild(removeButton);
            container.appendChild(skillItem);
        });
    }

    function addSkill(input, skills) {
        if (!input) return;

        const skill = input.value.trim();

        if (!skill) {
            alert("Please enter a skill first.");
            return;
        }

        const alreadyExists = skills.some(
            item => item.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) {
            alert("This skill has already been added.");
            return;
        }

        skills.push(skill);
        input.value = "";
        renderSkills();
    }

    if (addOfferedSkill) {
        addOfferedSkill.addEventListener("click", () => {
            addSkill(newSkillOffered, skillsOffered);
        });
    }

    if (addWantedSkill) {
        addWantedSkill.addEventListener("click", () => {
            addSkill(newSkillWanted, skillsWanted);
        });
    }

    [newSkillOffered, newSkillWanted].forEach(input => {
        if (!input) return;

        input.addEventListener("keydown", event => {
            if (event.key !== "Enter") return;

            event.preventDefault();

            if (input === newSkillOffered) {
                addSkill(input, skillsOffered);
            } else {
                addSkill(input, skillsWanted);
            }
        });
    });

    if (saveSkillsBtn) {
        saveSkillsBtn.addEventListener("click", () => {
            profile.skillsOffered = [...skillsOffered];
            profile.skillsWanted = [...skillsWanted];

            if (saveProfile()) {
                alert("Your skills have been saved successfully.");
            }
        });
    }

    // Exchange request management
    function getRequests() {
        const requests = readStorage(REQUESTS_KEY, []);
        return Array.isArray(requests) ? requests : [];
    }

    function saveRequests(requests) {
        try {
            localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
            return true;
        } catch (error) {
            console.error("Could not save exchange requests:", error);
            alert("Unable to update the exchange request.");
            return false;
        }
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

    function formatSkills(skills) {
        if (!Array.isArray(skills) || skills.length === 0) {
            return "Not specified";
        }

        return skills.map(escapeHTML).join(", ");
    }

    
function createRequestCard(request, type) {
    const isIncoming = type === "incoming";
    const isActive = type === "active";
    const isSender = String(request.senderId) === String(currentUser.id);

    let personName;
    let firstSkills;
    let secondSkills;
    let firstLabel;
    let secondLabel;

    if (isActive) {
        personName = isSender ? request.recipientName : request.senderName;
        firstSkills = isSender ? request.senderOffers : request.recipientOffers;
        secondSkills = isSender ? request.senderWants : request.recipientWants;
        firstLabel = "You offer";
        secondLabel = "You want to learn";
    } else if (isIncoming) {
        personName = request.senderName;
        firstSkills = request.senderOffers;
        secondSkills = request.senderWants;
        firstLabel = "They offer";
        secondLabel = "They want";
    } else {
        personName = request.recipientName;
        firstSkills = request.senderOffers;
        secondSkills = request.recipientWants;
        firstLabel = "You offer";
        secondLabel = "They offer";
    }

    const firstLetter = escapeHTML(
        (personName || "S").charAt(0).toUpperCase()
    );

    let actions = "";

    if (isIncoming && request.status === "pending") {
        actions = `
            <div class="exchange-actions">
                <button class="exchange-accept" data-action="accept" data-id="${escapeHTML(request.id)}">Accept Request</button>
                <button class="exchange-reject" data-action="reject" data-id="${escapeHTML(request.id)}">Decline</button>
            </div>
        `;
    } else if (!isIncoming && !isActive && request.status === "pending") {
        actions = `
            <div class="exchange-actions">
                <button class="exchange-cancel" data-action="cancel" data-id="${escapeHTML(request.id)}">Cancel Request</button>
            </div>
        `;
    } else if (isActive) {
        actions = `
            <div class="exchange-actions">
                <a class="exchange-chat-btn" href="chat.html?requestId=${encodeURIComponent(request.id)}">
                    <i class="fa-solid fa-message"></i>
                    Open Chat
                </a>
            </div>
        `;
    }

    return `
        <article class="exchange-card">
            <div class="exchange-card-header">
                <div class="exchange-avatar">${firstLetter}</div>
                <div class="exchange-person">
                    <h3>${escapeHTML(personName || "Skill Partner")}</h3>
                    <p>${isActive ? "Your active skill exchange partner" : isIncoming ? "Sent you an exchange request" : "Skill exchange request"}</p>
                </div>
            </div>

            <div class="exchange-skills">
                <div class="exchange-skill">
                    <span>${firstLabel}</span>
                    <p>${formatSkills(firstSkills)}</p>
                </div>
                <div class="exchange-skill">
                    <span>${secondLabel}</span>
                    <p>${formatSkills(secondSkills)}</p>
                </div>
            </div>

            <span class="exchange-card-status">${escapeHTML(request.status)}</span>
            ${actions}
        </article>
    `;
}

    function renderRequestList(container, requests, type, emptyMessage) {
        if (!container) return;

        container.innerHTML = "";

        if (requests.length === 0) {
            if (emptyMessage) emptyMessage.style.display = "block";
            return;
        }

        if (emptyMessage) emptyMessage.style.display = "none";

        const list = document.createElement("div");
        list.className = "exchange-list";

        list.innerHTML = requests.map(request =>
            createRequestCard(request, type)
        ).join("");

        container.appendChild(list);
    }

    function renderExchangeRequests() {
        const requests = getRequests();
        const userId = String(currentUser.id);

        const incoming = requests.filter(request =>
            String(request.recipientId) === userId &&
            request.status === "pending"
        );

        const sent = requests.filter(request =>
            String(request.senderId) === userId &&
            request.status === "pending"
        );

        const active = requests.filter(request =>
            request.status === "accepted" &&
            (
                String(request.senderId) === userId ||
                String(request.recipientId) === userId
            )
        );

        if (incomingCount) incomingCount.textContent = incoming.length;
        if (sentCount) sentCount.textContent = sent.length;
        if (activeCount) activeCount.textContent = active.length;

        renderRequestList(
            incomingContainer,
            incoming,
            "incoming",
            emptyIncoming
        );

        renderRequestList(
            sentContainer,
            sent,
            "sent",
            emptySent
        );

        renderRequestList(
            activeContainer,
            active,
            "active",
            emptyActive
        );

        const allRelated = requests.filter(request =>
    (
        String(request.senderId) === userId ||
        String(request.recipientId) === userId
    ) &&
    ["pending", "accepted"].includes(request.status)
);

if (totalRequests) {
    totalRequests.textContent = allRelated.length;
}
        if (activeExchanges) activeExchanges.textContent = active.length;
        if (skillMatches) skillMatches.textContent = "0";
    }

    // Switch between exchange tabs
    const exchangeTabs = document.querySelectorAll(".exchange-tab");
    const exchangePanels = document.querySelectorAll(".exchange-panel");

    exchangeTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const selectedTab = tab.dataset.tab;

            exchangeTabs.forEach(item => item.classList.remove("active"));
            exchangePanels.forEach(panel => panel.classList.remove("active"));

            tab.classList.add("active");

            const selectedPanel = document.getElementById(
                `${selectedTab}Panel`
            );

            if (selectedPanel) {
                selectedPanel.classList.add("active");
            }
        });
    });

    // Handle accepting, declining and cancelling requests
    [incomingContainer, sentContainer, activeContainer].forEach(container => {
        if (!container) return;

        container.addEventListener("click", event => {
            const button = event.target.closest("button[data-action]");

            if (!button) return;

            const action = button.dataset.action;
            const requestId = button.dataset.id;

            const requests = getRequests();

            const request = requests.find(item =>
                String(item.id) === String(requestId)
            );

            if (!request) {
                alert("This request could not be found.");
                return;
            }

            if (action === "accept") {
                request.status = "accepted";
            } else if (action === "reject") {
                request.status = "rejected";
            } else if (action === "cancel") {
                request.status = "cancelled";
            } else {
                return;
            }

            if (saveRequests(requests)) {
                renderExchangeRequests();
            }
        });
    });

    // Account deletion
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure you want to delete your account? This will permanently remove your account and profile from this browser."
            );

            if (!confirmed) return;

            const savedUsers = readStorage(USERS_KEY, []);

            const updatedUsers = savedUsers.filter(
                user => String(user.id) !== String(currentUser.id)
            );

            localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

            localStorage.removeItem(PROFILE_KEY);
            localStorage.removeItem(CURRENT_USER_KEY);

            alert("Your account has been deleted.");
            window.location.href = "index.html";
        });
    }

    // Mobile sidebar
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    if (sidebar) {
        sidebar.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                sidebar.classList.remove("active");
            });
        });
    }

    // Log out
    if (logoutBtn) {
        logoutBtn.addEventListener("click", event => {
            event.preventDefault();

            const confirmed = confirm("Are you sure you want to log out?");

            if (!confirmed) return;

            localStorage.removeItem(CURRENT_USER_KEY);
            window.location.href = "index.html";
        });
    }

    loadProfile();
    renderExchangeRequests();
});
