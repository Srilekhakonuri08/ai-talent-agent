from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
import re
import os
from sentence_transformers import SentenceTransformer, util


app = FastAPI()

# -----------------------------
# CORS
# -----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# LOAD MODEL
# -----------------------------
model = SentenceTransformer("all-MiniLM-L6-v2")

# -----------------------------
# LOAD CANDIDATES
# -----------------------------
file_path = os.path.join(os.path.dirname(__file__), "candidates.json")

def load_candidates():
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print("Error loading candidates.json:", e)
        return []

candidates_data = load_candidates()

# -----------------------------
# PRECOMPUTE EMBEDDINGS
# -----------------------------
candidate_embeddings = []

for c in candidates_data:
    text = f"""
    Skills: {', '.join(c.get('skills', []))}
    Experience: {c.get('experience', 0)} years
    Summary: {c.get('summary', '')}
    """
    emb = model.encode(text, convert_to_tensor=True)
    candidate_embeddings.append((c, emb))


@app.get("/")
def home():
    return {"message": "AI Backend is working "}


# -----------------------------
# JD PARSER
# -----------------------------
def parse_jd(jd_text):
    skills_list = ["React", "Node.js", "Python", "Django", "MongoDB", "JavaScript"]

    found_skills = [
        skill for skill in skills_list
        if skill.lower() in jd_text.lower()
    ]

    exp_match = re.search(r"(\d+)\s*years", jd_text)
    experience = int(exp_match.group(1)) if exp_match else 1

    return {
        "skills": found_skills,
        "experience": experience
    }


# -----------------------------
# FIND CANDIDATES API
# -----------------------------
@app.post("/find-candidates")
def find_candidates(data: dict):
    jd_text = data.get("query", "")

    jd_parsed = parse_jd(jd_text)
    jd_skills = jd_parsed["skills"]

    jd_embedding = model.encode(jd_text, convert_to_tensor=True)

    results = []

    for candidate, cand_embedding in candidate_embeddings:

        score = util.cos_sim(jd_embedding, cand_embedding).item()
        score = round(score * 100, 2)

        matched_skills = list(
            set(candidate.get("skills", [])) & set(jd_skills)
        )

        if "React" in matched_skills and "Node.js" in matched_skills:
            reason = "Strong full-stack developer (React + Node.js)"
        elif "Python" in matched_skills and "Django" in matched_skills:
            reason = "Strong backend developer (Python + Django)"
        elif len(matched_skills) >= 2:
            reason = "Good skill match with JD"
        else:
            reason = "Partial match"

        if score >= 85:
            status = "Highly Interested"
        elif score >= 70:
            status = "Interested"
        elif score >= 50:
            status = "Under Review"
        else:
            status = "Rejected"

        results.append({
            "name": candidate.get("name", "Unknown"),
            "matchScore": score,
            "matchedSkills": matched_skills,
            "reason": reason,
            "interestScore": round(score * 0.9, 2),
            "finalScore": round(score * 0.95, 2),
            "response": status
        })

    return sorted(results, key=lambda x: x["matchScore"], reverse=True)
# -----------------------------
# AI ENGAGEMENT API
# -----------------------------
@app.post("/engage-candidate")
def engage_candidate(data: dict):
    name = data.get("name", "")
    jd_text = data.get("jd_text", "")

    candidate = next(
        (c for c in candidates_data if c.get("name") == name),
        None
    )

    if not candidate:
        return {"error": "Candidate not found"}

    candidate_text = f"""
    Skills: {', '.join(candidate.get('skills', []))}
    Experience: {candidate.get('experience', 0)} years
    Summary: {candidate.get('summary', '')}
    """

    jd_embedding = model.encode(jd_text, convert_to_tensor=True)
    cand_embedding = model.encode(candidate_text, convert_to_tensor=True)

    score = util.cos_sim(jd_embedding, cand_embedding).item()
    score = round(score * 100, 2)

    # engagement logic
    if score > 80:
        response = "Hi, this role perfectly matches my experience. I'm very excited!"
        interest = 90
    elif score > 60:
        response = "This opportunity looks interesting. I’d like to know more."
        interest = 75
    else:
        response = "I'm not fully aligned, but I might consider it."
        interest = 55

    # personalization
    if "React" in jd_text:
        response += " I have experience in React."
    if "Python" in jd_text:
        response += " I also work with Python."

    return {
        "candidate": name,
        "matchScore": score,
        "aiResponse": response,
        "interestScore": interest,
        "finalScore": round((score * 0.7 + interest * 0.3), 2)
    }


# -----------------------------
# SMART MATCH API
# -----------------------------
@app.post("/smart-match")
def smart_match(data: dict):
    jd_text = data.get("jd_text", "")

    parsed = parse_jd(jd_text)
    jd_embedding = model.encode(jd_text, convert_to_tensor=True)

    results = []

    for candidate, cand_embedding in candidate_embeddings:

        score = util.cos_sim(jd_embedding, cand_embedding).item()
        score = round(score * 100, 2)

        results.append({
            "name": candidate.get("name", "Unknown"),
            "match_score": score,
            "matched_skills": list(
                set(candidate.get("skills", [])) & set(parsed["skills"])
            ),
            "summary": candidate.get("summary", "")
        })

    return {
        "parsed_jd": parsed,
        "candidates": sorted(results, key=lambda x: x["match_score"], reverse=True)
    }