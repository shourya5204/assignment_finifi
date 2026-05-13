# Three-Way Match Engine

A professional-grade backend system for matching Purchase Orders (PO), Goods Receipt Notes (GRN), and Invoices at the item level. Built with Node.js, Express, MongoDB, and powered by Google's Gemini 1.5 Flash for intelligent document parsing.

## Features
- **Intelligent Parsing**: Automatically extracts structured data from PDF documents using Gemini AI.
- **Robust Matching Logic**: Performs item-by-item validation across PO, GRN, and Invoice documents.
- **Out-of-Order Support**: Handles documents arriving in any sequence (e.g., Invoice before PO).
- **Comprehensive Validation**:
  - Item existence in PO.
  - GRN quantity vs. PO quantity.
  - Invoice quantity vs. PO/GRN quantity.
  - Date validations.
- **Scalable Architecture**: Clean separation of concerns (Controllers, Services, Models).

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **AI**: Google Gemini API (@google/generative-ai)
- **File Handling**: Multer (Memory Storage)

## Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or Atlas)
- Gemini API Key (Get one from [Google AI Studio](https://aistudio.google.com/))

## Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/three-way-match
   GEMINI_API_KEY=your_api_key_here
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Reference

### 1. Upload Document
`POST /api/documents/upload`
- **Body**: `multipart/form-data`
  - `file`: PDF file
  - `documentType`: 'po', 'grn', or 'invoice'
- **Response**: Parsed document data and current match status for the PO.

### 2. Get Document Detail
`GET /api/documents/:id`
- Returns the stored JSON for a specific document.

### 3. Get Three-Way Match Status
`GET /api/match/:poNumber`
- **Response**: Complete matching report including item-level issues.

## Matching Logic & Statuses
- **matched**: All quantities across all documents align perfectly.
- **partially_matched**: Documents exist but quantities are not fully fulfilled yet (e.g., GRN < PO).
- **mismatch**: Discrepancies found (e.g., Invoice qty > GRN qty).
- **insufficient_documents**: One or more required documents (PO/GRN/Invoice) are missing.

## Assumptions
- Items are matched by their description/name as the primary key.
- A single PO can have multiple GRNs and multiple Invoices.
- Gemini API is used for zero-shot extraction to handle varied document formats.
