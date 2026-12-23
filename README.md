# Genz Dhabba

A food delivery and smart pre-booking platform with 4 user roles: **Customer**, **Restaurant**, **Rider**, and **Admin**.

## Figma Prototype (Part A)
- [View Interactive Prototype (29 Screens)](https://www.figma.com/proto/23pbU346g8BlBZNc7VGHOo/Gen-Z-Dhabba?node-id=3-14&t=JIyaUmbalZvfdNrE-1)

## Live Demo
- **Website:** https://genz-dhabba.vercel.app
- **Jira Board:** *(In Progress)*

## Part A: Project Setup & Design
- **Figma Prototype:** 29 editable screens with interactive navigation across all 4 roles.
- **GitHub:** Repository setup, branch workflow, and collaborator access.
- **Jira:** Project board, epics, user stories, and task tracking.
- **Slack:** Workspace, channels, and team updates.

## Team Members & Responsibilities
| Member | Part A (Tools & Setup) | Part B (Functional Screen) | Database Table | Branch |
| :--- | :--- | :--- | :--- | :--- |
| **Sharoon Khan** | GitHub Repo, Figma Prototype | Sign Up / Login (with Role) | `users` | `main` / `feature/auth` |
| **Saad Zahid** | Jira (Project & Board) | My Bookings (Create, Read, Update Slot, Cancel) | `bookings` | `feature/my-bookings` |
| **Sabir Fareed** | Slack (Workspace & Channels) | Restaurant Menu Management (CRUD) | `menu_items` | `feature/menu-management` |

## Tech Stack
- **Design:** Figma
- **Frontend:** React (Vite), React Router, Tailwind CSS (hosted on Vercel)
- **Backend:** Node.js, Express *(in progress)*
- **Database:** SQLite (`better-sqlite3`) *(in progress)*
- **Auth:** JWT, `bcryptjs` *(in progress)*
- **Tools:** GitHub, Jira, Slack

## Git Workflow
1. Sharoon pushes the base project structure and database connection to `main`.
2. Saad and Sabir work on their own feature branches (`feature/my-bookings` and `feature/menu-management`).
3. Completed work is merged into `main` through Pull Requests.

## Run Locally
1. Clone the repo:
   git clone https://github.com/sharoonkhan865-tech/genz-dhabba.git
2. Run Frontend:
   cd client
   npm install
   npm run dev
3. Run Backend (in a separate terminal):
   cd server
   npm install
   Copy `.env.example` to `.env` and set a private `JWT_SECRET`.
   For email OTP delivery, set `EMAIL_USER` and a Gmail app password in `EMAIL_PASS`; without them, OTP codes are printed in the server console for local testing.
   npm run seed
   npm run dev

