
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
    let pendingReply = null;
    let longPressTimer = null;

    const CHAT_SETTINGS_KEY = `skillBridgeChatSettings_${currentUser?.id}`;

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    function getData(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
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

    function getChatSettings() {
        return getData(CHAT_SETTINGS_KEY, {
            deletedChats: {},
            hiddenMessages: {}
        });
    }

    function saveChatSettings(settings) {
        try {
            localStorage.setItem(CHAT_SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error("Could not save chat settings:", error);
            alert("Unable to update your chat settings.");
            return false;
        }
    }

    function getRawMessages(requestId) {
        const allMessages = getData(MESSAGES_KEY, {});
        return allMessages[requestId] || [];
    }

    function getMessagesForMe(requestId) {
        const settings = getChatSettings();
        const hiddenIds = settings.hiddenMessages[requestId] || [];

        return getRawMessages(requestId).filter(message =>
            !hiddenIds.includes(String(message.id))
        );
    }

    function getMessages() {
        if (!selectedRequestId) return [];
        return getMessagesForMe(selectedRequestId);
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

    function isChatDeletedForMe(requestId) {
        const settings = getChatSettings();
        const deletedAt = settings.deletedChats[requestId];

        if (!deletedAt) return false;

        const messages = getRawMessages(requestId);
        const lastMessage = messages[messages.length - 1];

        if (!lastMessage) return true;

        return new Date(lastMessage.createdAt).getTime() <= deletedAt;
    }

    function getAcceptedConversations() {
        return getRequests()
            .filter(request =>
                request.status === "accepted" &&
                (
                    String(request.senderId) === String(currentUser.id) ||
                    String(request.recipientId) === String(currentUser.id)
                ) &&
                !isChatDeletedForMe(String(request.id))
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
        if (minutes < 60) {
            return `Active ${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
        }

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
        const messages = getMessagesForMe(requestId);
        return messages[messages.length - 1] || null;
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
        const messages = getMessages();

        let updated = false;

        messages.forEach(message => {
            if (
                String(message.receiverId) === String(currentUser.id) &&
                !message.seen
            ) {
                const originalMessage = (allMessages[selectedRequestId] || [])
                    .find(item => String(item.id) === String(message.id));

                if (originalMessage) {
                    originalMessage.seen = true;
                    originalMessage.seenAt = new Date().toISOString();
                    updated = true;
                }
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
                <div class="chat-message ${isOwnMessage ? "sent" : "received"}"
                     data-message-id="${escapeHTML(message.id)}">

                    ${message.forwarded
                        ? '<small class="forwarded-label">Forwarded</small>'
                        : ""}

                    ${message.replyTo ? `
                        <div class="message-reply-preview">
                            <small>Replying to ${escapeHTML(message.replyTo.senderName)}</small>
                            <p>${escapeHTML(message.replyTo.text)}</p>
                        </div>
                    ` : ""}

                    <p>${escapeHTML(message.text)}</p>

                    ${message.edited
                        ? '<small class="edited-label">Edited</small>'
                        : ""}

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

    function saveMessageToConversation(requestId, message) {
        const allMessages = getData(MESSAGES_KEY, {});

        if (!allMessages[requestId]) {
            allMessages[requestId] = [];
        }

        allMessages[requestId].push(message);

        try {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));
            return true;
        } catch (error) {
            console.error("Could not save message:", error);
            alert("Unable to save your message.");
            return false;
        }
    }

    function saveMessage(message) {
        return saveMessageToConversation(selectedRequestId, message);
    }

    function closeContextMenu() {
        document.getElementById("skillBridgeContextMenu")?.remove();
    }

    function showContextMenu(event, items) {
        event.preventDefault();
        closeContextMenu();

        const menu = document.createElement("div");
        menu.id = "skillBridgeContextMenu";
        menu.className = "skillbridge-context-menu";

        items.forEach(item => {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = item.label;

            if (item.danger) {
                button.classList.add("danger-action");
            }

            button.addEventListener("click", () => {
                closeContextMenu();
                item.action();
            });

            menu.appendChild(button);
        });

        document.body.appendChild(menu);

        const menuWidth = menu.offsetWidth;
        const menuHeight = menu.offsetHeight;

        menu.style.left = `${Math.max(10, Math.min(
            event.clientX,
            window.innerWidth - menuWidth - 10
        ))}px`;

        menu.style.top = `${Math.max(10, Math.min(
            event.clientY,
            window.innerHeight - menuHeight - 10
        ))}px`;
    }

    function replyToMessage(message) {
        const senderName = String(message.senderId) === String(currentUser.id)
            ? "You"
            : selectedPartner.name;

        pendingReply = {
            text: message.text,
            senderName
        };

        messageInput.placeholder = `Replying to ${senderName}...`;
        messageInput.focus();
    }

    function copyMessage(text) {
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text)
                .then(() => alert("Message copied."))
                .catch(() => alert("Could not copy this message."));
            return;
        }

        const textarea = document.createElement("textarea");
        textarea.value = text;

        document.body.appendChild(textarea);
        textarea.select();

        try {
            document.execCommand("copy");
            alert("Message copied.");
        } catch (error) {
            alert("Could not copy this message.");
        }

        textarea.remove();
    }

    function forwardMessage(messageId) {
        const message = getMessages().find(item =>
            String(item.id) === String(messageId)
        );

        if (!message) return;

        const conversations = getAcceptedConversations()
            .filter(({ partner }) => partner.requestId !== selectedRequestId);

        if (!conversations.length) {
            alert("You need another accepted conversation to forward this message.");
            return;
        }

        const options = conversations.map(({ partner }, index) =>
            `${index + 1}. ${partner.name}`
        ).join("\n");

        const choice = prompt(
            `Choose a conversation to forward this message to:\n\n${options}\n\nEnter the number:`
        );

        if (choice === null) return;

        const index = Number(choice) - 1;

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= conversations.length
        ) {
            alert("Please enter a valid conversation number.");
            return;
        }

        const partner = conversations[index].partner;

        const forwardedMessage = {
            id: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            senderId: currentUser.id,
            receiverId: partner.id,
            text: message.text,
            seen: false,
            forwarded: true,
            createdAt: new Date().toISOString()
        };

        if (saveMessageToConversation(partner.requestId, forwardedMessage)) {
            renderConversations();
            alert(`Message forwarded to ${partner.name}.`);
        }
    }

    function editMessage(messageId) {
        const allMessages = getData(MESSAGES_KEY, {});
        const messages = allMessages[selectedRequestId] || [];

        const message = messages.find(item =>
            String(item.id) === String(messageId)
        );

        if (
            !message ||
            String(message.senderId) !== String(currentUser.id)
        ) return;

        const updatedText = prompt("Edit your message:", message.text);

        if (updatedText === null || !updatedText.trim()) return;

        message.text = updatedText.trim();
        message.edited = true;
        message.editedAt = new Date().toISOString();

        try {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));
            renderMessages();
            renderConversations();
        } catch (error) {
            console.error("Could not edit message:", error);
            alert("Unable to edit this message.");
        }
    }

    function deleteMessageForMe(messageId) {
        const confirmed = confirm(
            "Delete this message from your account?"
        );

        if (!confirmed) return;

        const settings = getChatSettings();

        if (!settings.hiddenMessages[selectedRequestId]) {
            settings.hiddenMessages[selectedRequestId] = [];
        }

        const hiddenIds = settings.hiddenMessages[selectedRequestId];

        if (!hiddenIds.includes(String(messageId))) {
            hiddenIds.push(String(messageId));
        }

        if (saveChatSettings(settings)) {
            renderMessages();
            renderConversations();
        }
    }

    function clearChatForMe(requestId) {
        const confirmed = confirm(
            "Clear all messages from this conversation on your account?"
        );

        if (!confirmed) return;

        const settings = getChatSettings();

        settings.hiddenMessages[requestId] = [
            ...new Set([
                ...(settings.hiddenMessages[requestId] || []),
                ...getRawMessages(requestId).map(message => String(message.id))
            ])
        ];

        if (saveChatSettings(settings)) {
            if (selectedRequestId === requestId) {
                pendingReply = null;
                messageInput.placeholder = "Write a message...";
                renderMessages();
            }

            renderConversations();
        }
    }

    function deleteChatForMe(requestId) {
        const confirmed = confirm(
            "Delete this conversation from your account? The other participant will still have their messages."
        );

        if (!confirmed) return;

        const settings = getChatSettings();

        settings.deletedChats[requestId] = Date.now();

        if (!saveChatSettings(settings)) return;

        if (selectedRequestId === requestId) {
            selectedRequestId = null;
            selectedPartner = null;
            pendingReply = null;

            chatContent.hidden = true;
            chatEmptyState.hidden = false;
            chatMessages.innerHTML = "";
            messageInput.placeholder = "Write a message...";

            const url = new URL(window.location.href);
            url.searchParams.delete("requestId");
            history.replaceState({}, "", url);
        }

        renderConversations();
    }

    function handleMessageContextMenu(event) {
        const messageElement = event.target.closest(".chat-message");

        if (!messageElement) return;

        const message = getMessages().find(item =>
            String(item.id) === messageElement.dataset.messageId
        );

        if (!message) return;

        const isOwnMessage =
            String(message.senderId) === String(currentUser.id);

        const items = [
            {
                label: "Reply",
                action: () => replyToMessage(message)
            },
            {
                label: "Copy",
                action: () => copyMessage(message.text)
            },
            {
                label: "Forward",
                action: () => forwardMessage(message.id)
            }
        ];

        if (isOwnMessage) {
            items.push({
                label: "Edit",
                action: () => editMessage(message.id)
            });
        }

        items.push({
            label: "Delete",
            danger: true,
            action: () => deleteMessageForMe(message.id)
        });

        showContextMenu(event, items);
    }

    function handleConversationContextMenu(event) {
        const item = event.target.closest(".conversation-item");

        if (!item) return;

        const requestId = item.dataset.requestId;

        showContextMenu(event, [
            {
                label: "Clear Chat",
                action: () => clearChatForMe(requestId)
            },
            {
                label: "Delete Chat",
                danger: true,
                action: () => deleteChatForMe(requestId)
            }
        ]);
    }

    function addLongPressSupport(container, handler, selector) {
        container.addEventListener("touchstart", event => {
            const target = event.target.closest(selector);

            if (!target) return;

            const touch = event.touches[0];

            const position = {
                clientX: touch.clientX,
                clientY: touch.clientY,
                target
            };

            longPressTimer = setTimeout(() => {
                handler({
                    ...position,
                    preventDefault() {}
                });
            }, 550);
        }, { passive: true });

        ["touchend", "touchmove", "touchcancel"].forEach(type => {
            container.addEventListener(type, () => {
                clearTimeout(longPressTimer);
            });
        });
    }

    function selectConversation(requestId) {
        const conversation = getAcceptedConversations().find(({ partner }) =>
            partner.requestId === String(requestId)
        );

        if (!conversation) return;

        selectedRequestId = conversation.partner.requestId;
        selectedPartner = conversation.partner;
        pendingReply = null;

        chatEmptyState.hidden = true;
        chatContent.hidden = false;

        messageInput.placeholder = "Write a message...";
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
            id: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            senderId: currentUser.id,
            receiverId: selectedPartner.id,
            text,
            replyTo: pendingReply,
            seen: false,
            createdAt: new Date().toISOString()
        };

        if (saveMessage(message)) {
            messageInput.value = "";
            pendingReply = null;
            messageInput.placeholder = "Write a message...";

            const settings = getChatSettings();
            delete settings.deletedChats[selectedRequestId];
            saveChatSettings(settings);

            renderMessages();
            renderConversations();
        }
    });

    chatMessages.addEventListener("contextmenu", handleMessageContextMenu);

    conversationList.addEventListener(
        "contextmenu",
        handleConversationContextMenu
    );

    addLongPressSupport(
        chatMessages,
        handleMessageContextMenu,
        ".chat-message"
    );

    addLongPressSupport(
        conversationList,
        handleConversationContextMenu,
        ".conversation-item"
    );

    conversationList.addEventListener("click", event => {
        const item = event.target.closest(".conversation-item");

        if (item) {
            selectConversation(item.dataset.requestId);
        }
    });

    conversationSearch.addEventListener("input", renderConversations);

    document.addEventListener("click", event => {
        if (!event.target.closest(".skillbridge-context-menu")) {
            closeContextMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeContextMenu();
        }
    });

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

        if (event.key === CHAT_SETTINGS_KEY) {
            renderConversations();
            renderMessages();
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
