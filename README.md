# 👾 NEON TETRIS — Dual-Engine Arcade System

An S-Tier, retro-futuristic Neon Tetris game built using a hybrid, high-performance architecture. 

It features a dual-mode game loop that runs on a multithreaded **C++ WebSocket backend** locally for authoritative game ticking, and seamlessly falls back to a **fully-client-side TypeScript Engine** when deployed statically (like on Vercel or GitHub Pages).

---

## 🚀 Two Ways to Play

### 🌐 Mode A: Browser / Serverless Mode (Zero Setup!)
No terminals, no compilation! The React frontend contains a high-fidelity browser-based game engine written in TypeScript. 
1. **Deploy to Vercel or GitHub Pages** (see [Deployment](#-deployment) below).
2. Open the URL on your phone or laptop.
3. The game will detect the server is offline, display `🟡 Browser Mode`, and let you play instantly!

### 💻 Mode B: Local Arcade Engine (C++ Backend + React Frontend)
Run the game using the multithreaded C++ socket server. This mode utilizes high-frequency socket communication to handle movements, score ticking, and pieces authoritative logic.
1. Start the C++ Server:
   ```powershell
   cd backend
   mkdir build
   cd build
   cmake ..
   cmake --build .
   ./Debug/tetris_backend.exe
   ```
2. Start the Vite UI Server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173/` in your browser. The title bar will pulse `🟢 Arcade Server` indicating you are connected to the high-performance C++ backend.

---

## 🕹️ Controls Guide

| Key / Input | Action |
| :--- | :--- |
| ◄ / ► or **A** / **D** | Move Left / Right |
| ▲ or **W** | Rotate Piece Clockwise |
| ⌨️ **Z** Key | Rotate Piece Counter-Clockwise |
| ▼ or **S** | Soft Drop (Speed fall) |
| ⌨️ **Spacebar** | Hard Drop (Instant land & lock) |
| ⌨️ **P** Key | Pause / Resume game |

---

## ✨ Features & Aesthetics

* **Vibrant Retro Neon Design**: A gorgeous visual aesthetic featuring deep radial backdrops, floating pulsing glow rings, and responsive keyboard controls.
* **3D Glassmorphism Tiles**: Tetris blocks render with internal gloss-reflection shine vectors and custom outer drop-shadow glow states (`box-shadow` matched to piece neon color tones).
* **Authority Handshake**: The hook [useGameSocket.ts](frontend/src/hooks/useGameSocket.ts) continuously listens for the backend. If the backend is running, it hands off full tick authority to the C++ server. If connection is lost, it seamlessly hot-swaps to the browser loop without resetting your state!
* **Progressive Speed Curves**: Ticking speeds dynamically scale based on your line clearance milestones (Level multiplier formula).
* **Subtle Visual Micro-Animations**: Glow grid dots, completed-row flashes, and responsive modal transitions make the interface feel alive.

---

## 🛠️ System Architecture

```mermaid
graph TD
    A[React / Vite Web UI] -->|Key Inputs / WebSocket| B(Multithreaded C++ Server)
    B -->|Serialized Game State JSON| A
    A -->|Fallback: 1s Timeout| C{Arcade Engine Fallback}
    C -->|Backend Offline| D[Built-in Browser Engine TS]
    C -->|Backend Online| B
```

* **C++ Backend**: Written in C++20, using the `Crow` framework for ultra-low latency WebSockets and `nlohmann/json` for fast state serialization.
* **Frontend UI**: Built with React (TypeScript) and Vite for swift compilation. Styled with Tailwind CSS for glassmorphism panels.

---

## 📦 Deployment

This project is perfectly optimized for **Vercel** or **GitHub Pages**:

1. Go to **[Vercel](https://vercel.com/)** and import your Tetris repository.
2. In the setup settings, change the **Root Directory** to `frontend`.
3. Vercel will auto-configure the build command to `npm run build` and output directory to `dist`.
4. Click **Deploy**! It will build instantly and give you a public URL.

---

*Handcrafted with ❤️ for S-Tier Arcade gaming.*
