const Datastore = require('nedb-promises');
const path = require('path');
const fs = require('fs');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const users = Datastore.create({ filename: path.join(dataDir, 'users.db'), autoload: true });
const receipts = Datastore.create({ filename: path.join(dataDir, 'receipts.db'), autoload: true });
const settings = Datastore.create({ filename: path.join(dataDir, 'settings.db'), autoload: true });

users.ensureIndex({ fieldName: 'email', unique: true });
receipts.ensureIndex({ fieldName: 'number', unique: true });

module.exports = { users, receipts, settings }; 