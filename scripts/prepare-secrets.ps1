#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const ProjectRoot = path.join(__dirname, '..');
const EnvPath = path.join(ProjectRoot, '.env');
const JsonPath = path.join(ProjectRoot, 'youtube-service-account.json');
const SecretsFile = path.join(ProjectRoot, 'github-secrets.txt');

console.log('\n📋 Preparing GitHub Secrets...\n');

const secrets = {};

// Read API keys from .env
if (fs.existsSync(EnvPath)) {
  const envContent = fs.readFileSync(EnvPath, 'utf8');
  
  const newsapiMatch = envContent.match(/NEWSAPI_KEY=(.+)/);
  if (newsapiMatch) {
    secrets['NEWSAPI_KEY'] = newsapiMatch[1].trim();
  }
  
  const newsdataMatch = envContent.match(/NEWSDATA_KEY=(.+)/);
  if (newsdataMatch) {
    secrets['NEWSDATA_KEY'] = newsdataMatch[1].trim();
  }
  
  const guardianMatch = envContent.match(/GUARDIAN_KEY=(.+)/);
  if (guardianMatch) {
    secrets['GUARDIAN_KEY'] = guardianMatch[1].trim();
  }
  
  const openaiMatch = envContent.match(/OPENAI_API_KEY=(.+)/);
  if (openaiMatch) {
    secrets['OPENAI_API_KEY'] = openaiMatch[1].trim();
  }
}

// Encode service account JSON to base64
if (fs.existsSync(JsonPath)) {
  console.log('✅ Found youtube-service-account.json');
  const jsonContent = fs.readFileSync(JsonPath, 'utf8');
  const encoded = Buffer.from(jsonContent).toString('base64');
  secrets['YOUTUBE_SERVICE_ACCOUNT_JSON'] = encoded;
  console.log(`✅ Encoded to base64 (${(encoded.length / 1024).toFixed(1)} KB)\n`);
} else {
  console.log('⚠️  youtube-service-account.json not found\n');
}

// Create secrets file
let content = `# GitHub Repository Secrets for WorldUpdate30
# 
# Go to: https://github.com/YOUR_USERNAME/WorldUpdate30/settings/secrets/actions
# Click "New repository secret" for each item below

# REQUIRED SECRETS
# ================

SECRET: NEWSAPI_KEY
VALUE:
${secrets['NEWSAPI_KEY'] || '[ADD YOUR KEY]'}

---

SECRET: NEWSDATA_KEY
VALUE:
${secrets['NEWSDATA_KEY'] || '[ADD YOUR KEY]'}

---

SECRET: GUARDIAN_KEY
VALUE:
${secrets['GUARDIAN_KEY'] || '[ADD YOUR KEY]'}

---

SECRET: YOUTUBE_SERVICE_ACCOUNT_JSON
VALUE (entire content):
${secrets['YOUTUBE_SERVICE_ACCOUNT_JSON'] || '[ENCODE YOUR JSON]'}

---

# OPTIONAL SECRETS
# ================

SECRET: OPENAI_API_KEY
VALUE:
${secrets['OPENAI_API_KEY'] || '[ADD IF DESIRED]'}

---

# NOTES:
# - Secret names are case-sensitive
# - Copy the entire VALUE including all special characters
# - For YOUTUBE_SERVICE_ACCOUNT_JSON, copy the complete base64 string
# - GitHub will mask values after adding them
`;

fs.writeFileSync(SecretsFile, content);

console.log('✅ Secrets file created: github-secrets.txt');
console.log('\n📋 Secrets Summary:');
console.log(`   NEWSAPI_KEY: ${secrets['NEWSAPI_KEY'] ? '✓ Added' : '✗ Missing'}`);
console.log(`   NEWSDATA_KEY: ${secrets['NEWSDATA_KEY'] ? '✓ Added' : '✗ Missing'}`);
console.log(`   GUARDIAN_KEY: ${secrets['GUARDIAN_KEY'] ? '✓ Added' : '✗ Missing'}`);
console.log(`   YOUTUBE_SERVICE_ACCOUNT_JSON: ${secrets['YOUTUBE_SERVICE_ACCOUNT_JSON'] ? '✓ Added' : '✗ Missing'}`);
console.log(`   OPENAI_API_KEY: ${secrets['OPENAI_API_KEY'] ? '✓ Added' : '(Optional)'}`);

console.log('\n📖 Next Steps:');
console.log('   1. Follow GITHUB-SETUP.md for detailed instructions');
console.log('   2. Create repository at: https://github.com/new');
console.log('   3. Push code to GitHub');
console.log('   4. Add secrets from github-secrets.txt\n');

console.log('✨ Ready for GitHub setup!\n');

