# 🎮 How to Run Tetris (Windows + Visual Studio)

Follow these steps to get the game running. You will need **two separate terminal windows** open at the same time.

---

## 🖥️ Step 1: Start the Backend (C++ Server)
The backend handles all the game logic, scoring, and piece movement.

1. Open **PowerShell**.
2. Run these commands:
   ```powershell
   cd "C:\Code\tetris\backend"
   if (Test-Path build) { Remove-Item -Recurse -Force build }
   mkdir build
   cd build
   cmake ..
   cmake --build .
   ./Debug/tetris_backend.exe
   ```
   *(Note: If the server is running, you will see a message like "Server started on port 8080". **Keep this window open!**)*

---

## 🌐 Step 2: Start the Frontend (React UI)
The frontend is the visual interface you play with in your browser.

1. Open a **second PowerShell window**.
2. Run these commands:
   ```powershell
   cd "C:\Code\tetris\frontend"
   npm install
   npm run dev
   ```
3. Look for the line that says `Local: http://localhost:5173/`.
4. **Ctrl + Click** that link or copy it into your browser.

---

## 🕹️ Step 3: Controls
Once the game loads in your browser, use these keys:

| Key | Action |
| :--- | :--- |
| ⬅️ **Left Arrow** | Move Piece Left |
| ➡️ **Right Arrow** | Move Piece Right |
| ⬆️ **Up Arrow** | Rotate Clockwise |
| ⬇️ **Down Arrow** | Soft Drop (Fast fall) |
| ⌨️ **Spacebar** | Hard Drop (Instant fall) |
| ⌨️ **Z Key** | Rotate Counter-Clockwise |

---

## 🛠️ Troubleshooting

### "Connecting to server..." screen
If the browser shows this, the **Backend (Step 1)** is not running. Go back to the first terminal and make sure `tetris_backend.exe` is active.

### "cmake is not recognized"
Make sure you have installed **CMake** and added it to your system **PATH**. Restart your terminal after installation.

### "CMAKE_CXX_COMPILER not set"
This means you don't have the C++ compiler. Ensure you installed **Visual Studio Community** with the **"Desktop development with C++"** workload checked.
