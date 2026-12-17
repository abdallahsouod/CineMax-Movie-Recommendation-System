# 🎬 CineMax – Movie Recommendation System

CineMax is a full-stack movie website that allows users to explore movies, search for titles, view movie details, rate and review movies, manage personal movie lists, and discover recommendations.

## 🛠️ Technologies Used

- **Frontend:** React.js, Vite, HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **API:** RESTful API

## ✨ Main Features

- User registration and login.
- Browse and search movies.
- View detailed movie information.
- Rate and review movies.
- Manage favorites and watchlists.
- Get movie recommendations.
- User profile management.

## 📁 Project Structure

```text
CineMax/
├── BackEnd/          # Node.js and Express backend
├── cinemax-react/    # React frontend
└── MoveDB/
    └── SQL/          # Database schema, cleaning and loading scripts
```

## ⚙️ Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/abdallahsouod/CineMax-Movie-Recommendation-System.git
cd CineMax-Movie-Recommendation-System
```

### 2. Backend Setup

```bash
cd BackEnd
npm install
```

Create a `.env` file based on `.env.example` and configure your database connection and JWT settings.

Start the backend:

```bash
npm run dev
```

### 3. Database Setup

- Create a MySQL database named `moviedb`.
- Run the SQL scripts in `MoveDB/SQL/` in the appropriate order.
- Configure your database credentials in the backend `.env` file.

### 4. Frontend Setup

Open a new terminal:

```bash
cd cinemax-react
npm install
```

Create a `.env` file based on `.env.example`.

Start the frontend:

```bash
npm run dev
```

## 🔐 Environment Variables

The repository includes `.env.example` files as configuration templates.

Create your own `.env` files locally and fill in your database credentials and other required settings. Never upload real credentials or secret keys.

## 👨‍💻 Author

**Abdallah Souod**

GitHub: [abdallahsouod](https://github.com/abdallahsouod)