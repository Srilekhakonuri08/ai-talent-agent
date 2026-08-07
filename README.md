# 🤖 AI Talent Scouting & Engagement Agent

An AI-powered recruitment assistant that intelligently matches candidates with job descriptions, explains why candidates match, and simulates candidate engagement.

---

## 🚀 Overview

AI Talent Scouting & Engagement Agent helps recruiters quickly identify the best candidates for a job description using AI-based semantic matching.

The application can:

- Parse job descriptions
- Identify required skills and experience
- Match candidates using semantic AI
- Calculate candidate match scores
- Identify matched skills
- Explain candidate matching reasons
- Simulate candidate engagement
- Rank candidates based on their scores
- Provide Smart Match results

---

## ✨ Features

### 🔍 Find Candidates

Enter a job description and the system analyzes all available candidates.

It provides:

- Candidate name
- Match Score
- Matched Skills
- Match Reason
- Interest Score
- Final Score
- Candidate Response Status

### 🤝 Candidate Engagement

The engagement API analyzes the candidate against the job description and generates an AI-style response based on the match.

### 🧠 Smart Match

Smart Match uses semantic similarity to identify the most suitable candidates for a job description.

### 📊 Explainable Results

The system provides:

- Matched skills
- Match score
- Reason for the match
- Candidate summary

---

## 🛠️ Tech Stack

### Frontend

- React.js
- JavaScript
- CSS
- Axios / Fetch API

### Backend

- Python
- FastAPI
- Uvicorn

### AI / Machine Learning

- Sentence Transformers
- `all-MiniLM-L6-v2`
- PyTorch
- Semantic Similarity

---

## 📁 Project Structure

```text
ai-talent-agent/
│
├── backend/
│   ├── main.py
│   ├── candidates.json
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md