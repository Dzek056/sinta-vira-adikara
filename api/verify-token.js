import crypto from "crypto";

export default function handler(req, res) {
  try {
    const token = req.query.token;
    const secret = process.env.TOKEN_SECRET;

    if (!token || !secret) {
      return res.status(400).json({ error: "Token tidak valid" });
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
      return res.status(400).json({ error: "Token tidak valid" });
    }

    const [ivHex, tagHex, encrypted] = parts;

    const key = crypto.createHash("sha256").update(secret).digest();
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(tagHex, "hex"));

    let name = decipher.update(encrypted, "hex", "utf8");
    name += decipher.final("utf8");

    return res.status(200).json({
      success: true,
      name
    });
  } catch {
    return res.status(400).json({ error: "Link tidak valid" });
  }
}
