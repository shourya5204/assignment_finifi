const express = require('express');
const multer = require('multer');
const documentController = require('../controllers/documentController');
const matchController = require('../controllers/matchController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Document Routes
router.post('/documents/upload', upload.single('file'), documentController.uploadDocument);
router.get('/documents/:id', documentController.getDocument);

// Match Routes
router.get('/match/:poNumber', matchController.getMatchStatus);

module.exports = router;
