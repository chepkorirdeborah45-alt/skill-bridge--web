
const registerForm = document.getElementById("registerForm");
const formMessage = document.getElementById("formMessage");

registerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!fullName || !email || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "error");
        return;
    }

    let users = [];

    try {
        users = JSON.parse(localStorage.getItem("skillBridgeUsers")) || [];
    } catch (error) {
        showMessage("Unable to access saved accounts.", "error");
        return;
    }

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        showMessage("An account with this email already exists.", "error");
        return;
    }

    const newUser = {
        id: Date.now(),
        fullName,
        email,
        password
    };

    const profile = {
        fullName,
        email,
        profession: "",
        location: "",
        bio: "",
        skillsOffered: [],
        skillsWanted: [],
        profilePhoto: "",
        createdAt: new Date().toISOString()
    };

    users.push(newUser);

    try {
        localStorage.setItem("skillBridgeUsers", JSON.stringify(users));
        localStorage.setItem(
            `skillBridgeProfile_${newUser.id}`,
            JSON.stringify(profile)
        );
    } catch (error) {
        showMessage("Could not save your account. Please try again.", "error");
        return;
    }

    showMessage("Registration successful! Please log in.", "success");

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1000);
});

function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}
