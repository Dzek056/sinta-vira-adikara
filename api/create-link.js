import crypto from "crypto";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { password, name } = req.body || {};

    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Password salah" });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Nama wajib diisi" });
    }

    const secret = process.env.TOKEN_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "TOKEN_SECRET belum diatur" });
    }

    const iv = crypto.randomBytes(12);
    const key = crypto.createHash("sha256").update(secret).digest();

    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    let encrypted = cipher.update(name.trim(), "utf8", "hex");
    encrypted += cipher.final("hex");

    const tag = cipher.getAuthTag().toString("hex");
    const token = `${iv.toString("hex")}.${tag}.${encrypted}`;

    return res.status(200).json({
      success: true,
      link: `${req.headers.origin}/?token=${encodeURIComponent(token)}`
    });
  } catch {
    return res.status(500).json({ error: "Terjadi kesalahan server" });
  }
}
