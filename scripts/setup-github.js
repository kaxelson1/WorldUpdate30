#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('\n🚀 WorldUpdate30 - GitHub Repository Setup\n');
  console.log('==========================================\n');

  // Step 1: Create the repo on GitHub
  console.log('STEP 1: Create GitHub Repository');
  console.log('--------------------------------');
  console.log('1. Go to https://github.com/new');
  console.log('2. Repository name: WorldUpdate30');
  console.log('3. Add description: "World News in 30 seconds - Daily YouTube Shorts automation"');
  console.log('4. Make it PUBLIC (for GitHub Actions to work with free tier)');
  console.log('5. Click "Create repository"\n');

  await question('Press Enter after creating the repository on GitHub...');

  const username = await question('\nGitHub username (e.g., kaxelson1): ');
  
  console.log('\nSTEP 2: Push Code to GitHub');
  console.log('----------------------------\n');

  // Show git commands
  const commands = [
    `git remote add origin https://github.com/${username}/WorldUpdate30.git`,
    'git branch -M main',
    'git push -u origin main'
  ];

  console.log('Run these commands in the WorldUpdate30 folder:\n');
  commands.forEach((cmd, i) => {
    console.log(`${i + 1}. ${cmd}`);
  });

  await question('\nPress Enter after pushing to GitHub...');

  // Step 3: Prepare API Keys and Service Account JSON
  console.log('\nSTEP 3: Create GitHub Secrets');
  console.log('------------------------------\n');

  // Read .env file
  const envPath = path.join(__dirname, '..', '.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envLines = envContent.split('\n');

  const secrets = {};

  // Extract API keys
  const apiKeys = ['NEWSAPI_KEY', 'NEWSDATA_KEY', 'GUARDIAN_KEY', 'OPENAI_API_KEY'];
  apiKeys.forEach(key => {
    const line = envLines.find(l => l.startsWith(key + '='));
    if (line && !line.includes('your_')) {
      const value = line.split('=')[1];
      secrets[key] = value;
    }
  });

  // Handle Service Account JSON
  console.log('Preparing Service Account JSON...\n');
  const jsonPath = path.join(__dirname, '..', 'youtube-service-account.json');
  
  if (fs.existsSync(jsonPath)) {
    const jsonContent = fs.readFileSync(jsonPath, 'utf8');
    const encoded = Buffer.from(jsonContent).toString('base64');
    secrets['YOUTUBE_SERVICE_ACCOUNT_JSON'] = encoded;

    console.log('✅ Service Account JSON read and encoded');
    console.log(`   Size: ${(encoded.length / 1024).toFixed(1)} KB\n`);
  } else {
    console.log('⚠️  youtube-service-account.json not found\n');
  }

  // Display secrets to add
  console.log('Add these secrets to GitHub:\n');
  console.log('1. Go to: https://github.com/' + username + '/WorldUpdate30/settings/secrets/actions');
  console.log('2. Click "New repository secret" for each:\n');

  Object.entries(secrets).forEach(([key, value]) => {
    console.log(`Secret Name: ${key}`);
    
    if (key === 'YOUTUBE_SERVICE_ACCOUNT_JSON') {
      console.log(`Value: (${value.length} characters - base64 encoded JSON)`);
      console.log('       Copy from the secret-values.txt file below\n');
    } else {
      console.log(`Value: ${value}\n`);
    }
  });

  // Save secrets to a file for reference
  const secretsFile = path.join(__dirname, '..', 'github-secrets.txt');
  let secretsContent = '# GitHub Secrets to Add\n';
  secretsContent += '# Go to: Settings > Secrets and variables > Actions > New repository secret\n\n';

  Object.entries(secrets).forEach(([key, value]) => {
    secretsContent += `### ${key}\n`;
    if (key === 'YOUTUBE_SERVICE_ACCOUNT_JSON') {
      secretsContent += `Value (copy entire content):\n${value}\n\n`;
    } else {
      secretsContent += `Value: ${value}\n\n`;
    }
  });

  fs.writeFileSync(secretsFile, secretsContent);
  console.log(`📄 Secrets saved to: github-secrets.txt\n`);

  // Cleanup instructions
  console.log('STEP 4: Clean Up Local Files');
  console.log('-----------------------------\n');

  console.log('After all secrets are added to GitHub, delete these local files:');
  console.log('(Keep them safe if you need to test locally)\n');
  console.log('1. .env');
  console.log('2. youtube-service-account.json\n');

  const cleanup = await question('Do you want to remove these files now? (y/n): ');
  
  if (cleanup.toLowerCase() === 'y') {
    try {
      if (fs.existsSync(envPath)) {
        fs.unlinkSync(envPath);
        console.log('✅ Removed .env');
      }
      if (fs.existsSync(jsonPath)) {
        fs.unlinkSync(jsonPath);
        console.log('✅ Removed youtube-service-account.json');
      }
    } catch (error) {
      console.error('❌ Error deleting files:', error.message);
    }
  } else {
    console.log('⚠️  Files kept locally. Remember to delete them before sharing!\n');
  }

  // Summary
  console.log('\n✨ Setup Complete!\n');
  console.log('Summary:');
  console.log('--------');
  console.log(`✅ Repository: https://github.com/${username}/WorldUpdate30`);
  console.log(`✅ Secrets added: ${Object.keys(secrets).length} secrets`);
  console.log('✅ Code pushed to GitHub');
  console.log('✅ Ready for GitHub Actions automation\n');

  console.log('Next Steps:');
  console.log('-----------');
  console.log('1. GitHub Actions will run every day at 8:00 AM EST');
  console.log('2. First video will be generated and uploaded automatically');
  console.log('3. Monitor progress in Actions tab → Daily News Update\n');

  console.log('📺 Your channel will start posting automatically!');
  console.log('   Watch https://www.youtube.com/channel/YOUR_CHANNEL_ID\n');

  rl.close();
}

main().catch(console.error);
