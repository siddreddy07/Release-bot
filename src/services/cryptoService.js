import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const key = () => Buffer.from(process.env.ENCRYPTION_KEY ?? '', 'hex');

export function encrypt(text) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString('hex')).join(':');
}

export function decrypt(saved) {
  const [iv, tag, data] = saved.split(':').map((part) => Buffer.from(part, 'hex'));
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}
