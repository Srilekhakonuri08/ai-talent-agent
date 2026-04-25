import React, { useState } from "react";
import "./App.css";

function App() {
  const [inputText, setInputText] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [minScore, setMinScore] = useState(0);
  const [onlyInterested, setOnlyInterested] = useState(false);
  const [sortOrder, setSortOrder] = useState("desc");

  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // 🔥 NEW: engagement response
  const [engagement, setEngagement] = useState(null);

  const findCandidates = async () => {
    if (!inputText.trim()) {
      setError("Please enter a job description");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8000/find-candidates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query: inputText })
      });

      const data = await response.json();
      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch candidates. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  const engageCandidate = async (candidate) => {
    try {
      const res = await fetch("http://localhost:8000/engage-candidate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: candidate.name,
          jd_text: inputText
        })
      });

      const data = await res.json();
      setEngagement(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") {
      findCandidates();
    }
  };

  const resetFilters = () => {
    setMinScore(0);
    setOnlyInterested(false);
    setSortOrder("desc");
  };

  const getColor = (score = 0) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  };

  const filteredResults = results
    .filter((c) => (c.matchScore ?? 0) >= minScore)
    .filter((c) =>
      onlyInterested ? c.response === "Interested" : true
    )
    .sort((a, b) =>
      sortOrder === "desc"
        ? b.matchScore - a.matchScore
        : a.matchScore - b.matchScore
    );

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>AI Talent Scouting Agent </h1>

      <textarea
        rows="5"
        cols="60"
        placeholder="Enter job description..."
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        onKeyDown={handleEnter}
      />

      <br /><br />

      <button onClick={findCandidates} disabled={loading}>
        {loading ? "Searching..." : "Find Candidates"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* FILTERS */}
      <div style={{ marginTop: "20px" }}>
        <h3>Filters & Sorting</h3>

        <label>
          Min Score: <b>{minScore}</b>
          <input
            type="range"
            min="0"
            max="100"
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
          />
        </label>

        <br />

        <label>
          <input
            type="checkbox"
            checked={onlyInterested}
            onChange={(e) => setOnlyInterested(e.target.checked)}
          />
          Show only Interested
        </label>

        <br />

        <label>
          Sort:
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="desc">High → Low</option>
            <option value="asc">Low → High</option>
          </select>
        </label>

        <br /><br />

        <button onClick={resetFilters}>Reset Filters</button>
      </div>

      <h2>Results ({filteredResults.length})</h2>

      {/* CARDS */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {filteredResults.length > 0 ? (
          filteredResults.map((candidate, index) => (
            <div
              key={index}
              onClick={() => {
                setSelectedCandidate(candidate);
                setEngagement(null);
              }}
              style={{
                cursor: "pointer",
                width: "300px",
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "15px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                backgroundColor: "#fff"
              }}
            >
              {index === 0 && (
                <div style={{ color: "gold", fontWeight: "bold" }}>
                  ⭐ Top Candidate
                </div>
              )}

              <h3>{candidate.name}</h3>

              <p>
                Match Score:{" "}
                <b style={{ color: getColor(candidate.matchScore) }}>
                  {candidate.matchScore ?? 0}
                </b>
              </p>

              <p>
                Skills:{" "}
                {(candidate.matchedSkills || []).join(", ") || "N/A"}
              </p>

              <p style={{ fontStyle: "italic", color: "#555" }}>
                {candidate.reason}
              </p>

              <p>Interest Score: {candidate.interestScore}</p>

              <p>
                Status:{" "}
                <span
                  style={{
                    color:
                      candidate.response === "Interested"
                        ? "green"
                        : "orange",
                    fontWeight: "bold"
                  }}
                >
                  {candidate.response}
                </span>
              </p>

              <div style={{ height: "8px", background: "#eee", borderRadius: "5px" }}>
                <div
                  style={{
                    width: `${candidate.matchScore ?? 0}%`,
                    height: "100%",
                    background: getColor(candidate.matchScore),
                    borderRadius: "5px"
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p>
            {loading
              ? "Loading..."
              : "No matching candidates. Try different job description."}
          </p>
        )}
      </div>

      {/* MODAL */}
      {selectedCandidate && (
        <div
          onClick={() => setSelectedCandidate(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              padding: "25px",
              borderRadius: "10px",
              width: "400px"
            }}
          >
            <h2>{selectedCandidate.name}</h2>

            <p><b>Match Score:</b> {selectedCandidate.matchScore}</p>
            <p><b>Reason:</b> {selectedCandidate.reason}</p>

            {/*  ENGAGE BUTTON */}
            <button onClick={() => engageCandidate(selectedCandidate)}>
              Engage Candidate
            </button>

            {/*  SHOW AI RESPONSE */}
            {engagement && (
              <div style={{ marginTop: "15px" }}>
                <p><b>AI Response:</b> {engagement.aiResponse}</p>
                <p><b>Interest Score:</b> {engagement.interestScore}</p>
              </div>
            )}

            <br />

            <button onClick={() => setSelectedCandidate(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;