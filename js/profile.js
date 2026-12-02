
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

const profileForm = document.getElementById("profileForm");
const profilePhoto = document.getElementById("profilePhoto");
const photoPreview = document.getElementById("photoPreview");

let selectedPhoto = "";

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

        reader.readAsDataURL(file);
    });
}

function convertSkills(value) {
    return value
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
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
            context.drawImage(image, 0, 0, width, height);

            resolve(canvas.toDataURL("image/jpeg", 0.75));
        };

        image.onerror = () => reject(new Error("Image could not be processed."));
        image.src = imageData;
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

        if (skillsOffered.length === 0 || skillsWanted.length === 0) {
            alert("Please enter at least one skill in both skill sections.");
            return;
        }

        try {
            const profile = {
                fullName,
                location,
                profession,
                bio,
                skillsOffered,
                skillsWanted,
                profilePhoto: selectedPhoto
                    ? await compressImage(selectedPhoto)
                    : "",
                createdAt: new Date().toISOString()
            };

            localStorage.setItem(
                "skillBridgeProfile",
                JSON.stringify(profile)
            );

            alert("Your SkillBridge profile has been created successfully!");

            console.log("Saved profile:", profile);

            profileForm.reset();
            selectedPhoto = "";

            photoPreview.innerHTML = `
                <i class="fa-solid fa-user"></i>
            `;

        } catch (error) {
            console.error("Profile saving failed:", error);
            alert("Unable to save your profile. Try using a smaller image.");
        }
    });
}
