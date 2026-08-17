import React, { useState } from "react";
import "./App.css";

const API_URL = "https://ai-talent-agent-2bgt.onrender.com";

function App() {
  const [inputText, setInputText] = useState("");
  const [results, setResults] = useState([]);
  const [smartResults, setSmartResults] = useState(null);

  const [loading, setLoading] = useState(false);
  const [smartLoading, setSmartLoading] = useState(false);

  const [error, setError] = useState("");
  const [smartError, setSmartError] = useState("");

  const [minScore, setMinScore] = useState(0);
  const [onlyInterested, setOnlyInterested] = useState(false);
  const [sortOrder, setSortOrder] = useState("desc");

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [engagement, setEngagement] = useState(null);
  const [engageLoading, setEngageLoading] = useState(false);

  // -----------------------------
  // FIND CANDIDATES
  // -----------------------------
  const findCandidates = async () => {
    if (!inputText.trim()) {
      setError("Please enter a job description.");
      return;
    }

    setLoading(true);
    setError("");
    setSmartResults(null);

    try {
      const response = await fetch(`${API_URL}/find-candidates`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: inputText,
        }),
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();

      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch candidates. Please make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // SMART MATCH
  // -----------------------------
  const smartMatch = async () => {
    if (!inputText.trim()) {
      setSmartError("Please enter a job description.");
      return;
    }

    setSmartLoading(true);
    setSmartError("");
    setSmartResults(null);

    try {
      const response = await fetch(`${API_URL}/smart-match`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jd_text: inputText,
        }),
      });

      if (!response.ok) {
        throw new Error("Smart Match request failed");
      }

      const data = await response.json();

      setSmartResults(data);
    } catch (err) {
      console.error(err);
      setSmartError(
        "Smart Match failed. Please make sure the backend is running."
      );
    } finally {
      setSmartLoading(false);
    }
  };

  // -----------------------------
  // ENGAGE CANDIDATE
  // -----------------------------
  const engageCandidate = async (candidate) => {
  setEngageLoading(true);
  setEngagement(null);

  try {
    console.log("Candidate:", candidate);
    console.log("Candidate name:", candidate.name);
    console.log("Job description:", inputText);

    const response = await fetch(`${API_URL}/engage-candidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: candidate.name,
        jd_text: inputText,
      }),
    });

    const data = await response.json();

    console.log("Response status:", response.status);
    console.log("Backend response:", data);

    if (!response.ok) {
      throw new Error(
        data.detail || data.error || "Engagement request failed"
      );
    }

    if (data.error) {
      throw new Error(data.error);
    }

    setEngagement(data);

  } catch (err) {
    console.error("Engage Candidate Error:", err);

    setEngagement({
      error: err.message || "Unable to engage candidate",
    });

  } finally {
    setEngageLoading(false);
  }
};

  // -----------------------------
  // RESET
  // -----------------------------
  const resetFilters = () => {
    setMinScore(0);
    setOnlyInterested(false);
    setSortOrder("desc");
  };

  const clearAll = () => {
    setInputText("");
    setResults([]);
    setSmartResults(null);
    setError("");
    setSmartError("");
    setSelectedCandidate(null);
    setEngagement(null);
    resetFilters();
  };

  // -----------------------------
  // SCORE COLOR
  // -----------------------------
  const getColor = (score = 0) => {
    if (score >= 80) return "#16a34a";
    if (score >= 60) return "#f59e0b";
    return "#dc2626";
  };

  // -----------------------------
  // FILTER + SORT
  // -----------------------------
  const filteredResults = [...results]
    .filter((candidate) => (candidate.matchScore ?? 0) >= minScore)
    .filter((candidate) =>
      onlyInterested
        ? candidate.response === "Interested" ||
          candidate.response === "Highly Interested"
        : true
    )
    .sort((a, b) =>
      sortOrder === "desc"
        ? b.matchScore - a.matchScore
        : a.matchScore - b.matchScore
    );

  return (
    <div className="app-container">
      {/* HEADER */}
      <header className="header">
        <h1> AI Talent Scouting Agent</h1>
        <p>
          AI-powered candidate matching, ranking and engagement assistant
        </p>
      </header>

      {/* JOB DESCRIPTION */}
      <section className="input-section">
        <h2>Job Description</h2>

        <textarea
          rows="6"
          placeholder="Example: Looking for a React and Node.js developer with 2 years experience..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />

        <div className="action-buttons">
          <button
            className="primary-button"
            onClick={findCandidates}
            disabled={loading}
          >
            {loading ? " Searching..." : " Find Candidates"}
          </button>

          <button
            className="smart-button"
            onClick={smartMatch}
            disabled={smartLoading}
          >
            {smartLoading ? " Analyzing..." : " Smart Match"}
          </button>

          <button className="reset-button" onClick={clearAll}>
            Clear
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}
        {smartError && <p className="error-message">{smartError}</p>}
      </section>

      {/* SMART MATCH RESULTS */}
      {smartResults && (
        <section className="smart-section">
          <h2> Smart Match Analysis</h2>

          <div className="parsed-jd">
            <h3>Parsed Job Description</h3>

            <p>
              <strong>Experience:</strong>{" "}
              {smartResults.parsed_jd?.experience ?? 0} years
            </p>

            <p>
              <strong>Skills:</strong>{" "}
              {smartResults.parsed_jd?.skills?.length > 0
                ? smartResults.parsed_jd.skills.join(", ")
                : "No specific skills detected"}
            </p>
          </div>

          <h3>Smart Match Candidates</h3>

          <div className="smart-results">
            {smartResults.candidates?.map((candidate, index) => (
              <div className="smart-card" key={index}>
                <div className="rank">
                  #{index + 1}
                </div>

                <div>
                  <h3>{candidate.name}</h3>

                  <p>
                    <strong>Match Score:</strong>{" "}
                    <span
                      style={{
                        color: getColor(candidate.match_score),
                        fontWeight: "bold",
                      }}
                    >
                      {candidate.match_score}
                    </span>
                  </p>

                  <p>
                    <strong>Matched Skills:</strong>{" "}
                    {candidate.matched_skills?.length > 0
                      ? candidate.matched_skills.join(", ")
                      : "None"}
                  </p>

                  <p>
                    <strong>Summary:</strong>{" "}
                    {candidate.summary || "No summary available"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FILTERS */}
      {results.length > 0 && (
        <section className="filters-section">
          <h2> Filters & Sorting</h2>

          <div className="filter-row">
            <label>
              Min Score: <strong>{minScore}</strong>
            </label>

            <input
              type="range"
              min="0"
              max="100"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            />

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={onlyInterested}
                onChange={(e) => setOnlyInterested(e.target.checked)}
              />
              Show Interested Candidates Only
            </label>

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

            <button className="small-button" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        </section>
      )}

      {/* FIND CANDIDATE RESULTS */}
      {results.length > 0 && (
        <section className="results-section">
          <div className="results-header">
            <h2>👥 Candidate Results</h2>
            <span>{filteredResults.length} candidates</span>
          </div>

          <div className="candidate-grid">
            {filteredResults.map((candidate, index) => (
              <div
                className="candidate-card"
                key={index}
                onClick={() => {
                  setSelectedCandidate(candidate);
                  setEngagement(null);
                }}
              >
                {index === 0 && sortOrder === "desc" && (
                  <div className="top-candidate">
                    ⭐ Top Candidate
                  </div>
                )}

                <h3>{candidate.name}</h3>

                <div className="score">
                  <span>Match Score</span>

                  <strong style={{ color: getColor(candidate.matchScore) }}>
                    {candidate.matchScore}
                  </strong>
                </div>

                <div className="progress-background">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${Math.min(
                        candidate.matchScore ?? 0,
                        100
                      )}%`,
                      backgroundColor: getColor(candidate.matchScore),
                    }}
                  />
                </div>

                <p>
                  <strong>Skills:</strong>{" "}
                  {candidate.matchedSkills?.length > 0
                    ? candidate.matchedSkills.join(", ")
                    : "N/A"}
                </p>

                <p>
                  <strong>Interest Score:</strong>{" "}
                  {candidate.interestScore}
                </p>

                <p>
                  <strong>Final Score:</strong>{" "}
                  {candidate.finalScore}
                </p>

                <p>
                  <strong>Reason:</strong>{" "}
                  {candidate.reason}
                </p>

                <span
                  className="status"
                  style={{
                    backgroundColor:
                      candidate.response === "Highly Interested"
                        ? "#dcfce7"
                        : candidate.response === "Interested"
                        ? "#dbeafe"
                        : candidate.response === "Under Review"
                        ? "#fef3c7"
                        : "#fee2e2",
                  }}
                >
                  {candidate.response}
                </span>

                <button
                  className="view-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCandidate(candidate);
                    setEngagement(null);
                  }}
                >
                  View Candidate
                </button>
              </div>
            ))}
          </div>

          {filteredResults.length === 0 && (
            <p className="no-results">
              No candidates match your current filters.
            </p>
          )}
        </section>
      )}

      {/* INITIAL MESSAGE */}
      {results.length === 0 &&
        !smartResults &&
        !loading && (
          <section className="empty-section">
            <h2> Ready to find talent?</h2>
            <p>
              Enter a job description above and use{" "}
              <strong>Find Candidates</strong> or{" "}
              <strong>Smart Match</strong>.
            </p>
          </section>
        )}

      {/* CANDIDATE MODAL */}
      {selectedCandidate && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button"
              onClick={() => setSelectedCandidate(null)}
            >
              ×
            </button>

            <h2>👤 {selectedCandidate.name}</h2>

            <div className="modal-score">
              <span>Match Score</span>
              <strong
                style={{
                  color: getColor(selectedCandidate.matchScore),
                }}
              >
                {selectedCandidate.matchScore}
              </strong>
            </div>

            <p>
              <strong>Matched Skills:</strong>{" "}
              {selectedCandidate.matchedSkills?.join(", ") || "N/A"}
            </p>

            <p>
              <strong>Reason:</strong>{" "}
              {selectedCandidate.reason}
            </p>

            <p>
              <strong>Interest Score:</strong>{" "}
              {selectedCandidate.interestScore}
            </p>

            <p>
              <strong>Final Score:</strong>{" "}
              {selectedCandidate.finalScore}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {selectedCandidate.response}
            </p>

            <hr />

            <button
              className="engage-button"
              onClick={() => engageCandidate(selectedCandidate)}
              disabled={engageLoading}
            >
              {engageLoading
                ? " Generating Response..."
                : " Engage Candidate"}
            </button>

            {/* ENGAGEMENT RESPONSE */}
            {engagement && (
              <div className="engagement-box">
                {engagement.error ? (
                  <p className="error-message">
                    {engagement.error}
                  </p>
                ) : (
                  <>
                    <h3> AI Candidate Response</h3>

                    <p>
                      {engagement.aiResponse}
                    </p>

                    <div className="engagement-stats">
                      <span>
                        Interest:{" "}
                        <strong>
                          {engagement.interestScore}
                        </strong>
                      </span>

                      <span>
                        Final Score:{" "}
                        <strong>
                          {engagement.finalScore}
                        </strong>
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;