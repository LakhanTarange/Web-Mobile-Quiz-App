import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const adminApi = async (path, options = {}) => {
  const token = localStorage.getItem("adminToken");
  const r = await fetch(API + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.message || "Request failed");
  return data;
};

export default function AdminApp() {
  const [token, setToken] = useState(localStorage.getItem("adminToken") || "");
  const [students, setStudents] = useState([]);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (token) loadStudents(); }, [token]);

  async function login(e) {
    e.preventDefault(); setError("");
    try {
      const fd = new FormData(e.currentTarget);
      const d = await adminApi("/admin/login", { method: "POST", body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }) });
      localStorage.setItem("adminToken", d.token);
      setToken(d.token);
    } catch (e) { setError(e.message); }
  }

  function logout() { localStorage.removeItem("adminToken"); setToken(""); setStudents([]); setDetail(null); }

  async function loadStudents() {
    setLoading(true); setError("");
    try { setStudents(await adminApi("/admin/students")); }
    catch (e) { setError(e.message); if (e.message.includes("Invalid") || e.message.includes("expired")) logout(); }
    setLoading(false);
  }

  async function openDetail(studentId) {
    setError("");
    try { setDetail(await adminApi(`/admin/results/${studentId}`)); }
    catch (e) { setError(e.message); }
  }

  if (!token) {
    return (
      <main className="auth">
        <form onSubmit={login} className="card">
          <h1>Admin Login</h1>
          <input name="email" type="email" placeholder="Admin email" required />
          <input name="password" type="password" placeholder="Admin password" required />
          <button>Login</button>
          {error && <p className="error">{error}</p>}
        </form>
      </main>
    );
  }

  const completed = students.filter(s => s.quizCompleted).length;

  return (
    <main>
      <header><strong>Admin Dashboard</strong><button className="small" onClick={logout}>Logout</button></header>
      <section className="card">
        <h1>Student Records</h1>
        <p>{students.length} registered &middot; {completed} completed the quiz</p>
        {error && <p className="error">{error}</p>}
        {loading ? <p>Loading...</p> : (
          <div style={{overflowX:"auto"}}>
            <table className="admin-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Status</th><th>Score</th><th>Submitted</th><th></th></tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.quizCompleted ? "Completed" : s.quizStarted ? "In progress" : "Not started"}</td>
                    <td>{s.quizCompleted ? `${s.correct}/${s.totalQuestions} (${s.percentage}%)` : "—"}</td>
                    <td>{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "—"}</td>
                    <td>{s.quizCompleted && <button className="small" onClick={() => openDetail(s.id)}>View</button>}</td>
                  </tr>
                ))}
                {!students.length && <tr><td colSpan="6">No students registered yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {detail && (
        <section className="card">
          <div className="top">
            <h2>{detail.studentName}'s answers</h2>
            <button className="small" onClick={() => setDetail(null)}>Close</button>
          </div>
          <p>{detail.studentEmail} &middot; Score: <b>{detail.correct}/{detail.totalQuestions} ({detail.percentage}%)</b></p>
          <div style={{overflowX:"auto"}}>
            <table className="admin-table">
              <thead><tr><th>#</th><th>Question</th><th>Student's Answer</th><th>Correct Answer</th><th>Status</th></tr></thead>
              <tbody>
                {detail.answers.map((a, i) => (
                  <tr key={a.questionId || i}>
                    <td>{i + 1}</td>
                    <td>{a.question}</td>
                    <td>{a.selectedAnswer || "—"}</td>
                    <td>{a.correctAnswer}</td>
                    <td className={a.status === "Correct" ? "status-correct" : "status-wrong"}>{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
