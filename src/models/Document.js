const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  documentType: {
    type: String,
    enum: ['po', 'grn', 'invoice'],
    required: true
  },
  poNumber: {
    type: String,
    required: true,
    index: true
  },
  documentNumber: String, // PO#, GRN#, or Invoice#
  date: Date,
  vendor: String,
  items: [{
    description: String,
    sku: String,
    quantity: Number,
    unitPrice: Number,
    totalPrice: Number
  }],
  rawJson: mongoose.Schema.Types.Mixed,
  fileName: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', DocumentSchema);
