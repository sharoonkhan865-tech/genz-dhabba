# Genz Dhabba

A food delivery and smart pre-booking platform with 4 user roles: **Customer**, **Restaurant**, **Rider**, and **Admin**.

## Figma Prototype (Part A)
- [View Interactive Prototype (29 Screens)](https://www.figma.com/proto/23pbU346g8BlBZNc7VGHOo/Gen-Z-Dhabba?node-id=3-14&t=JIyaUmbalZvfdNrE-1)

## Live Demo
## Live Demo

- **Frontend (Vercel):** https://genz-dhabba.vercel.app
- **Backend API Health (Railway):** https://genz-dhabba-production.up.railway.app/api/health
- **Jira Board (GZD):** https://genz-dhabba.atlassian.net/jira/software/projects/GZD/boards/3
- **Slack Workspace (`Sre prject` — `#project-sre`):** https://join.slack.com/t/sreprject/shared_invite/zt-4lw5soxib-1PO8SlLzGKgrqpiJEsiCSQ


## Demo Credentials
All seeded demo accounts use the password:
- **Email:** `admin@genzdhabba.com`
- **Password:** `Demo123!`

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
- **Frontend:** React (Vite), React Router, Tailwind CSS (deployed on Vercel)
- **Backend:** Node.js, Express (deployed on Railway)
- **Database:** SQLite (`better-sqlite3`)
- **Auth & Email OTP:** JWT, `bcryptjs`, Brevo Transactional Email HTTP API
- **Tools:** GitHub, Jira, Slack

## Git Workflow
1. Sharoon pushes the base project structure and database connection to `main`.
2. Saad and Sabir work on their own feature branches (`feature/my-bookings` and `feature/menu-management`).
3. Completed work is merged into `main` through Pull Requests.

## Run Locally
1. Clone the repo:
   ```bash
   git clone [https://github.com/sharoonkhan865-tech/genz-dhabba.git](https://github.com/sharoonkhan865-tech/genz-dhabba.git)

