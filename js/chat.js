
document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";
    const USERS_KEY = "skillBridgeUsers";
    const REQUESTS_KEY = "skillBridgeRequests";
    const MESSAGES_KEY = "skillBridgeMessages";
    const PRESENCE_KEY = "skillBridgePresence";

    const currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));

    const conversationList = document.getElementById("conversationList");
    const conversationCount = document.getElementById("conversationCount");
    const conversationSearch = document.getElementById("conversationSearch");
    const chatContent = document.getElementById("chatContent");
    const chatEmptyState = document.getElementById("chatEmptyState");
    const partnerNameElement = document.getElementById("partnerName");
    const partnerAvatar = document.getElementById("partnerAvatar");
    const partnerStatus = document.getElementById("partnerStatus");
    const chatMessages = document.getElementById("chatMessages");
    const chatForm = document.getElementById("chatForm");
    const messageInput = document.getElementById("messageInput");

    let selectedRequestId = null;
    let selectedPartner = null;
    let presenceTimer = null;

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    function getData(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch (error) {
            console.error(`Could not read ${key}:`, error);
            return fallback;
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

    function getUsers() {
        return getData(USERS_KEY, []);
    }

    function getRequests() {
        return getData(REQUESTS_KEY, []);
    }

    function getMessages() {
        const allMessages = getData(MESSAGES_KEY, {});
        return allMessages[selectedRequestId] || [];
    }

    function getProfiles(userId) {
        return getData(`skillBridgeProfile_${userId}`, {});
    }

    function getPartner(request) {
        const isSender = String(request.senderId) === String(currentUser.id);
        const partnerId = isSender ? request.recipientId : request.senderId;

        const partner = getUsers().find(user =>
            String(user.id) === String(partnerId)
        );

        if (!partner) return null;

        const profile = getProfiles(partnerId);

        return {
            id: partnerId,
            name: profile.fullName || partner.fullName ||
                (isSender ? request.recipientName : request.senderName) ||
                "SkillBridge Member",
            photo: profile.profilePhoto || "",
            requestId: String(request.id)
        };
    }

    function getAcceptedConversations() {
        return getRequests()
            .filter(request =>
                request.status === "accepted" &&
                (
                    String(request.senderId) === String(currentUser.id) ||
                    String(request.recipientId) === String(currentUser.id)
                )
            )
            .map(request => {
                const partner = getPartner(request);
                return partner ? { request, partner } : null;
            })
            .filter(Boolean);
    }

    function getPresence() {
        return getData(PRESENCE_KEY, {});
    }

    function updatePresence() {
        const presence = getPresence();

        presence[currentUser.id] = {
            lastActiveAt: Date.now(),
            online: true
        };

        localStorage.setItem(PRESENCE_KEY, JSON.stringify(presence));
    }

    function markOffline() {
        const presence = getPresence();

        if (presence[currentUser.id]) {
            presence[currentUser.id].online = false;
            presence[currentUser.id].lastActiveAt = Date.now();
            localStorage.setItem(PRESENCE_KEY, JSON.stringify(presence));
        }
    }

    function isUserOnline(userId) {
        const userPresence = getPresence()[userId];

        return Boolean(
            userPresence &&
            userPresence.online &&
            Date.now() - userPresence.lastActiveAt < 45000
        );
    }

    function formatLastSeen(userId) {
        const userPresence = getPresence()[userId];

        if (!userPresence) return "Offline";

        const minutes = Math.floor(
            (Date.now() - userPresence.lastActiveAt) / 60000
        );

        if (minutes < 1) return "Active just now";
        if (minutes < 60) return `Active ${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;

        const hours = Math.floor(minutes / 60);

        if (hours < 24) {
            return `Active ${hours} ${hours === 1 ? "hour" : "hours"} ago`;
        }

        const days = Math.floor(hours / 24);

        return `Active ${days} ${days === 1 ? "day" : "days"} ago`;
    }

    function formatTime(date) {
        if (!date) return "";

        const messageDate = new Date(date);

        if (Number.isNaN(messageDate.getTime())) return "";

        return messageDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getLastMessage(requestId) {
        const messages = getData(MESSAGES_KEY, {});
        const conversation = messages[requestId] || [];

        return conversation[conversation.length - 1] || null;
    }

    function renderConversations() {
        const conversations = getAcceptedConversations();
        const searchTerm = conversationSearch.value.trim().toLowerCase();

        conversationCount.textContent = conversations.length;

        const filtered = conversations.filter(({ partner }) =>
            partner.name.toLowerCase().includes(searchTerm)
        );

        if (!filtered.length) {
            conversationList.innerHTML = `
                <div class="conversation-empty">
                    ${searchTerm
                        ? "No conversations match your search."
                        : "Your accepted skill exchanges will appear here."}
                </div>
            `;
            return;
        }

        conversationList.innerHTML = filtered.map(({ partner }) => {
            const lastMessage = getLastMessage(partner.requestId);
            const online = isUserOnline(partner.id);

            const preview = lastMessage
                ? lastMessage.text
                : "Start your skill exchange conversation";

            const avatar = partner.photo
                ? `<img src="${escapeHTML(partner.photo)}" alt="">`
                : escapeHTML(partner.name.charAt(0).toUpperCase());

            return `
                <div class="conversation-item ${selectedRequestId === partner.requestId ? "active" : ""}"
                     data-request-id="${escapeHTML(partner.requestId)}">

                    <div class="conversation-avatar">
                        ${avatar}
                        ${online ? '<span class="online-indicator"></span>' : ""}
                    </div>

                    <div class="conversation-details">
                        <h3>${escapeHTML(partner.name)}</h3>
                        <p>${escapeHTML(preview)}</p>
                    </div>

                    <span class="conversation-time">
                        ${lastMessage ? formatTime(lastMessage.createdAt) : ""}
                    </span>
                </div>
            `;
        }).join("");
    }

    function renderPartnerStatus() {
        if (!selectedPartner) return;

        const online = isUserOnline(selectedPartner.id);

        partnerStatus.textContent = online
            ? "Active now"
            : formatLastSeen(selectedPartner.id);

        partnerStatus.classList.toggle("online", online);

        let indicator = partnerAvatar.querySelector(".online-indicator");

        if (online && !indicator) {
            indicator = document.createElement("span");
            indicator.className = "online-indicator";
            partnerAvatar.appendChild(indicator);
        }

        if (!online && indicator) {
            indicator.remove();
        }
    }

    function markMessagesAsSeen() {
        if (!selectedRequestId || document.visibilityState !== "visible") return;

        const allMessages = getData(MESSAGES_KEY, {});
        const messages = allMessages[selectedRequestId] || [];

        let updated = false;

        messages.forEach(message => {
            if (
                String(message.receiverId) === String(currentUser.id) &&
                !message.seen
            ) {
                message.seen = true;
                message.seenAt = new Date().toISOString();
                updated = true;
            }
        });

        if (updated) {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));
        }
    }

    function renderMessages() {
        if (!selectedRequestId) return;

        const messages = getMessages();

        if (!messages.length) {
            chatMessages.innerHTML = `
                <div class="chat-welcome">
                    <i class="fa-regular fa-comments"></i>
                    <h3>Your learning conversation starts here.</h3>
                    <p>Introduce yourself and discuss how you would like to exchange skills.</p>
                </div>
            `;
            return;
        }

        chatMessages.innerHTML = messages.map(message => {
            const isOwnMessage =
                String(message.senderId) === String(currentUser.id);

            return `
                <div class="chat-message ${isOwnMessage ? "sent" : "received"}">
                    <p>${escapeHTML(message.text)}</p>

                    <div class="message-meta">
                        <small>${formatTime(message.createdAt)}</small>

                        ${isOwnMessage ? `
                            <span class="message-status">
                                ${message.seen ? "Seen" : "Sent"}
                            </span>
                        ` : ""}
                    </div>
                </div>
            `;
        }).join("");

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function saveMessage(message) {
        const allMessages = getData(MESSAGES_KEY, {});

        if (!allMessages[selectedRequestId]) {
            allMessages[selectedRequestId] = [];
        }

        allMessages[selectedRequestId].push(message);

        try {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));
            return true;
        } catch (error) {
            console.error("Could not save message:", error);
            alert("Unable to save your message.");
            return false;
        }
    }

    function selectConversation(requestId) {
        const conversation = getAcceptedConversations().find(({ partner }) =>
            partner.requestId === String(requestId)
        );

        if (!conversation) return;

        selectedRequestId = conversation.partner.requestId;
        selectedPartner = conversation.partner;

        chatEmptyState.hidden = true;
        chatContent.hidden = false;

        partnerNameElement.textContent = selectedPartner.name;

        partnerAvatar.innerHTML = selectedPartner.photo
            ? `<img src="${escapeHTML(selectedPartner.photo)}" alt="Partner profile picture">`
            : escapeHTML(selectedPartner.name.charAt(0).toUpperCase());

        renderPartnerStatus();
        markMessagesAsSeen();
        renderMessages();
        renderConversations();

        const url = new URL(window.location.href);
        url.searchParams.set("requestId", selectedRequestId);
        history.replaceState({}, "", url);

        messageInput.focus();
    }

    chatForm.addEventListener("submit", event => {
        event.preventDefault();

        const text = messageInput.value.trim();

        if (!text || !selectedPartner || !selectedRequestId) return;

        const message = {
            id: Date.now(),
            senderId: currentUser.id,
            receiverId: selectedPartner.id,
            text,
            seen: false,
            createdAt: new Date().toISOString()
        };

        if (saveMessage(message)) {
            messageInput.value = "";
            renderMessages();
            renderConversations();
        }
    });

    conversationList.addEventListener("click", event => {
        const item = event.target.closest(".conversation-item");

        if (item) {
            selectConversation(item.dataset.requestId);
        }
    });

    conversationSearch.addEventListener("input", renderConversations);

    updatePresence();

    presenceTimer = setInterval(() => {
        if (document.visibilityState === "visible") {
            updatePresence();
        }

        renderPartnerStatus();
        renderConversations();
    }, 15000);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            updatePresence();
            markMessagesAsSeen();
        } else {
            markOffline();
        }

        renderPartnerStatus();
        renderConversations();
    });

    window.addEventListener("beforeunload", () => {
        clearInterval(presenceTimer);
        markOffline();
    });

    window.addEventListener("storage", event => {
        if (event.key === MESSAGES_KEY) {
            markMessagesAsSeen();
            renderMessages();
            renderConversations();
        }

        if (event.key === PRESENCE_KEY) {
            renderPartnerStatus();
            renderConversations();
        }

        if (event.key === REQUESTS_KEY || event.key === USERS_KEY) {
            renderConversations();
        }
    });

    renderConversations();

    const requestedId = new URLSearchParams(window.location.search)
        .get("requestId");

    const conversations = getAcceptedConversations();

    const initialConversation = conversations.find(({ partner }) =>
        partner.requestId === requestedId
    ) || conversations[0];

    if (initialConversation) {
        selectConversation(initialConversation.partner.requestId);
    }
});
