const express = require('express');

const router = express.Router();

function buildTLV(tag, value) {
  const textEncoder = new TextEncoder();
  const vBytes = textEncoder.encode(value || '');
  return [tag, vBytes.length, ...vBytes];
}

function toBase64(bytes) {
  let binary = '';
  bytes.forEach(b => binary += String.fromCharCode(b));
  return Buffer.from(binary, 'binary').toString('base64');
}

router.post('/tlv', (req, res) => {
  const { seller, vat, timeISO, total, tax } = req.body || {};
  const payload = [
    ...buildTLV(1, seller),
    ...buildTLV(2, vat),
    ...buildTLV(3, timeISO),
    ...buildTLV(4, String(total)),
    ...buildTLV(5, String(tax)),
  ];
  return res.json({ tlv: toBase64(payload) });
});

module.exports = router; 