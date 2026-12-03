import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL;

if (!apiKey) {
  throw new Error("RESEND_API_KEY belum dikonfigurasi.");
}

if (!fromEmail) {
  throw new Error("RESEND_FROM_EMAIL belum dikonfigurasi.");
}

const resend = new Resend(apiKey);

export async function sendVerificationEmail({ email, fullName, otp }) {
  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [email],
    subject: "Kode Verifikasi Email - Ilyon Academy",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; color: #35485E;">
        <h2 style="color: #529F93;">Ilyon Academy</h2>

        <p>Halo ${escapeHtml(fullName)},</p>

        <p>Gunakan kode berikut untuk memverifikasi alamat email akun Ilyon Academy kamu:</p>

        <div style="background: #FCFAF5; padding: 20px; text-align: center; border-radius: 12px;">
          <h1 style="letter-spacing: 8px; color: #35485E; margin: 0;">
            ${otp}
          </h1>
        </div>

        <p>Kode ini berlaku selama 5 menit.</p>

        <p>Jangan bagikan kode verifikasi ini kepada siapa pun.</p>

        <p>Jika kamu tidak merasa melakukan pendaftaran, abaikan email ini.</p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />

        <small style="color: #888;">
          Email otomatis dari Ilyon Academy. Mohon tidak membalas email ini.
        </small>
      </div>
    `,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("Email verifikasi gagal dikirim.");
  }

  return data;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}
