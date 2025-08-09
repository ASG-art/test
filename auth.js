const express = require('express');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const { users } = require('../db');
const { sign } = require('../middleware/auth');

const router = express.Router();

async function ensureAdminSeed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return;
  const exists = await users.findOne({ email: adminEmail });
  if (!exists) {
    const hashed = await bcrypt.hash(adminPassword, 10);
    await users.insert({ email: adminEmail, password: hashed, role: 'admin', createdAt: new Date() });
  }
}
ensureAdminSeed();

router.post('/signup', async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const { email, password } = parsed.data;
  const exists = await users.findOne({ email });
  if (exists) return res.status(409).json({ error: 'Email exists' });
  const hashed = await bcrypt.hash(password, 10);
  const doc = await users.insert({ email, password: hashed, role: 'user', createdAt: new Date() });
  const token = sign(doc);
  res.json({ token, user: { id: doc._id, email: doc.email, role: doc.role } });
});

router.post('/login', async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials' });
  const { email, password } = parsed.data;
  const user = await users.findOne({ email });
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const token = sign(user);
  res.json({ token, user: { id: user._id, email: user.email, role: user.role } });
});

module.exports = router; 