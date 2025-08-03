🎙️ AIHelper - Real-Time Voice Assistant
Powered by Gemini Live API

⚡ Tech Stack
Frontend: React, Web Audio API, WebSocket

Backend: Node.js, Express, Google Gemini Live API

Streaming: Real-time bi-directional audio via WebSocket

Environment: Cross-browser compatibility, low-latency response, seamless UX


📁 Project Structure
bash
Copy code
AIHelper/
├── new-frontend/         # React frontend for capturing & playing audio
├── server/         # Node.js backend handling audio and Gemini API

🚀 Getting Started
1. Clone the Repository
Copy code
git clone https://github.com/ManishMk1/AIHelper.git
cd AIHelper

2. Frontend Setup (React)
Copy code
cd new-frontend
npm install
npm run dev
App runs by default at: http://localhost:5173

3. Backend Setup (Node.js + Gemini API)
Copy code
cd server
npm install

Create a .env file in the server/ directory with your credentials:

env
Copy code
GEMINI_AI_MODEL=gemini-1.5-pro-latest
GOOGLE_API_KEY=your_google_api_key_here

Start the backend:

bash
Copy code
npm run dev
Server runs at: http://localhost:3000

🧠 How It Works
🎤 The React frontend captures your voice using the Web Audio API.

🔄 Audio is streamed live to the backend via WebSocket.

🧠 The backend streams it to Gemini Live API and listens in real time.

🔊 Gemini responds — and audio is streamed back to the user.

🛑 Users can interrupt the AI mid-response — just start speaking!

✨ Features
Real-time, conversational voice interface

Fast, low-latency interaction

Supports interruptions mid-response

Simple setup and modular codebase

Developer-friendly with environment configs

💡 Ideal for projects needing human-like voice conversations powered by AI streaming.
