document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";
    const USERS_KEY = "skillBridgeUsers";
    const REQUESTS_KEY = "skillBridgeRequests";
    const SESSIONS_KEY = "skillBridgeSessions";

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
    const EXCHANGE_SETTINGS_KEY = `skillBridgeExchangeSettings_${currentUser.id}`;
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

    function getExchangeSettings() {
        const settings = readStorage(EXCHANGE_SETTINGS_KEY, {});

        return {
            completed: Array.isArray(settings.completed) ? settings.completed : [],
            removed: Array.isArray(settings.removed) ? settings.removed : []
        };
    }

    function saveExchangeSettings(settings) {
        try {
            localStorage.setItem(
                EXCHANGE_SETTINGS_KEY,
                JSON.stringify(settings)
            );

            return true;
        } catch (error) {
            console.error("Could not save exchange settings:", error);
            alert("Unable to update your exchange.");
            return false;
        }
    }

    function isExchangeCompleted(requestId) {
        return getExchangeSettings().completed.some(
            id => String(id) === String(requestId)
        );
    }

    function isExchangeRemoved(requestId) {
        return getExchangeSettings().removed.some(
            id => String(id) === String(requestId)
        );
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

    const totalSkillsOffered = document.getElementById("totalSkillsOffered");
    const totalSkillsWanted = document.getElementById("totalSkillsWanted");
    const overviewCompletedSessions = document.getElementById("overviewCompletedSessions");

    const incomingContainer = document.getElementById("dashboardIncomingRequests");
    const sentContainer = document.getElementById("dashboardSentRequests");
    const activeContainer = document.getElementById("dashboardActiveExchanges");

    const incomingCount = document.getElementById("incomingRequestCount");
    const sentCount = document.getElementById("sentRequestCount");
    const activeCount = document.getElementById("activeRequestCount");

    const emptyIncoming = document.getElementById("emptyIncoming");
    const emptySent = document.getElementById("emptySent");
    const emptyActive = document.getElementById("emptyActive");

    const scheduleSessionForm = document.getElementById("scheduleSessionForm");
    const sessionExchange = document.getElementById("sessionExchange");
    const sessionTopic = document.getElementById("sessionTopic");
    const sessionDate = document.getElementById("sessionDate");
    const sessionTime = document.getElementById("sessionTime");
    const sessionMode = document.getElementById("sessionMode");
    const sessionLocation = document.getElementById("sessionLocation");
    const sessionNotes = document.getElementById("sessionNotes");

    const learningSessionsList = document.getElementById("learningSessionsList");
    const emptySessions = document.getElementById("emptySessions");
    const upcomingSessionCount = document.getElementById("upcomingSessionCount");
    const completedSessionCount = document.getElementById("completedSessionCount");

    const scheduleSessionButton = scheduleSessionForm
        ? scheduleSessionForm.querySelector('button[type="submit"]')
        : null;

    const defaultSessionButtonText = scheduleSessionButton
        ? scheduleSessionButton.textContent.trim()
        : "Schedule Session";

    let profile = getProfile();
    let skillsOffered = [...(profile.skillsOffered || [])];
    let skillsWanted = [...(profile.skillsWanted || [])];
    let selectedPhoto = profile.profilePhoto || "";
    let editingSessionId = null;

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
                updateLearningOverview();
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
                updateLearningOverview();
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

    function createNotification(recipientId, notification) {
        try {
            const notificationKey = `skillBridgeNotifications_${recipientId}`;
            const notifications = readStorage(notificationKey, []);

            if (!Array.isArray(notifications)) return;

            const newNotification = {
                id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                title: notification.title,
                message: notification.message,
                type: notification.type,
                link: notification.link || "dashboard.html#exchangeSection",
                read: false,
                createdAt: new Date().toISOString()
            };

            notifications.unshift(newNotification);

            localStorage.setItem(
                notificationKey,
                JSON.stringify(notifications)
            );
        } catch (error) {
            console.error("Could not create notification:", error);
        }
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
        const isCompleted = type === "completed";
        const isSender = String(request.senderId) === String(currentUser.id);

        let personName;
        let firstSkills;
        let secondSkills;
        let firstLabel;
        let secondLabel;

        if (isActive || isCompleted) {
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
        } else if (!isIncoming && !isActive && !isCompleted && request.status === "pending") {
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

                    <details class="exchange-menu">
                        <summary aria-label="Exchange options">More</summary>

                        <div class="exchange-menu-options">
                            <button type="button" data-action="complete-exchange" data-id="${escapeHTML(request.id)}">
                                Mark as Completed
                            </button>

                            <button type="button" class="danger-action" data-action="remove-exchange" data-id="${escapeHTML(request.id)}">
                                Remove Exchange
                            </button>
                        </div>
                    </details>
                </div>
            `;
        } else if (isCompleted) {
            actions = `
                <div class="exchange-actions">
                    <details class="exchange-menu">
                        <summary aria-label="Exchange options">More</summary>

                        <div class="exchange-menu-options">
                            <button type="button" class="danger-action" data-action="remove-exchange" data-id="${escapeHTML(request.id)}">
                                Remove from Dashboard
                            </button>
                        </div>
                    </details>
                </div>
            `;
        }

        return `
            <article class="exchange-card">
                <div class="exchange-card-header">
                    <div class="exchange-avatar">${firstLetter}</div>

                    <div class="exchange-person">
                        <h3>${escapeHTML(personName || "Skill Partner")}</h3>
                        <p>
                            ${isActive
                                ? "Your active skill exchange partner"
                                : isCompleted
                                    ? "Completed skill exchange"
                                    : isIncoming
                                        ? "Sent you an exchange request"
                                        : "Skill exchange request"}
                        </p>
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

                <span class="exchange-card-status">
                    ${isCompleted ? "Completed" : escapeHTML(request.status)}
                </span>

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

    // Learning overview statistics
    function updateLearningOverview() {
        const userId = String(currentUser.id);
        const savedUsers = readStorage(USERS_KEY, []);

        const offered = Array.isArray(profile.skillsOffered)
            ? profile.skillsOffered
            : [];

        const wanted = Array.isArray(profile.skillsWanted)
            ? profile.skillsWanted
            : [];

        if (totalSkillsOffered) {
            totalSkillsOffered.textContent = offered.length;
        }

        if (totalSkillsWanted) {
            totalSkillsWanted.textContent = wanted.length;
        }

        const normalizeSkills = skills =>
            (Array.isArray(skills) ? skills : [])
                .map(skill => String(skill).trim().toLowerCase())
                .filter(Boolean);

        const myOffered = normalizeSkills(offered);
        const myWanted = normalizeSkills(wanted);

        const matches = savedUsers.filter(user => {
            if (String(user.id) === userId) return false;

            const otherProfile = readStorage(
                `skillBridgeProfile_${user.id}`,
                null
            );

            if (!otherProfile) return false;

            const theirOffered = normalizeSkills(otherProfile.skillsOffered);
            const theirWanted = normalizeSkills(otherProfile.skillsWanted);

            const theyWantMySkills = myOffered.some(skill =>
                theirWanted.includes(skill)
            );

            const theyOfferMyWantedSkills = myWanted.some(skill =>
                theirOffered.includes(skill)
            );

            return theyWantMySkills && theyOfferMyWantedSkills;
        });

        if (skillMatches) {
            skillMatches.textContent = matches.length;
        }

        const completedSessions = getUserSessions().filter(session =>
            session.status === "completed"
        );

        if (overviewCompletedSessions) {
            overviewCompletedSessions.textContent = completedSessions.length;
        }
    }

    function renderExchangeRequests() {
        const requests = getRequests();
        const userId = String(currentUser.id);
        const settings = getExchangeSettings();

        const isRelated = request =>
            String(request.senderId) === userId ||
            String(request.recipientId) === userId;

        const isRemoved = request =>
            settings.removed.some(id => String(id) === String(request.id));

        const isCompleted = request =>
            settings.completed.some(id => String(id) === String(request.id));

        const incoming = requests.filter(request =>
            String(request.recipientId) === userId &&
            request.status === "pending" &&
            !isRemoved(request)
        );

        const sent = requests.filter(request =>
            String(request.senderId) === userId &&
            request.status === "pending" &&
            !isRemoved(request)
        );

        const accepted = requests.filter(request =>
            request.status === "accepted" &&
            isRelated(request) &&
            !isRemoved(request)
        );

        const active = accepted.filter(request => !isCompleted(request));
        const completed = accepted.filter(request => isCompleted(request));

        if (incomingCount) incomingCount.textContent = incoming.length;
        if (sentCount) sentCount.textContent = sent.length;
        if (activeCount) activeCount.textContent = active.length;

        renderRequestList(incomingContainer, incoming, "incoming", emptyIncoming);
        renderRequestList(sentContainer, sent, "sent", emptySent);
        renderRequestList(activeContainer, active, "active", emptyActive);

        if (activeContainer && completed.length > 0) {
            const completedSection = document.createElement("section");
            completedSection.className = "completed-exchanges-section";

            completedSection.innerHTML = `
                <div class="completed-exchanges-heading">
                    <h3>Completed Exchanges</h3>
                    <span>${completed.length}</span>
                </div>

                <div class="exchange-list">
                    ${completed.map(request =>
                        createRequestCard(request, "completed")
                    ).join("")}
                </div>
            `;

            activeContainer.appendChild(completedSection);
        }

        const allRelated = requests.filter(request =>
            isRelated(request) &&
            !isRemoved(request) &&
            ["pending", "accepted"].includes(request.status)
        );

        if (totalRequests) totalRequests.textContent = allRelated.length;
        if (activeExchanges) activeExchanges.textContent = active.length;

        updateLearningOverview();
        renderLearningSessions();
    }

    // Exchange tabs
    const exchangeTabs = document.querySelectorAll(".exchange-tab");
    const exchangePanels = document.querySelectorAll(".exchange-panel");

    exchangeTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const selectedTab = tab.dataset.tab;

            exchangeTabs.forEach(item => item.classList.remove("active"));
            exchangePanels.forEach(panel => panel.classList.remove("active"));

            tab.classList.add("active");

            const selectedPanel = document.getElementById(`${selectedTab}Panel`);

            if (selectedPanel) {
                selectedPanel.classList.add("active");
            }
        });
    });

    // Handle exchange request actions and notifications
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

            if (action === "complete-exchange") {
                if (
                    request.status !== "accepted" ||
                    isExchangeCompleted(request.id) ||
                    isExchangeRemoved(request.id)
                ) {
                    return;
                }

                const confirmed = confirm(
                    "Have you completed this skill exchange? It will move to Completed Exchanges on your dashboard."
                );

                if (!confirmed) return;

                const settings = getExchangeSettings();

                settings.completed.push(request.id);

                if (saveExchangeSettings(settings)) {
                    renderExchangeRequests();
                }

                return;
            }

            if (action === "remove-exchange") {
                const completed = isExchangeCompleted(request.id);

                const confirmed = confirm(
                    completed
                        ? "Remove this completed exchange from your dashboard? The exchange record will remain saved, and the other participant will not be affected."
                        : "Remove this unfinished exchange from your dashboard? The exchange record will remain saved, and the other participant will not be affected."
                );

                if (!confirmed) return;

                const settings = getExchangeSettings();

                if (!settings.removed.some(id =>
                    String(id) === String(request.id)
                )) {
                    settings.removed.push(request.id);
                }

                if (saveExchangeSettings(settings)) {
                    renderExchangeRequests();
                }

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
                if (action === "accept" || action === "reject") {
                    const memberName =
                        profile.fullName ||
                        currentUser.fullName ||
                        "A SkillBridge member";

                    const accepted = action === "accept";

                    createNotification(request.senderId, {
                        title: accepted
                            ? "Exchange Request Accepted"
                            : "Exchange Request Declined",

                        message: accepted
                            ? `${memberName} accepted your skill exchange request.`
                            : `${memberName} declined your skill exchange request.`,

                        type: accepted ? "accepted" : "rejected",

                        link: "dashboard.html#exchangeSection"
                    });
                }

                renderExchangeRequests();
            }
        });
    });

    // Learning session management
    function getSessions() {
        const sessions = readStorage(SESSIONS_KEY, []);
        return Array.isArray(sessions) ? sessions : [];
    }

    function saveSessions(sessions) {
        try {
            localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
            return true;
        } catch (error) {
            console.error("Could not save learning sessions:", error);
            alert("Unable to save the session. Browser storage may be full.");
            return false;
        }
    }

    function getUserSessions() {
        const userId = String(currentUser.id);

        return getSessions().filter(session =>
            String(session.senderId) === userId ||
            String(session.recipientId) === userId
        );
    }

    function getPartnerName(request) {
        const isSender = String(request.senderId) === String(currentUser.id);

        return isSender
            ? request.recipientName || "Skill Partner"
            : request.senderName || "Skill Partner";
    }

    function populateExchangeDropdown() {
        if (!sessionExchange) return;

        const acceptedRequests = getRequests().filter(request =>
            request.status === "accepted" &&
            (
                String(request.senderId) === String(currentUser.id) ||
                String(request.recipientId) === String(currentUser.id)
            ) &&
            !isExchangeCompleted(request.id) &&
            !isExchangeRemoved(request.id)
        );

        sessionExchange.innerHTML =
            '<option value="">Select an accepted exchange</option>';

        acceptedRequests.forEach(request => {
            const option = document.createElement("option");
            option.value = request.id;
            option.textContent = getPartnerName(request);
            sessionExchange.appendChild(option);
        });

        if (acceptedRequests.length === 0) {
            sessionExchange.innerHTML =
                '<option value="">You have no accepted exchanges yet</option>';
        }
    }

    function formatSessionDate(dateString) {
        const [year, month, day] = dateString.split("-").map(Number);
        const date = new Date(year, month - 1, day);

        return date.toLocaleDateString("en-KE", {
            weekday: "short",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function getLocalDateString() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function createSessionCard(session) {
        const request = getRequests().find(item =>
            String(item.id) === String(session.requestId)
        );

        const partnerName = request
            ? getPartnerName(request)
            : session.partnerName || "Skill Partner";

        const statusLabel = session.status === "completed"
            ? "Completed"
            : session.status === "cancelled"
                ? "Cancelled"
                : "Scheduled";

        let actions = "";

        if (session.status === "scheduled") {
            actions = `
                <div class="session-actions">
                    <button type="button" data-session-action="edit" data-id="${escapeHTML(session.id)}" class="reschedule-session-btn">
                        Reschedule
                    </button>

                    <button type="button" data-session-action="complete" data-id="${escapeHTML(session.id)}">
                        Mark Completed
                    </button>

                    <button type="button" data-session-action="cancel" data-id="${escapeHTML(session.id)}">
                        Cancel Session
                    </button>
                </div>
            `;
        }

        return `
            <article class="learning-session-card">
                <div class="learning-session-header">
                    <div>
                        <span class="session-status ${escapeHTML(session.status)}">
                            ${statusLabel}
                        </span>

                        <h3>${escapeHTML(session.topic)}</h3>
                        <p>With ${escapeHTML(partnerName)}</p>
                    </div>

                    <i class="fa-solid fa-calendar-check"></i>
                </div>

                <div class="learning-session-details">
                    <p>
                        <i class="fa-regular fa-calendar"></i>
                        ${escapeHTML(formatSessionDate(session.date))}
                    </p>

                    <p>
                        <i class="fa-regular fa-clock"></i>
                        ${escapeHTML(session.time)}
                    </p>

                    <p>
                        <i class="fa-solid fa-location-dot"></i>
                        ${escapeHTML(session.mode)}
                    </p>

                    <p>
                        <i class="fa-solid fa-link"></i>
                        ${escapeHTML(session.location)}
                    </p>
                </div>

                ${session.notes ? `
                    <div class="learning-session-notes">
                        <strong>Notes</strong>
                        <p>${escapeHTML(session.notes)}</p>
                    </div>
                ` : ""}

                ${actions}
            </article>
        `;
    }

    function renderLearningSessions() {
        populateExchangeDropdown();

        const sessions = getUserSessions().sort((a, b) => {
            const dateA = `${a.date}T${a.time}`;
            const dateB = `${b.date}T${b.time}`;

            return dateA.localeCompare(dateB);
        });

        const today = getLocalDateString();

        const upcoming = sessions.filter(session =>
            session.status === "scheduled" &&
            session.date >= today
        );

        const completed = sessions.filter(session =>
            session.status === "completed"
        );

        if (upcomingSessionCount) {
            upcomingSessionCount.textContent = upcoming.length;
        }

        if (completedSessionCount) {
            completedSessionCount.textContent = completed.length;
        }

        updateLearningOverview();

        if (!learningSessionsList) return;

        learningSessionsList.innerHTML = "";

        if (sessions.length === 0) {
            if (emptySessions) {
                learningSessionsList.appendChild(emptySessions);
                emptySessions.style.display = "block";
            }
            return;
        }

        if (emptySessions) {
            emptySessions.style.display = "none";
        }

        sessions.forEach(session => {
            learningSessionsList.insertAdjacentHTML(
                "beforeend",
                createSessionCard(session)
            );
        });
    }

    function resetSessionForm() {
        if (scheduleSessionForm) {
            scheduleSessionForm.reset();
        }

        editingSessionId = null;

        if (scheduleSessionButton) {
            scheduleSessionButton.textContent = defaultSessionButtonText;
        }
    }

    if (sessionDate) {
        sessionDate.min = getLocalDateString();
    }

    // Schedule or update a learning session
    if (scheduleSessionForm) {
        scheduleSessionForm.addEventListener("submit", event => {
            event.preventDefault();

            const requestId = sessionExchange.value;
            const requests = getRequests();

            const request = requests.find(item =>
                String(item.id) === String(requestId) &&
                item.status === "accepted" &&
                (
                    String(item.senderId) === String(currentUser.id) ||
                    String(item.recipientId) === String(currentUser.id)
                ) &&
                !isExchangeCompleted(item.id) &&
                !isExchangeRemoved(item.id)
            );

            if (!request) {
                alert("Please select a valid active exchange partner.");
                return;
            }

            const topic = sessionTopic.value.trim();
            const date = sessionDate.value;
            const time = sessionTime.value;
            const mode = sessionMode.value;
            const location = sessionLocation.value.trim();
            const notes = sessionNotes.value.trim();

            if (!topic || !date || !time || !mode || !location) {
                alert("Please complete all required session fields.");
                return;
            }

            const selectedDateTime = new Date(`${date}T${time}`);

            if (
                Number.isNaN(selectedDateTime.getTime()) ||
                selectedDateTime <= new Date()
            ) {
                alert("Please choose a future date and time.");
                return;
            }

            const sessions = getSessions();

            if (editingSessionId !== null) {
                const existingSession = sessions.find(item =>
                    String(item.id) === String(editingSessionId) &&
                    item.status === "scheduled" &&
                    (
                        String(item.senderId) === String(currentUser.id) ||
                        String(item.recipientId) === String(currentUser.id)
                    )
                );

                if (!existingSession) {
                    alert("This session can no longer be updated.");
                    resetSessionForm();
                    renderLearningSessions();
                    return;
                }

                existingSession.requestId = request.id;
                existingSession.senderId = request.senderId;
                existingSession.recipientId = request.recipientId;
                existingSession.partnerName = getPartnerName(request);
                existingSession.topic = topic;
                existingSession.date = date;
                existingSession.time = time;
                existingSession.mode = mode;
                existingSession.location = location;
                existingSession.notes = notes;
                existingSession.updatedAt = new Date().toISOString();

                if (saveSessions(sessions)) {
                    resetSessionForm();
                    renderLearningSessions();
                    alert("Your learning session has been rescheduled.");
                }

                return;
            }

            const session = {
                id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                requestId: request.id,
                senderId: request.senderId,
                recipientId: request.recipientId,
                createdBy: currentUser.id,
                partnerName: getPartnerName(request),
                topic,
                date,
                time,
                mode,
                location,
                notes,
                status: "scheduled",
                createdAt: new Date().toISOString()
            };

            sessions.push(session);

            if (saveSessions(sessions)) {
                resetSessionForm();
                renderLearningSessions();
                alert("Your learning session has been scheduled.");
            }
        });
    }

    // Handle learning session actions
    if (learningSessionsList) {
        learningSessionsList.addEventListener("click", event => {
            const button = event.target.closest("button[data-session-action]");

            if (!button) return;

            const action = button.dataset.sessionAction;
            const sessionId = button.dataset.id;

            const sessions = getSessions();

            const session = sessions.find(item =>
                String(item.id) === String(sessionId) &&
                (
                    String(item.senderId) === String(currentUser.id) ||
                    String(item.recipientId) === String(currentUser.id)
                )
            );

            if (!session || session.status !== "scheduled") {
                alert("This session can no longer be changed.");
                return;
            }

            if (action === "edit") {
                if (!scheduleSessionForm) return;

                editingSessionId = session.id;

                sessionExchange.value = session.requestId;
                sessionTopic.value = session.topic;
                sessionDate.value = session.date;
                sessionTime.value = session.time;
                sessionMode.value = session.mode;
                sessionLocation.value = session.location;
                sessionNotes.value = session.notes || "";

                if (scheduleSessionButton) {
                    scheduleSessionButton.textContent = "Update Session";
                }

                scheduleSessionForm.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                return;
            }

            if (action === "complete") {
                const confirmed = confirm(
                    "Have you completed this learning session?"
                );

                if (!confirmed) return;

                session.status = "completed";
                session.completedAt = new Date().toISOString();

            } else if (action === "cancel") {
                const confirmed = confirm(
                    "Are you sure you want to cancel this session?"
                );

                if (!confirmed) return;

                session.status = "cancelled";
                session.cancelledAt = new Date().toISOString();

            } else {
                return;
            }

            if (saveSessions(sessions)) {
                if (String(editingSessionId) === String(session.id)) {
                    resetSessionForm();
                }

                renderLearningSessions();
            }
        });
    }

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