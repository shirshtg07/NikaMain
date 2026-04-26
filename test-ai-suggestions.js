const { startLocalApiServer } = require('./local-dev-server');

// Test script for AI Suggestions API
const testAISuggestions = async () => {
  const localApi = await startLocalApiServer();

  const testData = {
    dataset_summary: {
      rows: 100,
      columns: 5,
      missing_values: 10
    },
    columns: ['id', 'name', 'age', 'salary', 'department'],
    sample_rows: [
      { id: 1, name: 'John', age: 25, salary: 50000, department: 'Engineering' },
      { id: 2, name: 'Jane', age: 30, salary: 60000, department: 'Marketing' },
      { id: 3, name: 'Bob', age: 35, salary: 70000, department: 'Engineering' },
      { id: 4, name: 'Alice', age: 28, salary: 55000, department: 'Sales' },
      { id: 5, name: 'Charlie', age: 32, salary: 65000, department: 'Marketing' }
    ],
    active_module: 'overview'
  };

  try {
    const response = await fetch('http://localhost:5001/api/ai-suggestions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    const data = await response.json();
    console.log('AI Suggestions Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error testing AI suggestions:', error);
  } finally {
    await localApi.stop();
  }
};

// Run the test
testAISuggestions();
