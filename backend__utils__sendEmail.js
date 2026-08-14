const nodemailer = require("nodemailer");

async function sendResultEmail(result) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE) === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  const rows = result.answers.map((a, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(a.question)}</td>
      <td>${escapeHtml(a.selectedAnswer || "-")}</td>
      <td>${escapeHtml(a.correctAnswer)}</td>
      <td>${a.status}</td>
    </tr>`).join("");

  const html = `
  <h2>Quiz Result</h2>
  <p><b>Student:</b> ${escapeHtml(result.studentName)}</p>
  <p><b>Email:</b> ${escapeHtml(result.studentEmail)}</p>
  <p><b>Score:</b> ${result.correct}/${result.totalQuestions} (${result.percentage}%)</p>
  <table border="1" cellpadding="8" cellspacing="0">
    <thead><tr><th>#</th><th>Question</th><th>Student Answer</th><th>Correct Answer</th><th>Status</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: process.env.ADMIN_EMAIL,
    subject: `Quiz Result - ${result.studentName}`,
    html
  });
}

function escapeHtml(v) {
  return String(v).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

module.exports = sendResultEmail;
