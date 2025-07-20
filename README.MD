# Match-Me Application

Welcome to **Match-Me**, a simple chat application with user-to-user messaging and AI-powered bots! This guide will walk you through every step—from installing prerequisites to running the frontend and backend. Even a kid can follow along.

---

## Table of Contents
1. Prerequisites
2. Clone the Repository
3. Setup the Database (PostgreSQL + PostGIS)
4. Run the Backend
5. Run the Frontend
6. Optional: AI Bot with Ollama
7. Using the Application
8. Testing Endpoints
9. Troubleshooting

---

## 1. Prerequisites
Make sure you have these installed on your computer:
- Git: https://git-scm.com/downloads
- Java 17 (or later) and Maven: https://adoptium.net/
- Node.js (v16 or later) and npm: https://nodejs.org/
- Docker Desktop: https://www.docker.com/products/docker-desktop
- PowerShell (built-in on Windows)

> **Optional but Recommended:**
- [Ollama](https://ollama.com/) for running the AI bot locally (instructions below).

---

## 2. Clone the Repository
Open PowerShell and run:
```powershell
cd "C:\Users\YourName\Documents"
git clone https://github.com/YOUR_ORG/match-me.git
cd match-me
```

---

## 3. Setup the Database (PostgreSQL + PostGIS)
We use Docker to spin up a Postgres database with PostGIS. Run:
```powershell
docker run -d --name matchme-db -p 5432:5432 \
  -e POSTGRES_USER=matchme \
  -e POSTGRES_PASSWORD=matchme \
  -e POSTGRES_DB=matchme \
  postgis/postgis:17-3.5
```
- Wait a few seconds, then check it’s running:
```powershell
docker ps
```
- Connect to the database and enable PostGIS:
```powershell
docker exec -it matchme-db psql -U matchme -d matchme
```
Inside the `psql` shell, type:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
\q
```

---

## 4. Run the Backend
1. In PowerShell, go to the backend folder:
```powershell
cd backend
```
2. Start the Spring Boot server:
```powershell
.\mvnw.cmd spring-boot:run
```
3. You should see logs indicating the server started on port **8080**.

Tip: You can also use the included script:
```powershell
.\start_backend_simple.ps1
```

---

## 5. Run the Frontend
1. Open a new PowerShell window and go to the frontend folder:
```powershell
cd frontend
```
2. Install dependencies:
```powershell
npm install
```
3. Start the development server:
```powershell
npm run dev
```
4. Open your browser at `http://localhost:5173`.

---

## 6. Optional: AI Bot with Ollama
If you want to chat with our AI bot locally, follow these steps. This is optional but recommended:
1. Install Ollama by following instructions at https://ollama.com/download.
2. Clone or pull the Ollama models into your project:
```powershell
cd ollama
setup_ollama.bat
```
3. Start the Ollama service:
```powershell
.\start_ollama_service.bat
```
4. The AI endpoints will now use your local Ollama model.

---

## 7. Using the Application
1. In your browser, go to `http://localhost:5173`.
2. Register a new account or log in.
3. Click on **Connections** to find friends.
4. Click on a user to open the chat window.
5. To chat with a bot, go to **Create Profile** and select a bot username (e.g., `bot1`).

---

## 8. Testing Endpoints (Postman or Curl)
- **Get Chat History**:
```powershell
curl -H "Authorization: Bearer <TOKEN>" http://localhost:8080/chat/{otherUserId}
```
- **Send Message**:
```powershell
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" -d '{"receiverId":2, "content":"Hello"}' http://localhost:8080/chat/save
```
- **Get Bot Info**:
```powershell
curl http://localhost:8080/chat/bot-info/bot1
```

---

## 9. Troubleshooting
- If the backend can’t connect to the DB, ensure Docker container `matchme-db` is running and ports match.
- If frontend fails, delete `node_modules` and run `npm install` again.
- For permission errors, run PowerShell as Administrator.

Enjoy chatting! 🎉