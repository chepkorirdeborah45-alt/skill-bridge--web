
document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_USER_KEY = "skillBridgeCurrentUser";

    const notificationBell = document.getElementById("notificationBell");
    const notificationPanel = document.getElementById("notificationPanel");
    const notificationBadge = document.getElementById("notificationBadge");
    const notificationList = document.getElementById("notificationList");
    const notificationSummary = document.getElementById("notificationSummary");
    const notificationEmpty = document.getElementById("notificationEmpty");
    const markAllReadBtn = document.getElementById("markAllReadBtn");

    const currentUser = JSON.parse(
        localStorage.getItem(CURRENT_USER_KEY) || "null"
    );

    if (!currentUser || !currentUser.id) return;

    const NOTIFICATIONS_KEY = `skillBridgeNotifications_${currentUser.id}`;

    function getNotifications() {
        try {
            const notifications = JSON.parse(
                localStorage.getItem(NOTIFICATIONS_KEY)
            );

            return Array.isArray(notifications) ? notifications : [];
        } catch (error) {
            console.error("Could not load notifications:", error);
            return [];
        }
    }

    function saveNotifications(notifications) {
        localStorage.setItem(
            NOTIFICATIONS_KEY,
            JSON.stringify(notifications)
        );
    }

    function formatNotificationDate(date) {
        const notificationDate = new Date(date);

        if (Number.isNaN(notificationDate.getTime())) {
            return "Recently";
        }

        const now = new Date();
        const difference = now - notificationDate;

        const minutes = Math.floor(difference / 60000);
        const hours = Math.floor(difference / 3600000);
        const days = Math.floor(difference / 86400000);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;

        return notificationDate.toLocaleDateString();
    }

    function getNotificationIcon(type) {
        const icons = {
            request: "fa-paper-plane",
            accepted: "fa-circle-check",
            rejected: "fa-circle-xmark",
            session: "fa-calendar-check",
            rescheduled: "fa-calendar-days",
            cancelled: "fa-calendar-xmark",
            completed: "fa-graduation-cap",
            message: "fa-comment"
        };

        return icons[type] || "fa-bell";
    }

    function updateNotificationBadge(notifications) {
        const unreadCount = notifications.filter(
            notification => !notification.read
        ).length;

        notificationBadge.textContent =
            unreadCount > 99 ? "99+" : unreadCount;

        notificationBadge.style.display =
            unreadCount > 0 ? "flex" : "none";

        notificationSummary.textContent = unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
            : "You are all caught up.";

        markAllReadBtn.disabled = unreadCount === 0;
    }

    function renderNotifications() {
        const notifications = getNotifications();

        notificationList.innerHTML = "";

        updateNotificationBadge(notifications);

        if (notifications.length === 0) {
            notificationList.appendChild(notificationEmpty);
            notificationEmpty.style.display = "block";
            return;
        }

        notificationEmpty.style.display = "none";

        notifications.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        notifications.forEach(notification => {
            const item = document.createElement("div");

            item.className = `notification-item ${
                notification.read ? "read" : "unread"
            }`;

            item.dataset.id = notification.id;
            item.setAttribute("role", "button");
            item.setAttribute("tabindex", "0");

            const icon = document.createElement("div");
            icon.className = "notification-icon";

            const iconElement = document.createElement("i");
            iconElement.className =
                `fa-solid ${getNotificationIcon(notification.type)}`;

            icon.appendChild(iconElement);

            const details = document.createElement("div");
            details.className = "notification-details";

            const title = document.createElement("h4");
            title.textContent = notification.title;

            const message = document.createElement("p");
            message.textContent = notification.message;

            const date = document.createElement("small");
            date.textContent = formatNotificationDate(notification.createdAt);

            details.append(title, message, date);
            item.append(icon, details);

            if (!notification.read) {
                const unreadDot = document.createElement("span");
                unreadDot.className = "notification-unread-dot";
                item.appendChild(unreadDot);
            }

            item.addEventListener("click", () => {
                markAsRead(notification.id);

                if (notification.link) {
                    window.location.href = notification.link;
                }
            });

            item.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    item.click();
                }
            });

            notificationList.appendChild(item);
        });
    }

    function markAsRead(notificationId) {
        const notifications = getNotifications();

        const updatedNotifications = notifications.map(notification =>
            notification.id === notificationId
                ? { ...notification, read: true }
                : notification
        );

        saveNotifications(updatedNotifications);
        renderNotifications();
    }

    function markAllAsRead() {
        const notifications = getNotifications();

        const updatedNotifications = notifications.map(notification => ({
            ...notification,
            read: true
        }));

        saveNotifications(updatedNotifications);
        renderNotifications();
    }

    function addNotification(notification) {
        if (!notification || !notification.title || !notification.message) {
            return;
        }

        const notifications = getNotifications();

        const newNotification = {
            id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title: notification.title,
            message: notification.message,
            type: notification.type || "general",
            link: notification.link || "",
            read: false,
            createdAt: new Date().toISOString()
        };

        notifications.unshift(newNotification);

        saveNotifications(notifications);
        renderNotifications();
    }

    function toggleNotificationPanel() {
        const isOpen = !notificationPanel.hidden;

        notificationPanel.hidden = isOpen;
        notificationBell.setAttribute("aria-expanded", String(!isOpen));
    }

    notificationBell.addEventListener("click", event => {
        event.stopPropagation();
        toggleNotificationPanel();
    });

    notificationPanel.addEventListener("click", event => {
        event.stopPropagation();
    });

    markAllReadBtn.addEventListener("click", markAllAsRead);

    document.addEventListener("click", () => {
        notificationPanel.hidden = true;
        notificationBell.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            notificationPanel.hidden = true;
            notificationBell.setAttribute("aria-expanded", "false");
        }
    });

    window.addEventListener("storage", event => {
        if (event.key === NOTIFICATIONS_KEY) {
            renderNotifications();
        }
    });

    window.SkillBridgeNotifications = {
        add: addNotification,
        markAsRead,
        markAllAsRead,
        refresh: renderNotifications
    };

    renderNotifications();
});
