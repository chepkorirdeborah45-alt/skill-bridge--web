
const loginForm = document.getElementById("loginForm");
const formMessage = document.getElementById("formMessage");

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Please enter your email and password.", "error");
        return;
    }

    const users = JSON.parse(localStorage.getItem("skillBridgeUsers")) || [];

    const existingUser = users.find((user) => {
        return user.email === email && user.password === password;
    });

    if (!existingUser) {
        showMessage("Incorrect email or password.", "error");
        return;
    }
const currentUser = {
    id: existingUser.id,
    fullName: existingUser.fullName,
    email: existingUser.email
};

localStorage.setItem(
    "skillBridgeCurrentUser",
    JSON.stringify(currentUser)
);

// Load this user's personal profile
let profile = JSON.parse(
    localStorage.getItem(`skillBridgeProfile_${existingUser.id}`)
);

if (!profile) {
    profile = {
        fullName: existingUser.fullName,
        email: existingUser.email,
        profession: "",
        location: "",
        bio: "",
        skillsOffered: [],
        skillsWanted: [],
        profilePhoto: "",
        createdAt: new Date().toISOString()
    };

    localStorage.setItem(
        `skillBridgeProfile_${existingUser.id}`,
        JSON.stringify(profile)
    );
}

// Make the selected user's profile available to the dashboard
localStorage.setItem("skillBridgeProfile", JSON.stringify(profile));

showMessage("Login successful! Redirecting...", "success");

setTimeout(() => {
    window.location.href = "dashboard.html";
}, 1000);
    
});

function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}
