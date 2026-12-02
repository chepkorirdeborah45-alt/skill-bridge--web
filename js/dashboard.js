
document.addEventListener("DOMContentLoaded", () => {
    const PROFILE_KEY = "skillBridgeProfile";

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

    let profile = getProfile();
    let skillsOffered = [...(profile.skillsOffered || [])];
    let skillsWanted = [...(profile.skillsWanted || [])];
    let selectedPhoto = profile.profilePhoto || "";

    // Get the saved profile
    function getProfile() {
        try {
            return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
        } catch (error) {
            console.error("Could not read profile:", error);
            return {};
        }
    }

    // Save profile data
    function saveProfile() {
        try {
            profile.updatedAt = new Date().toISOString();

            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

            return true;
        } catch (error) {
            console.error("Could not save profile:", error);
            alert("Unable to save your changes. Your photo may be too large for browser storage.");
            return false;
        }
    }

    // Load profile information
    function loadProfile() {
        if (fullNameInput) fullNameInput.value = profile.fullName || "";
        if (professionInput) professionInput.value = profile.profession || "";
        if (locationInput) locationInput.value = profile.location || "";
        if (bioInput) bioInput.value = profile.bio || "";

        updateProfileDisplay();
        renderSkills();
    }

    // Update profile information displayed around the dashboard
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

        avatars.forEach((avatar) => {
            if (!avatar) return;

            if (photo) {
                avatar.innerHTML = `<img src="${photo}" alt="Profile picture">`;
            } else {
                avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
            }
        });
    }

    // Compress an uploaded image before saving it
    function compressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (event) => {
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

    // Preview and prepare a new profile picture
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

    // Save personal information
    if (profileForm) {
        profileForm.addEventListener("submit", (event) => {
            event.preventDefault();

            profile.fullName = fullNameInput.value.trim();
            profile.profession = professionInput.value.trim();
            profile.location = locationInput.value.trim();
            profile.bio = bioInput.value.trim();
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

    // Render skills
    function renderSkills() {
        renderSkillList(offeredList, skillsOffered, "offered");
        renderSkillList(wantedList, skillsWanted, "wanted");
    }

    // Create skill elements
    function renderSkillList(container, skills, type) {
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

    // Add a skill without creating duplicates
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

    // Allow Enter to add skills
    [newSkillOffered, newSkillWanted].forEach((input) => {
        if (!input) return;

        input.addEventListener("keydown", (event) => {
            if (event.key !== "Enter") return;

            event.preventDefault();

            if (input === newSkillOffered) {
                addSkill(input, skillsOffered);
            } else {
                addSkill(input, skillsWanted);
            }
        });
    });

    // Save skills
    if (saveSkillsBtn) {
        saveSkillsBtn.addEventListener("click", () => {
            profile.skillsOffered = [...skillsOffered];
            profile.skillsWanted = [...skillsWanted];

            if (saveProfile()) {
                alert("Your skills have been saved successfully.");
            }
        });
    }

    // Delete account
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure you want to delete your account? This will permanently remove your saved profile from this browser."
            );

            if (!confirmed) return;

            localStorage.removeItem(PROFILE_KEY);

            alert("Your saved profile has been deleted.");

            window.location.href = "index.html";
        });
    }

    // Mobile sidebar
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // Close sidebar after selecting a navigation link
    if (sidebar) {
        sidebar.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                sidebar.classList.remove("active");
            });
        });
    }

    // Display dashboard statistics
    const totalRequests = document.getElementById("totalRequests");
    const activeExchanges = document.getElementById("activeExchanges");
    const skillMatches = document.getElementById("skillMatches");

    if (totalRequests) totalRequests.textContent = "0";
    if (activeExchanges) activeExchanges.textContent = "0";
    if (skillMatches) skillMatches.textContent = "0";

    loadProfile();
});
