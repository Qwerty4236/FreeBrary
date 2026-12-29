# FreeBrary

A simple web application for managing a library.

FreeBrary is a library management project developed using HTML, CSS and JavaScript. The application allows users to browse books, manage loans and access different features depending on their account type.

## Features

### Public area
- Home page presenting the application.
- Features and information pages.
- Login and signup pages.

### Member area
- Browse the available books.
- Search and explore the catalogue.
- View personal loans.
- Check the member dashboard.
- Manage personal settings.

### Admin area
- Add, edit and delete books.
- Manage library members.
- View and manage loans.
- Check library statistics through the dashboard.

## Technologies

- **HTML5** – Page structure.
- **CSS3** – Styling and layout.
- **JavaScript** – Application logic and navigation.
- **Vite** – Development environment.
- **LocalStorage** – Local data storage.
- **Chart.js** – Dashboard charts.
- **Anime.js** – Animations.
- **Lenis** – Smooth scrolling.

## Project structure

```text
FreeBrary/
├── assets/
├── css/
│   ├── base/
│   └── pages/
├── js/
│   ├── components/
│   ├── private/
│   │   ├── pages/
│   │   ├── app.js
│   │   └── router.js
│   ├── public/
│   ├── services/
│   └── utils/
├── pages/
│   ├── private/
│   └── public/
├── index.html
└── package.json
```

## Installation

Make sure you have Node.js and npm installed.

1. Clone the repository:

```bash
git clone https://github.com/Qwerty4236/FreeBrary.git
```

2. Open the project folder:

```bash
cd FreeBrary
```

3. Install the dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## Demo accounts

The project includes accounts for testing the different user roles.

| Role | Email | Password |
|---|---|---|
| Admin | admin@app.com | admin123 |
| Member | user@app.com | user123 |

These are demonstration accounts, not production credentials.

## Data storage

The current version uses the browser's LocalStorage to save application data, including books, users, loans and settings.

This makes it possible to test the application without setting up a database. However, the data is stored locally in the browser and is not shared between different users or devices.

## Notes

This project is developed for educational purposes. Authentication and data storage are currently handled on the client side, so the application is not intended for production use.

### Use of Artificial Intelligence

Artificial Intelligence tools, particularly ChatGPT, were used as supporting tools during the development of FreeBrary.

Their use was limited to specific tasks, such as:
- Getting assistance with certain CSS elements and design adjustments.
- Understanding and troubleshooting parts of the code.
- Exploring possible solutions and improving existing implementations.
- Assisting with the preparation and organization of the project documentation.

However, the project was primarily developed through my own work, including its architecture, organization, implementation of features, and integration of its different components.

AI-generated suggestions were treated as assistance rather than finished solutions, and the code was reviewed, adapted, and integrated into the project.

---

**FreeBrary — Library management made simple.**