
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

const profileContent = document.getElementById("profileContent");
const emptyProfile = document.getElementById("emptyProfile");

const displayName = document.getElementById("displayName");
const displayProfession = document.getElementById("displayProfession");
const displayLocation = document.getElementById("displayLocation");
const displayBio = document.getElementById("displayBio");

const displayPhoto = document.getElementById("displayPhoto");
const displaySkillsOffered = document.getElementById("displaySkillsOffered");
const displaySkillsWanted = document.getElementById("displaySkillsWanted");

function createSkillTags(skills, container) {
    container.innerHTML = "";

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
        emptyProfile.hidden = false;
        profileContent.hidden = true;
        return;
    }

    try {
        const profile = JSON.parse(savedProfile);

        displayName.textContent = profile.fullName || "Unnamed User";
        displayProfession.textContent = profile.profession || "SkillBridge Member";
        displayLocation.textContent = profile.location || "Location not provided";
        displayBio.textContent = profile.bio || "No biography added yet.";

        if (profile.profilePhoto) {
            displayPhoto.innerHTML = "";

            const image = document.createElement("img");
            image.src = profile.profilePhoto;
            image.alt = `${profile.fullName}'s profile picture`;

            displayPhoto.appendChild(image);
        }

        createSkillTags(
            Array.isArray(profile.skillsOffered) ? profile.skillsOffered : [],
            displaySkillsOffered
        );

        createSkillTags(
            Array.isArray(profile.skillsWanted) ? profile.skillsWanted : [],
            displaySkillsWanted
        );

        emptyProfile.hidden = true;
        profileContent.hidden = false;

    } catch (error) {
        console.error("Unable to load profile:", error);
        emptyProfile.hidden = false;
        profileContent.hidden = true;
    }
}

loadProfile();
