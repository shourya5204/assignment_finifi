const Document = require('../models/Document');
const geminiService = require('../services/geminiService');
const matchService = require('../services/matchService');
const fs = require('fs');

exports.uploadDocument = async (req, res) => {
  try {
    const { documentType } = req.body;
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!['po', 'grn', 'invoice'].includes(documentType)) {
      return res.status(400).json({ error: 'Invalid document type' });
    }

    // Parse with Gemini
    const parsedData = await geminiService.parsePDF(
      req.file.buffer,
      req.file.mimetype,
      documentType
    );

    // Save to MongoDB
    const doc = new Document({
      documentType,
      poNumber: parsedData.poNumber,
      documentNumber: parsedData.documentNumber,
      date: parsedData.date,
      vendor: parsedData.vendor,
      items: parsedData.items,
      rawJson: parsedData,
      fileName: req.file.originalname
    });

    await doc.save();

    // Trigger match check (optional, can just return the doc)
    const matchStatus = await matchService.getMatchStatus(parsedData.poNumber);

    res.status(201).json({
      message: 'Document uploaded and parsed successfully',
      document: doc,
      currentMatchStatus: matchStatus
    });

  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
