# TechJobAdda – Job Portal & AI Resume Builder

A full-stack job portal and AI-powered resume builder built with **Spring Boot** (backend) and **React + Tailwind CSS** (frontend).

---

## Features

- **Job Listings**: Browse, search, and filter jobs.
- **User Authentication**: Register, login, and manage your profile.
- **Admin Dashboard**: Manage jobs, users, and resumes.
- **AI Resume Builder**: Create, preview, and download professional resumes.
- **PDF Resume Generation**: Download resumes as PDF.
- **Modern UI**: Responsive, clean design with Tailwind CSS.
- **REST API**: Secure endpoints with JWT authentication.
- **Docker Support**: Easy deployment with Docker.

---

## Folder Structure

```
jobportal/
│
├── src/                # Spring Boot backend
│   ├── main/
│   │   ├── java/com/jobportal/
│   │   │   ├── config/         # Security, JWT, CORS configs
│   │   │   ├── controller/     # REST controllers
│   │   │   ├── exception/      # Global exception handler
│   │   │   ├── model/          # JPA entities
│   │   │   ├── repository/     # Spring Data repositories
│   │   │   ├── service/        # Business logic & AI services
│   │   │   └── JobportalApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/jobportal/JobportalApplicationTests.java
│
├── frontend/           # React frontend
│   ├── components/     # UI components & templates
│   ├── pages/          # Page components (Home, Jobs, ResumeBuilder, etc.)
│   ├── public/         # Static assets
│   ├── services/       # API service layer
│   ├── src/            # Entry point, styles
│   ├── types/          # TypeScript types
│   ├── utils/          # Utility functions
│   ├── package.json    # Frontend dependencies
│   └── tailwind.config.js
│
├── Dockerfile          # Backend Dockerfile
└── README.md           # Project documentation
```

---

## Getting Started

### Prerequisites

- [Node.js & npm](https://nodejs.org/)
- [Java 17+](https://adoptium.net/)
- [Maven](https://maven.apache.org/)
- [Docker](https://www.docker.com/) (optional, for containerization)

---

### 1. Backend (Spring Boot)

**Run locally:**
```bash
cd src
mvn spring-boot:run
```
App runs at: [http://localhost:8080](http://localhost:8080)

**Run with Docker:**
```bash
docker build -t jobportal-backend .
docker run -p 8080:8080 jobportal-backend
```

---

### 2. Frontend (React)

**Run locally:**
```bash
cd frontend
npm install
npm run dev
```
App runs at: [http://localhost:5173](http://localhost:5173) (or as shown in terminal)

---

### 3. Deploy with Docker

- Backend: See Dockerfile in root.
- Frontend: For production, build with `npm run build` and serve with nginx or similar.

---

### 4. Deploy to Render.com

- Push your code to GitHub.
- Create a new Web Service on [Render.com](https://render.com/) using your Dockerfile.
- Set environment variables/secrets in Render dashboard.

---

## Environment Variables

Set sensitive keys (API keys, DB passwords) in your deployment environment, not in `application.properties` or `.env`.

---

## Customization

- **Resume Templates:** Edit files in `frontend/components/templates/` for custom designs.
- **Job Data:** Extend models and controllers in `src/main/java/com/jobportal/model/` and `controller/`.

---

## License

MIT

