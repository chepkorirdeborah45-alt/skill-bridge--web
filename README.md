
# SkillBridge — Learn Together. Grow Together.

SkillBridge is an interactive skill exchange platform that connects people who want to share their knowledge and learn new skills from one another.

The platform creates a community where everyone has something valuable to teach and something new to learn.

Instead of paying for every learning opportunity, members can exchange skills, connect with learning partners and grow together.

## About the Project

SkillBridge was developed to make knowledge sharing more accessible by allowing people with different abilities, experiences and interests to learn from one another.

Whether someone knows web development, graphic design, photography, cooking, baking, tailoring or another practical skill, they can share their knowledge while discovering opportunities to learn something new.

## Features

### User Authentication
- User registration and login.
- Account management.
- LocalStorage-based authentication demonstration.

### User Profiles
- Create and manage personal profiles.
- Add profile pictures.
- Update personal information.
- Add skills offered and skills wanted.
- Delete accounts.

### Explore Skills
- Browse available skills.
- Discover different learning opportunities.
- Explore members with different abilities.

### Skill Matching
- Discover potential learning partners.
- Identify complementary skills.
- Find opportunities for mutual skill exchange.

### Exchange Requests
- Send exchange requests.
- Accept or reject incoming requests.
- Cancel outgoing requests.
- Manage active exchanges.
- Mark exchanges as completed.
- Remove exchanges from the personal dashboard.

### Dashboard
- View account information.
- Manage exchange requests.
- Track active and completed exchanges.
- View dashboard statistics.
- Manage learning sessions.

### Messaging
- Communicate with accepted exchange partners.
- Send and receive messages.
- Reply to messages.
- Copy, forward and edit messages.
- Delete individual messages.
- Clear or delete conversations for your account.

### Learning Sessions
- Schedule learning sessions.
- Reschedule sessions.
- Mark sessions as completed.
- Cancel scheduled sessions.

### Notifications
- Receive notifications for new exchange requests.
- Get notified when requests are accepted or rejected.
- Mark individual notifications as read.
- Mark all notifications as read.
- Track unread notifications.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage
- Font Awesome
- Google Fonts

No frontend frameworks or libraries such as React or Bootstrap are used.

## Project Structure

```text
skillbridge/
│
├── index.html
├── explore.html
├── matches.html
├── dashboard.html
├── login.html
├── register.html
├── chat.html
│
├── css/
│   ├── style.css
│   ├── explore.css
│   ├── matches.css
│   ├── dashboard.css
│   ├── chat.css
│   └── other page stylesheets
│
├── js/
│   ├── main.js
│   ├── explore.js
│   ├── matches.js
│   ├── dashboard.js
│   ├── login.js
│   ├── register.js
│   ├── chat.js
│   └── notifications.js
│
└── images/
```

## Getting Started

### Prerequisites

You need:

- A web browser.
- Visual Studio Code (recommended).
- Live Server extension for Visual Studio Code (recommended).

### Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project folder in Visual Studio Code.

3. Install the Live Server extension if you do not already have it.

4. Right-click `index.html`.

5. Select **Open with Live Server**.

6. Explore the platform in your browser.

## How SkillBridge Works

1. **Create Your Profile:** Register and introduce yourself by adding the skills you can teach and the skills you want to learn.

2. **Explore Members:** Browse other members and discover their skills.

3. **Find Your Match:** Connect with people whose skills complement your learning goals.

4. **Exchange Knowledge:** Send exchange requests, communicate with your learning partner and arrange learning sessions.

## Data Storage

This version of SkillBridge uses browser LocalStorage to demonstrate data persistence.

User accounts, profiles, exchange requests, messages, sessions and notifications are stored locally in the browser.

**Important:** This is a frontend demonstration. LocalStorage is not secure authentication or a production database. Data is browser-specific and should not be used for storing sensitive information.

## Future Improvements

Potential future development includes:

- Backend integration.
- Secure authentication.
- Database integration.
- Real-time messaging.
- Cloud-based profile image storage.
- Deployment for public access.

## Project Goals

SkillBridge demonstrates practical frontend development skills, including:

- DOM manipulation.
- JavaScript event handling.
- Data management using LocalStorage.
- Dynamic content rendering.
- Form validation.
- Responsive web design.
- CRUD operations.
- User interface and experience design.
- Managing relationships between users and exchange requests.

## Author

Developed as a Software Engineering learning and portfolio project.

## License

This project is available for educational and portfolio purposes.
