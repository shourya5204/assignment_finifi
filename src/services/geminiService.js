const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  async parsePDF(fileBuffer, mimeType, documentType) {
    const prompt = `
      You are an expert document parser. Parse this ${documentType.toUpperCase()} document and return the data in strict JSON format.
      
      Required fields:
      - poNumber: The Purchase Order number (normalize this, remove extra spaces).
      - documentNumber: The specific number for this document (e.g., GRN number or Invoice number).
      - date: The document date (ISO format).
      - vendor: Name of the vendor.
      - items: An array of objects containing:
        - description: Item description.
        - sku: Item code or SKU if available.
        - quantity: Numerical quantity.
        - unitPrice: Unit price (if available).
        - totalPrice: Total price for the line item (if available).

      Important:
      1. Return ONLY the JSON object. No markdown code blocks, no preamble.
      2. If a field is missing, return null.
      3. For ${documentType.toUpperCase()}s, ensure you find the reference PO number.
      4. Items should be parsed accurately from tables.
    `;

    try {
      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: fileBuffer.toString("base64"),
            mimeType: mimeType
          }
        }
      ]);

      const response = await result.response;
      let text = response.text().trim();
      
      // Clean up potential markdown formatting
      if (text.startsWith("```json")) {
        text = text.substring(7, text.length - 3);
      } else if (text.startsWith("```")) {
        text = text.substring(3, text.length - 3);
      }

      return JSON.parse(text);
    } catch (error) {
      console.error("Gemini Parsing Error:", error);
      throw new Error("Failed to parse document with Gemini API");
    }
  }
}

module.exports = new GeminiService();
