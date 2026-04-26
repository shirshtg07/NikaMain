// Test script to verify QA endpoint now returns question-specific responses
const { generateGeminiAnswer } = require('./backend/src/services/qa.js');

// Mock dataset
const mockData = {
  allRows: [
    { age: 25, salary: 50000, department: 'Engineering', experience: 3 },
    { age: 30, salary: 60000, department: 'Sales', experience: 5 },
    { age: 35, salary: 70000, department: 'Engineering', experience: 7 },
    { age: 28, salary: 55000, department: 'Marketing', experience: 2 },
    { age: 32, salary: 65000, department: 'Sales', experience: 6 }
  ],
  columns: ['age', 'salary', 'department', 'experience'],
  numericCols: ['age', 'salary', 'experience'],
  catCols: ['department']
};

async function testQuestion(question) {
  console.log(`\n=== Testing: "${question}" ===`);
  try {
    const result = await generateGeminiAnswer({
      query: question,
      context: mockData
    });
    console.log('Response:', result.answer.substring(0, 200) + '...');
    console.log('Fallback:', result.meta.fallback);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

async function runTests() {
  const questions = [
    'What can you tell me about this dataset?',
    'How should I analyze this data?',
    'Why is this dataset important?',
    'What about the salary column?',
    'Are there any outliers?',
    'Show me correlations'
  ];

  for (const question of questions) {
    await testQuestion(question);
  }
}

runTests().catch(console.error);
