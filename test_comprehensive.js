// Comprehensive test for the AI QA functionality
const fs = require('fs');
const path = require('path');
const { startLocalApiServer } = require('./local-dev-server');

// Test 1: Check if backend is running and Gemini is configured
async function testHealthEndpoint() {
  console.log('🔍 Test 1: Checking health endpoint...');
  try {
    const response = await fetch('http://localhost:5000/health');
    const data = await response.json();
    console.log('✅ Health endpoint response:', data);
    return data.gemini === 'configured';
  } catch (error) {
    console.log('❌ Health endpoint failed:', error.message);
    return false;
  }
}

// Test 2: Test QA endpoint with test payload
async function testQAEndpoint() {
  console.log('🔍 Test 2: Testing QA endpoint with test payload...');
  try {
    const testPayload = JSON.parse(fs.readFileSync('test_payload.json', 'utf8'));
    console.log('📤 Sending payload:', JSON.stringify(testPayload, null, 2));

    const response = await fetch('http://localhost:5000/api/qa', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload),
    });

    const data = await response.json();
    console.log('📥 QA endpoint response:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.log('❌ QA endpoint test failed:', error.message);
    return null;
  }
}

// Test 3: Test QA endpoint with simple query (no dataset)
async function testQASimple() {
  console.log('🔍 Test 3: Testing QA endpoint with simple query...');
  try {
    const payload = { query: 'What is machine learning?' };
    console.log('📤 Sending payload:', JSON.stringify(payload, null, 2));

    const response = await fetch('http://localhost:5000/api/qa', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    console.log('📥 QA simple response:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.log('❌ QA simple test failed:', error.message);
    return null;
  }
}

// Test 4: Check what the frontend is actually sending
async function simulateFrontendRequest() {
  console.log('🔍 Test 4: Simulating frontend request...');

  // Simulate what the AIInsights component does
  const mockDataset = {
    data: [
      { name: "John", age: 25, salary: 50000 },
      { name: "Jane", age: 30, salary: 60000 },
      { name: "Bob", age: 35, salary: 70000 }
    ],
    columns: ["name", "age", "salary"]
  };

  const payload = {
    query: "highest salary",
    datasetData: mockDataset
  };

  console.log('📤 Frontend-style payload:', JSON.stringify(payload, null, 2));

  try {
    const response = await fetch('http://localhost:5000/api/qa', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    console.log('📥 Frontend simulation response:', JSON.stringify(data, null, 2));
    return data;
  } catch (error) {
    console.log('❌ Frontend simulation failed:', error.message);
    return null;
  }
}

// Run all tests
async function runAllTests() {
  const localApi = await startLocalApiServer();

  console.log('🚀 Starting comprehensive AI QA testing...\n');

  try {
    const geminiConfigured = await testHealthEndpoint();
    console.log('📊 Gemini configured:', geminiConfigured, '\n');

    if (!geminiConfigured) {
      console.log('⚠️ Gemini API key not configured. Continuing with local fallback engine.\n');
    }

    await testQASimple();
    console.log('');

    await testQAEndpoint();
    console.log('');

    await simulateFrontendRequest();
    console.log('');

    console.log('✅ All tests completed!');
  } finally {
    await localApi.stop();
  }
}

// Run the tests
runAllTests().catch(console.error);
