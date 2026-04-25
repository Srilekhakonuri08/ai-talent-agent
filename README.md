# AI Talent Scouting & Engagement Agent 🚀

## Overview
This project is an AI-powered recruitment assistant that:
- Parses job descriptions
- Matches candidates using semantic AI
- Explains match reasoning
- Simulates candidate engagement
- Ranks candidates by Match Score & Interest Score

---

## Tech Stack
- Frontend: React.js
- Backend: FastAPI
- AI Model: SentenceTransformers (all-MiniLM-L6-v2)

---

## Features
- JD parsing (skills + experience)
- AI-based semantic matching
- Match Score + Interest Score
- Explainable results (reason + matched skills)
- Candidate engagement simulation
- Filters, sorting, UI cards

---

## Setup Instructions

### Backend
```bash
cd backend
venv\Scripts\activate
pip install -r requirements.txt
py -m uvicorn main:app --reload