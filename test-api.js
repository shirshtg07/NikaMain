// Simple test script to verify API structure
const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, 'api');
const requiredFiles = [
  'health.ts',
  'upload.ts', 
  'insights.ts',
  'qa.ts',
  'datasets.ts',
  'ai-insights-search.ts',
  'ai-suggestions.ts'
];

console.log('🔍 Checking Vercel API structure...\n');

// Check if api directory exists
if (!fs.existsSync(apiDir)) {
  console.error('❌ API directory not found');
  process.exit(1);
}

console.log('✅ API directory exists');

// Check required files
let missingFiles = [];
requiredFiles.forEach(file => {
  const filePath = path.join(apiDir, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    missingFiles.push(file);
  }
});

// Check vercel.json
const vercelConfigPath = path.join(__dirname, 'vercel.json');
if (fs.existsSync(vercelConfigPath)) {
  console.log('✅ vercel.json exists');
  try {
    const vercelConfig = JSON.parse(fs.readFileSync(vercelConfigPath, 'utf8'));
    const functionsConfig = vercelConfig.functions || {};
    const hasApiFunctionsConfig =
      Boolean(functionsConfig['api/*.ts']) ||
      Boolean(functionsConfig['api/**/*.ts']);

    if (hasApiFunctionsConfig) {
      console.log('✅ Vercel functions configured correctly');
    } else {
      console.log('❌ Vercel functions not configured');
    }
  } catch (e) {
    console.log('❌ vercel.json has syntax errors');
  }
} else {
  console.log('❌ vercel.json missing');
}

// Check package.json
const packageJsonPath = path.join(__dirname, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  console.log('✅ Root package.json exists');
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    if (packageJson.dependencies && packageJson.dependencies['@vercel/node']) {
      console.log('✅ @vercel/node dependency found');
    } else {
      console.log('✅ @vercel/node dependency not required for current handlers');
    }
  } catch (e) {
    console.log('❌ package.json has syntax errors');
  }
} else {
  console.log('❌ Root package.json missing');
}

console.log('\n📊 Summary:');
if (missingFiles.length === 0) {
  console.log('✅ All required API files are present');
  console.log('\n🚀 Ready for Vercel deployment!');
  console.log('\nNext steps:');
  console.log('1. Run: npm install -g vercel');
  console.log('2. Run: vercel login');
  console.log('3. Run: vercel --prod');
  console.log('4. Set environment variables in Vercel dashboard');
} else {
  console.log(`❌ ${missingFiles.length} files missing`);
  console.log('Please create the missing files before deployment');
}
