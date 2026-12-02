
document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";
    const USERS_KEY = "skillBridgeUsers";

    const currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));

    if (!currentUser || !currentUser.id) {
        alert("Please log in to access your dashboard.");
        window.location.href = "login.html";
        return;
    }

    const PROFILE_KEY = `skillBridgeProfile_${currentUser.id}`;

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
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
    let profile = getProfile();
    let skillsOffered = [...(profile.skillsOffered || [])];
    let skillsWanted = [...(profile.skillsWanted || [])];
    let selectedPhoto = profile.profilePhoto || "";

    function getProfile() {
        try {
            const savedProfile = localStorage.getItem(PROFILE_KEY);

            if (savedProfile) {
                return JSON.parse(savedProfile);
            }

            return {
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
        } catch (error) {
            console.error("Could not read profile:", error);
            return {};
        }
    }

    function saveProfile() {
        try {
            profile.updatedAt = new Date().toISOString();

            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

            // Keep the account name synchronized with the profile.
            const savedUsers = JSON.parse(
                localStorage.getItem(USERS_KEY)
            ) || [];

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

        const avatars = [
            sidebarAvatar,
            headerAvatar,
            profilePhotoPreview
        ];

        avatars.forEach(avatar => {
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
            skillItem.className = "skill-item";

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

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure you want to delete your account? This will permanently remove your account and profile from this browser."
            );

            if (!confirmed) return;

            const savedUsers = JSON.parse(
                localStorage.getItem(USERS_KEY)
            ) || [];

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

    const totalRequests = document.getElementById("totalRequests");
    const activeExchanges = document.getElementById("activeExchanges");
    const skillMatches = document.getElementById("skillMatches");

    if (totalRequests) totalRequests.textContent = "0";
    if (activeExchanges) activeExchanges.textContent = "0";
    if (skillMatches) skillMatches.textContent = "0";

// Log out the current user
if (logoutBtn) {
    logoutBtn.addEventListener("click", (event) => {
        event.preventDefault();

        const confirmed = confirm("Are you sure you want to log out?");

        if (!confirmed) return;

        localStorage.removeItem("skillBridgeCurrentUser");

        window.location.href = "index.html";
    });
}
    loadProfile();
});
