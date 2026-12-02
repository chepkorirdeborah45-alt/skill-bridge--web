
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

const profileForm = document.getElementById("profileForm");
const profilePhoto = document.getElementById("profilePhoto");
const photoPreview = document.getElementById("photoPreview");
const submitButton = profileForm?.querySelector('button[type="submit"]');

let selectedPhoto = "";

function convertSkills(value) {
    return value
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
}

function loadExistingProfile() {
    if (!profileForm) {
        console.error("Profile form not found.");
        return;
    }

    const savedProfile = localStorage.getItem("skillBridgeProfile");

    if (!savedProfile) {
        if (submitButton) {
            submitButton.innerHTML = `
                Create My Profile
                <i class="fa-solid fa-arrow-right"></i>
            `;
        }
        return;
    }

    try {
        const profile = JSON.parse(savedProfile);

        document.getElementById("fullName").value = profile.fullName || "";
        document.getElementById("location").value = profile.location || "";
        document.getElementById("profession").value = profile.profession || "";
        document.getElementById("bio").value = profile.bio || "";

        document.getElementById("skillsOffered").value =
            Array.isArray(profile.skillsOffered)
                ? profile.skillsOffered.join(", ")
                : "";

        document.getElementById("skillsWanted").value =
            Array.isArray(profile.skillsWanted)
                ? profile.skillsWanted.join(", ")
                : "";

        if (profile.profilePhoto && photoPreview) {
            selectedPhoto = profile.profilePhoto;

            photoPreview.innerHTML = `
                <img src="${selectedPhoto}" alt="Current profile picture">
            `;
        }

        if (submitButton) {
            submitButton.innerHTML = `
                Update My Profile
                <i class="fa-solid fa-pen"></i>
            `;
        }

        console.log("Existing profile loaded successfully.");

    } catch (error) {
        console.error("Profile loading error:", error);
        alert("Unable to load your saved profile. Check the browser console.");
    }
}

function compressImage(imageData) {
    return new Promise((resolve, reject) => {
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

            if (!context) {
                reject(new Error("Unable to process image."));
                return;
            }

            context.drawImage(image, 0, 0, width, height);

            resolve(canvas.toDataURL("image/jpeg", 0.75));
        };

        image.onerror = () => reject(new Error("Image could not be processed."));
        image.src = imageData;
    });
}

if (profilePhoto && photoPreview) {
    profilePhoto.addEventListener("change", () => {
        const file = profilePhoto.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            profilePhoto.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must not exceed 5MB.");
            profilePhoto.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = event => {
            selectedPhoto = event.target.result;

            photoPreview.innerHTML = `
                <img src="${selectedPhoto}" alt="Profile preview">
            `;
        };

        reader.onerror = () => {
            alert("Unable to read the selected image.");
        };

        reader.readAsDataURL(file);
    });
}

if (profileForm) {
    profileForm.addEventListener("submit", async event => {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const location = document.getElementById("location").value.trim();
        const profession = document.getElementById("profession").value.trim();
        const bio = document.getElementById("bio").value.trim();

        const skillsOffered = convertSkills(
            document.getElementById("skillsOffered").value
        );

        const skillsWanted = convertSkills(
            document.getElementById("skillsWanted").value
        );

        if (!fullName || !location || !bio) {
            alert("Please complete all required fields.");
            return;
        }

        if (!skillsOffered.length || !skillsWanted.length) {
            alert("Please enter at least one skill in both skill sections.");
            return;
        }

        try {
            const existingProfile = JSON.parse(
                localStorage.getItem("skillBridgeProfile") || "{}"
            );

            const profile = {
                fullName,
                location,
                profession,
                bio,
                skillsOffered,
                skillsWanted,
                profilePhoto: selectedPhoto
                    ? await compressImage(selectedPhoto)
                    : existingProfile.profilePhoto || "",
                createdAt: existingProfile.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            localStorage.setItem(
                "skillBridgeProfile",
                JSON.stringify(profile)
            );

            alert("Your profile has been saved successfully!");

            window.location.href = "my-profile.html";

        } catch (error) {
            console.error("Profile save error:", error);
            alert("Unable to save your profile. Try using a smaller image.");
        }
    });
}

loadExistingProfile();