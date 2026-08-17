# 🤖 AI Talent Scouting & Engagement Agent

An AI-powered recruitment assistant that intelligently matches candidates with job descriptions, explains why candidates match, ranks candidates, and simulates AI-powered candidate engagement.

---

## 🚀 Live Demo

🌐 **Live Application:** https://ai-talent-agent-frontend.onrender.com

⚡ **Backend API:**  
https://ai-talent-agent-2bgt.onrender.com

📚 **API Documentation:**  
https://ai-talent-agent-2bgt.onrender.com/docs

> The first request may take some time because the backend is hosted on a free Render instance and can spin down after inactivity.

---

## 📌 Overview

AI Talent Scouting & Engagement Agent helps recruiters quickly identify the best candidates for a job description using AI-based semantic matching.

The application analyzes a job description, identifies required skills and experience, compares it with candidate profiles, and produces explainable candidate recommendations.

### The application can:

- Parse job descriptions
- Identify required skills and experience
- Match candidates using semantic similarity
- Calculate candidate match scores
- Identify matched skills
- Explain candidate matching reasons
- Rank candidates based on scores
- Filter and sort candidates
- Identify candidate interest levels
- Generate candidate engagement responses
- Provide Smart Match recommendations

---

## ✨ Features

### 🔍 Find Candidates

Recruiters can enter a job description and find the most suitable candidates.

The system provides:

- Candidate Name
- Match Score
- Matched Skills
- Match Reason
- Interest Score
- Final Score
- Candidate Response Status

---

### 🧠 Smart Match

Smart Match uses semantic similarity to identify candidates whose experience and skills are most relevant to the job description.

It provides:

- Parsed job description
- Required experience
- Required skills
- Candidate ranking
- Match score
- Matched skills
- Candidate summary

---

### 🤝 Candidate Engagement

The Candidate Engagement feature analyzes the selected candidate against the job description and generates an AI-style candidate response.

It provides:

- AI-generated candidate response
- Interest Score
- Final Score
- Engagement result

---

### 📊 Explainable Results

The system doesn't only provide a score.

It also explains why a candidate matches the job by providing:

- Matched skills
- Match score
- Matching reason
- Candidate summary
- Interest score
- Final score

---

### 🎯 Filtering & Sorting

Recruiters can easily refine candidate results using:

- Minimum Match Score
- Interested Candidates Only
- High-to-Low sorting
- Low-to-High sorting
- Reset Filters

---

## 🛠️ Tech Stack

### Frontend

- React.js
- JavaScript
- CSS
- Fetch API
- HTML

### Backend

- Python
- FastAPI
- Uvicorn
- REST APIs

### AI / Machine Learning

- Sentence Transformers
- `all-MiniLM-L6-v2`
- PyTorch
- Semantic Similarity
- NLP-based matching

### Deployment

- Render
- GitHub

---

## 🏗️ Application Architecture

```text
                    ┌──────────────────────┐
                    │      Recruiter       │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │    React Frontend    │
                    │       Render         │
                    └──────────┬───────────┘
                               │
                    REST API Requests
                               │
                               ▼
                    ┌──────────────────────┐
                    │    FastAPI Backend   │
                    │       Render         │
                    └──────────┬───────────┘
                               │
                 ┌─────────────┼─────────────┐
                 │             │             │
                 ▼             ▼             ▼
          Candidate Data   NLP Matching   Engagement
          candidates.json  Sentence       AI Response
                           Transformers
                               │
                               ▼
                         Match Results