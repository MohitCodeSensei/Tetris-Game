# 🎮 Neon Tetris - Running Status & Guide

Both the C++ backend and the React frontend are successfully running in the background.

## 🟢 Current Running Status

| Service | Address | Port | Status | Command Run |
| :--- | :--- | :--- | :--- | :--- |
| **Backend (C++)** | `http://localhost:8080` | `8080` (WebSocket) | 🟢 **Active** | `.\build\Debug\tetris_backend.exe` |
| **Frontend (React)** | `http://localhost:5173` | `5173` | 🟢 **Active** | `npm run dev` |

### 🔍 Verification Capture
A browser session successfully verified the websocket connection to the arcade server. Here is what the game UI looks like right now:

![Neon Tetris Gameplay](file:///C:/Code/tetris/gameplay.png)

---

## 🛠️ How to Stop the Servers
If you want to shut down the servers, you can close this session or stop the processes.
- The processes will automatically close when you terminate your agent workspace.

---

## 💻 Manual Steps to Run (If you ever need to restart them)
If you ever want to run the processes yourself in your own separate PowerShell terminals, follow these steps:

### 1️⃣ Start the C++ Backend Server
1. Open a **PowerShell** window.
2. Navigate to the backend directory and run the precompiled executable:
   ```powershell
   cd "C:\Code\tetris\backend"
   .\build\Debug\tetris_backend.exe
   ```
   *(You should see `Crow server is running at http://0.0.0.0:8080`)*

### 2️⃣ Start the React Frontend Server
1. Open a **second PowerShell** window.
2. Navigate to the frontend directory and start Vite:
   ```powershell
   cd "C:\Code\tetris\frontend"
   npm run dev
   ```
3. Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.
