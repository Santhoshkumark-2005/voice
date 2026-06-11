# Full-Stack AI Voice Assistant

A complete production-ready AI Voice Assistant with avatar selection, user recognition, and database integration.

## 🚀 Features
- **Avatar Selection**: Choose between Alex (Male) and Sophia (Female).
- **Voice Recognition**: Powered by the Web Speech API (STT).
- **User Recognition**: Automatic identification of returning users via MySQL.
- **Smart Registration**: Voice-guided onboarding for new users.
- **AI Conversations**: Integrated with OpenAI GPT-4o.
- **Voice Synthesis**: Assistant speaks back using the SpeechSynthesis API.
- **Premium UI**: Modern dark theme with glassmorphism and animations.

## 🛠️ Tech Stack
- **Frontend**: React.js, Tailwind CSS, Axios, Lucide React.
- **Backend**: Node.js, Express.js, MySQL (mysql2).
- **AI**: OpenAI API.

## ⚙️ Setup Instructions

### 1. Database Setup
- Create a MySQL database named `ai_assistant`.
- Run the SQL script located at `./database/schema.sql`.

### 2. Backend Setup
- Navigate to `/backend`.
- Create a `.env` file based on `.env.example`.
- Add your `OPENAI_API_KEY` and MySQL credentials.
- Run `npm install`.
- Start the server: `npm run start` (or `nodemon server.js`).

### 3. Frontend Setup
- Navigate to `/frontend`.
- Run `npm install`.
- Start the development server: `npm run dev`.

## 📂 Folder Structure
Follows the specific organizational pattern for scalable full-stack apps (Controllers, Models, Routes, Services).
