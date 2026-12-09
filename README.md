# AI Dictaphone

AI Dictaphone is a local web application for audio transcription, developed as part of my Bachelor's thesis in Information Technology at Palacký University Olomouc.

The application uses OpenAI's Whisper speech recognition model to convert audio recordings into text, automatically detect spoken languages, and generate timestamped transcription segments.

The project is currently under active development.

## Tech Stack

**Frontend:** React, JavaScript, Vite, HTML, CSS

**Backend:** Python, FastAPI, Pydantic

**Speech Recognition:** faster-whisper (Whisper)

**Tools:** Git, GitHub, uv

## Implemented Features

- Audio file upload (MP3, WAV, M4A) up to 25 MiB (about 26 MB)
- Backend checks for file type, size, and readable audio
- Speech-to-text transcription using faster-whisper
- Automatic language detection
- Full transcription with timestamped segments
- Built-in audio player with clickable timestamps
- Loading states, upload errors, and a message when no speech is recognized
- Light and dark themes with a saved preference
- Modular frontend and backend architecture
- REST API communication between React and FastAPI

Speech recognition runs locally using Whisper `small` on CPU with INT8.

## Running Locally

### Requirements

- Python 3.14.x
- [uv](https://docs.astral.sh/uv/)
- Node.js 24.x with npm

This setup was tested on macOS with Apple Silicon.

### Clone the Repository

```bash
git clone https://github.com/chipqp/ai-dictaphone.git
cd ai-dictaphone
```

### Backend

From the repository root, install the locked application dependencies and start FastAPI.

```bash
cd backend
uv sync --locked --no-dev
uv run --no-sync uvicorn app.main:app
```

FastAPI listens at `http://127.0.0.1:8000`. Check `GET /health` or open the [interactive API docs](http://127.0.0.1:8000/docs).

### Frontend

Open a second terminal in the repository root and start Vite.

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

Vite proxies `/api` requests to FastAPI on port `8000`. The first transcription may download the Whisper model from Hugging Face.

## Demo

Upload your own WAV, MP3, or M4A recording and click **Transcribe**. Click a timestamp to jump to that point in the recording.

## API

### POST `/transcription/`

Accepts an audio file as `multipart/form-data` using the field name `file`.

The JSON response contains `language`, `language_probability`, `text`, and `segments`. Each segment has `start` and `end` in seconds and a `text` field.

## ASR Evaluation

The preliminary benchmark compares three Whisper models on 30 short Czech FLEURS recordings. See the [ASR benchmark README](experiments/asr/README.md) for the setup, commands, and results.

## Next Steps

- TXT and SRT export
- Audio recording from the browser
- Optional LLM post-processing if time permits
