const express = require('express');
const { z } = require('zod');
const { settings } = require('../db');
const { ensureAuth } = require('../middleware/auth');

const router = express.Router();
router.use(ensureAuth);

const schema = z.object({
  storeName: z.string().optional(),
  storeVat: z.string().optional().nullable(),
  storeAddress: z.string().optional().nullable(),
  storePhone: z.string().optional().nullable(),
  storeEmail: z.string().optional().nullable(),
  taxRate: z.number().min(0).max(100).optional(),
  logoText: z.string().optional().nullable(),
  logoImageDataUrl: z.string().optional().nullable(),
  defaultPrintMode: z.enum(['receipt-80','receipt-58','a4']).optional(),
  defaultTaxed: z.boolean().optional(),
  defaultZatca: z.boolean().optional()
});

router.get('/', async (req, res) => {
  const doc = await settings.findOne({ userId: req.user.id }) || {};
  res.json(doc);
});

router.put('/', async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid data' });
  const doc = await settings.update({ userId: req.user.id }, { $set: { ...parsed.data, userId: req.user.id } }, { upsert: true, returnUpdatedDocs: true });
  res.json(doc);
});

module.exports = router; 