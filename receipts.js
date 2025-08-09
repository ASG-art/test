const express = require('express');
const { z } = require('zod');
const { receipts } = require('../db');
const { ensureAuth } = require('../middleware/auth');

const router = express.Router();

router.use(ensureAuth);

const itemSchema = z.object({ desc: z.string(), qty: z.number().min(1), price: z.number().min(0) });
const receiptSchema = z.object({
  number: z.string(),
  date: z.string(),
  time: z.string(),
  storeName: z.string(),
  storeVat: z.string().optional().nullable(),
  storeAddress: z.string().optional().nullable(),
  items: z.array(itemSchema),
  discount: z.number().min(0).default(0),
  taxed: z.boolean(),
  subtotal: z.number().min(0),
  tax: z.number().min(0),
  total: z.number().min(0),
  customerName: z.string().optional().nullable(),
  customerPhone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  paymentMethod: z.enum(['cash','card','transfer']).default('cash'),
  paymentRef: z.string().optional().nullable()
});

router.get('/', async (req, res) => {
  const list = await receipts.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

router.post('/', async (req, res) => {
  const parsed = receiptSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const doc = await receipts.insert({ ...parsed.data, userId: req.user.id, createdAt: new Date() });
  res.status(201).json(doc);
});

router.get('/:number', async (req, res) => {
  const doc = await receipts.findOne({ userId: req.user.id, number: req.params.number });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
});

router.delete('/:number', async (req, res) => {
  const numRemoved = await receipts.remove({ userId: req.user.id, number: req.params.number }, {});
  res.json({ removed: numRemoved });
});

module.exports = router; 