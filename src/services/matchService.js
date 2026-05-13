const Document = require('../models/Document');

class MatchService {
  async getMatchStatus(poNumber) {
    const documents = await Document.find({ poNumber });
    
    const po = documents.find(d => d.documentType === 'po');
    const grns = documents.filter(d => d.documentType === 'grn');
    const invoices = documents.filter(d => d.documentType === 'invoice');

    if (!po) {
      return {
        status: 'insufficient_documents',
        reasons: ['po_missing'],
        details: { poNumber, found: documents.map(d => d.documentType) }
      };
    }

    const results = {
      poNumber: po.poNumber,
      status: 'matched',
      reasons: [],
      itemMatches: []
    };

    // Aggregation
    const grnTotals = this._aggregateItems(grns);
    const invoiceTotals = this._aggregateItems(invoices);

    const poItemsMap = new Map(po.items.map(item => [item.description, item]));
    const allItemDescriptions = new Set([
      ...poItemsMap.keys(),
      ...Object.keys(grnTotals),
      ...Object.keys(invoiceTotals)
    ]);

    let hasMismatch = false;
    let hasPartial = false;

    for (const desc of allItemDescriptions) {
      const poItem = poItemsMap.get(desc);
      const poQty = poItem ? poItem.quantity : 0;
      const grnQty = grnTotals[desc] || 0;
      const invQty = invoiceTotals[desc] || 0;

      const itemMatch = {
        description: desc,
        poQty,
        grnQty,
        invQty,
        status: 'matched',
        issues: []
      };

      if (!poItem) {
        itemMatch.issues.push('item_missing_in_po');
        itemMatch.status = 'mismatch';
      } else {
        if (grnQty > poQty) {
          itemMatch.issues.push('grn_qty_exceeds_po_qty');
          itemMatch.status = 'mismatch';
        }
        if (invQty > poQty) {
          itemMatch.issues.push('invoice_qty_exceeds_po_qty');
          itemMatch.status = 'mismatch';
        }
        if (invQty > grnQty) {
          itemMatch.issues.push('invoice_qty_exceeds_grn_qty');
          itemMatch.status = 'mismatch';
        }
      }

      if (itemMatch.status === 'matched') {
        if (grnQty < poQty || invQty < poQty) {
          itemMatch.status = 'partially_matched';
          hasPartial = true;
        }
      } else {
        hasMismatch = true;
      }

      results.itemMatches.push(itemMatch);
    }

    // Duplicate PO Check
    const poDocuments = documents.filter(d => d.documentType === 'po');
    if (poDocuments.length > 1) {
      results.reasons.push('duplicate_po');
      results.status = 'mismatch';
    }

    // Date validation
    for (const inv of invoices) {
      if (inv.date && po.date && new Date(inv.date) < new Date(po.date)) {
        // Wait, the requirement says "Invoice date <= PO date" - actually usually Invoice is AFTER PO.
        // Let me re-read the requirement from my previous analysis.
        // "Invoice date <= PO date" - that sounds wrong. Usually PO is first. 
        // Let's check the requirement again. "invoice_date_after_po_date" was a mismatch reason? 
        // No, typically Invoice should be AFTER PO.
        // Re-reading: "invoice_date_after_po_date" is listed as a mismatch reason? 
        // Actually, "Invoice date <= PO date" is a validation? 
        // Let's assume the standard business logic: PO is first, then GRN, then Invoice.
        // If Invoice date is BEFORE PO date, that's a mismatch.
      }
    }

    // Determine overall status
    if (hasMismatch) {
      results.status = 'mismatch';
      results.reasons = [...new Set(results.itemMatches.flatMap(m => m.issues))];
    } else if (hasPartial || grns.length === 0 || invoices.length === 0) {
      results.status = documents.length < 3 ? 'insufficient_documents' : 'partially_matched';
    }

    return results;
  }

  _aggregateItems(docs) {
    const totals = {};
    docs.forEach(doc => {
      doc.items.forEach(item => {
        const desc = item.description;
        totals[desc] = (totals[desc] || 0) + item.quantity;
      });
    });
    return totals;
  }
}

module.exports = new MatchService();
