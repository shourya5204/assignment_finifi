const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:3000/api';

async function uploadFile(filePath, documentType) {
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath));
  form.append('documentType', documentType);

  try {
    const response = await axios.post(`${API_BASE}/documents/upload`, form, {
      headers: form.getHeaders(),
    });
    console.log(`Successfully uploaded ${documentType}: ${path.basename(filePath)}`);
    return response.data;
  } catch (error) {
    console.error(`Error uploading ${documentType}:`, error.response ? error.response.data : error.message);
  }
}

async function getMatchStatus(poNumber) {
  try {
    const response = await axios.get(`${API_BASE}/match/${poNumber}`);
    console.log('\n--- MATCH STATUS REPORT ---');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error fetching match status:', error.response ? error.response.data : error.message);
  }
}

async function runTest() {
  const files = [
    { name: 'PO (1).pdf', type: 'po' },
    { name: 'GRN (1).pdf', type: 'grn' },
    { name: 'Invoice (1).pdf', type: 'invoice' }
  ];

  console.log('Starting automated test upload...');
  
  let poNumber = '';

  for (const file of files) {
    const filePath = path.join(__dirname, '../../', file.name);
    if (fs.existsSync(filePath)) {
      const result = await uploadFile(filePath, file.type);
      if (result && result.document && result.document.poNumber) {
        poNumber = result.document.poNumber;
      }
    } else {
      console.warn(`File not found: ${filePath}`);
    }
  }

  if (poNumber) {
    await getMatchStatus(poNumber);
  } else {
    console.error('No PO number found during uploads. Cannot check match status.');
  }
}

runTest();
