import { createDecipheriv } from 'node:crypto';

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
    throw new Error('Invalid key');
  }

  return Buffer.from(hex, 'hex');
}

export default async (req) => {
  if (req.method !== 'GET') {
    return json(405, { valid: false });
  }

  try {
    const token = new URL(req.url).searchParams.get('token') || '';
    const parts = token.split('.');

    if (parts.length !== 3) {
      return json(400, { valid: false });
    }

    const [iv, tag, encrypted] = parts.map(
      part => Buffer.from(part, 'base64url')
    );

    if (iv.length !== 12 || tag.length !== 16 ||
        encrypted.length > 2048) {
      return json(400, { valid: false });
    }

    const decipher = createDecipheriv(
      'aes-256-gcm',
      getKey(),
      iv
    );

    decipher.setAuthTag(tag);

    const plain = Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);

    const data = JSON.parse(plain.toString('utf8'));

    if (typeof data.name !== 'string' || !data.name.trim()) {
      return json(400, { valid: false });
    }

    return json(200, {
      valid: true,
      name: data.name
    });

  } catch {
    return json(400, { valid: false });
  }
};
