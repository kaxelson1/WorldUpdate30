#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

class SetupWizard {
  async checkPrerequisites() {
    console.log('🔍 Checking prerequisites...\n');

    const checks = [
      { name: 'Node.js', command: 'node --version', required: true },
      { name: 'npm', command: 'npm --version', required: true },
      { name: 'FFmpeg', command: 'ffmpeg -version', required: true },
      { name: 'Git', command: 'git --version', required: true }
    ];

    for (const check of checks) {
      try {
        await execAsync(check.command);
        console.log(`✅ ${check.name} is installed`);
      } catch (error) {
        if (check.required) {
          console.log(`❌ ${check.name} is required but not found`);
          console.log(`   Please install ${check.name} and run this script again.`);
          process.exit(1);
        } else {
          console.log(`⚠️  ${check.name} not found (optional)`);
        }
      }
    }

    console.log('');
  }

  async createEnvFile() {
    const envPath = path.join(__dirname, '..', '.env');
    const examplePath = path.join(__dirname, '..', '.env.example');

    try {
      await fs.access(envPath);
      console.log('⚠️  .env file already exists, skipping creation');
    } catch {
      const exampleContent = await fs.readFile(examplePath, 'utf8');
      await fs.writeFile(envPath, exampleContent);
      console.log('✅ Created .env file from template');
      console.log('   📝 Please edit .env and add your API keys');
    }

    console.log('');
  }

  async installDependencies() {
    console.log('📦 Installing dependencies...\n');

    try {
      await execAsync('npm install');
      console.log('✅ Dependencies installed successfully\n');
    } catch (error) {
      console.error('❌ Failed to install dependencies:', error.message);
      process.exit(1);
    }
  }

  async testConfiguration() {
    console.log('🧪 Testing configuration...\n');

    // Test environment variables
    const required = ['NEWSAPI_KEY', 'NEWSDATA_KEY', 'GUARDIAN_KEY'];
    const hasAtLeastOneNewsAPI = required.some(key => process.env[key]);

    if (!hasAtLeastOneNewsAPI) {
      console.log('⚠️  No news API keys configured');
      console.log('   At least one news API key is required for the system to work');
      console.log('   Available APIs: NewsAPI, NewsData.io, The Guardian\n');
    } else {
      console.log('✅ At least one news API key is configured');
    }

    const youtubeVars = ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN'];
    const hasYouTube = youtubeVars.every(key => process.env[key]);

    if (!hasYouTube) {
      console.log('⚠️  YouTube API credentials not fully configured');
      console.log('   YouTube upload will not work until credentials are added\n');
    } else {
      console.log('✅ YouTube API credentials are configured');
    }
  }

  async runInitialTest() {
    console.log('🚀 Running initial test...\n');

    try {
      // Test news fetching in test mode
      console.log('Testing news fetching...');
      await execAsync('npm run dev');

      console.log('✅ News fetching test passed\n');

      // Test video generation
      console.log('Testing video generation...');
      await execAsync('npm run generate');

      console.log('✅ Video generation test passed\n');

      console.log('🎉 All tests passed! Your WorldUpdate30 system is ready.');
      console.log('\nNext steps:');
      console.log('1. Set up GitHub repository and add secrets');
      console.log('2. Configure YouTube API credentials');
      console.log('3. Test manual upload: npm run upload');
      console.log('4. Push to GitHub to enable daily automation\n');

    } catch (error) {
      console.log('⚠️  Some tests failed. This is normal if API keys are not configured yet.');
      console.log('   Run the tests again after adding your API keys.\n');
    }
  }

  async showNextSteps() {
    console.log('📋 Next Steps:\n');

    console.log('1. 📝 Configure API Keys:');
    console.log('   - Edit .env file with your API keys');
    console.log('   - Get NewsAPI key: https://newsapi.org');
    console.log('   - Get NewsData key: https://newsdata.io');
    console.log('   - Get Guardian key: https://open-platform.theguardian.com\n');

    console.log('2. 📺 Set up YouTube API:');
    console.log('   - Go to Google Cloud Console');
    console.log('   - Enable YouTube Data API v3');
    console.log('   - Create OAuth 2.0 credentials');
    console.log('   - Add credentials to .env\n');

    console.log('3. 🚀 Deploy to GitHub:');
    console.log('   - Create GitHub repository');
    console.log('   - Push this code to GitHub');
    console.log('   - Add API keys as GitHub Secrets');
    console.log('   - Enable GitHub Actions\n');

    console.log('4. 🧪 Test the System:');
    console.log('   npm run dev     # Test news fetching');
    console.log('   npm run test    # Test full pipeline');
    console.log('   npm run upload  # Test YouTube upload\n');

    console.log('📖 For detailed instructions, see README.md\n');
  }
}

async function main() {
  console.log('🌍 WorldUpdate30 Setup Wizard\n');
  console.log('================================\n');

  const wizard = new SetupWizard();

  try {
    await wizard.checkPrerequisites();
    await wizard.createEnvFile();
    await wizard.installDependencies();
    await wizard.testConfiguration();
    await wizard.runInitialTest();
    await wizard.showNextSteps();

    console.log('✨ Setup complete! Welcome to WorldUpdate30 🎉\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}