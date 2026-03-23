# cesium-ai-poc (MERN + Cesium + Ollama Demo)

This project now includes a Cesium globe and a chat panel where Ollama interprets user text and returns map commands.

## Project Structure

```text
cesium-ai-poc/
  frontend/
    public/
    src/
      components/
      services/
  backend/
    src/
      config/
      controllers/
      middleware/
      routes/
      services/
```

## Setup

### 1) Start Ollama with DeepSeek

```bash
ollama pull deepseek-r1:latest
ollama run deepseek-r1:latest
```

### 2) Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

### 3) Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at `http://localhost:3000` and backend at `http://localhost:5000`.

## Environment Variables

Backend (`backend/.env`):

```env
PORT=5000
MONGO_URI=
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=deepseek-r1:latest
```

Frontend (`frontend/.env`):

```env
REACT_APP_CESIUM_ION_TOKEN=your_cesium_ion_token_here
```

## Implemented Feature

- Layout split: left 75% Cesium globe, right 25% chat panel.
- Supported commands:
  - `fly to jaipur`
  - `fly to delhi`
- Chat API route:
  - `POST /api/chat/command`
