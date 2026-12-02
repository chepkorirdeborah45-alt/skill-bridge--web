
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

const profileContent = document.getElementById("profileContent");
const emptyProfile = document.getElementById("emptyProfile");

function displaySkills(containerId, skills) {
    const container = document.getElementById(containerId);

    if (!container) return;

    container.innerHTML = "";

    if (!Array.isArray(skills)) return;

    skills.forEach(skill => {
        const tag = document.createElement("span");

        tag.classList.add("skill-tag");
        tag.textContent = skill;

        container.appendChild(tag);
    });
}

function loadProfile() {
    const savedProfile = localStorage.getItem("skillBridgeProfile");

    if (!savedProfile) {
        if (emptyProfile) emptyProfile.hidden = false;
        if (profileContent) profileContent.hidden = true;
        return;
    }

    try {
        const profile = JSON.parse(savedProfile);

        if (!profile || !profile.fullName) {
            throw new Error("Invalid profile information.");
        }

        document.getElementById("displayName").textContent =
            profile.fullName || "";

        document.getElementById("displayProfession").textContent =
            profile.profession || "";

        document.getElementById("displayLocation").textContent =
            profile.location || "";

        document.getElementById("displayBio").textContent =
            profile.bio || "";

        displaySkills("displaySkillsOffered", profile.skillsOffered);
        displaySkills("displaySkillsWanted", profile.skillsWanted);

        const displayPhoto = document.getElementById("displayPhoto");

        if (displayPhoto) {
            displayPhoto.innerHTML = "";

            if (profile.profilePhoto) {
                const image = document.createElement("img");

                image.src = profile.profilePhoto;
                image.alt = "Profile picture";

                displayPhoto.appendChild(image);
            } else {
                const icon = document.createElement("i");

                icon.className = "fa-solid fa-user";
                displayPhoto.appendChild(icon);
            }
        }

        if (profileContent) profileContent.hidden = false;
        if (emptyProfile) emptyProfile.hidden = true;

    } catch (error) {
        console.error("Unable to display profile:", error);

        if (profileContent) profileContent.hidden = true;
        if (emptyProfile) {
            emptyProfile.hidden = false;
            emptyProfile.querySelector("h2").textContent = "Unable to load profile";
            emptyProfile.querySelector("p").textContent =
                "There was a problem displaying your saved profile. Please try again.";
        }
    }
}

const deleteProfileBtn = document.getElementById("deleteProfileBtn");

if (deleteProfileBtn) {
    deleteProfileBtn.addEventListener("click", () => {
        const confirmed = confirm(
            "Are you sure you want to delete your SkillBridge profile? This action cannot be undone."
        );

        if (!confirmed) return;

        localStorage.removeItem("skillBridgeProfile");

        alert("Your profile has been deleted.");

        window.location.reload();
    });
}

loadProfile();
