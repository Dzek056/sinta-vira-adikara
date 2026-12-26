import { createCipheriv, randomBytes, timingSafeEqual } from 'node:crypto';

function json(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}

function getKey() {
  const hex = process.env.TOKEN_SECRET || '';
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error('TOKEN_SECRET harus berisi 64 karakter heksadesimal.');
  }
  return Buffer.from(hex, 'hex');
}

function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}

export default async (req) => {
  if (req.method !== 'POST') {
    return json(405, { error: 'Metode tidak diizinkan.' });
  }

  try {
    const body = await req.json();

    if (!process.env.ADMIN_PASSWORD ||
        !safeEqual(body.password || '', process.env.ADMIN_PASSWORD)) {
      return json(401, { error: 'Kata sandi admin salah.' });
    }

    const name = String(body.name || '').trim().replace(/\s+/g, ' ');

    if (!name || name.length > 90 || /[<>\u0000-\u001f]/.test(name)) {
      return json(400, { error: 'Nama peserta tidak valid.' });
    }

    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', getKey(), iv);

    const payload = Buffer.from(JSON.stringify({
      name,
      created: Date.now()
    }));

    const encrypted = Buffer.concat([
      cipher.update(payload),
      cipher.final()
    ]);

    const tag = cipher.getAuthTag();

    const token = [iv, tag, encrypted]
      .map(part => part.toString('base64url'))
      .join('.');

    const origin = new URL(req.url).origin;

    return json(200, {
      url: `${origin}/?token=${encodeURIComponent(token)}`
    });

  } catch (e) {
    return json(500, { error: 'Periksa konfigurasi server Netlify.' });
  }
};
