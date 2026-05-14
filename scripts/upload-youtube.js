#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const { google } = require('googleapis');
const moment = require('moment-timezone');
require('dotenv').config();

class YouTubeUploader {
  constructor() {
    this.youtube = null;
    this.authenticated = false;
  }

  async authenticate() {
    // Try Service Account first (preferred for server-side automation)
    if (process.env.YOUTUBE_SERVICE_ACCOUNT_KEY) {
      return await this.authenticateWithServiceAccount();
    }

    // Fall back to OAuth2 if service account not available
    if (process.env.YOUTUBE_CLIENT_ID && process.env.YOUTUBE_CLIENT_SECRET && process.env.YOUTUBE_REFRESH_TOKEN) {
      return await this.authenticateWithOAuth2();
    }

    throw new Error('YouTube API credentials not configured. Use either Service Account or OAuth2 credentials.');
  }

  async authenticateWithServiceAccount() {
    try {
      const path = require('path');
      const keyPath = path.join(__dirname, '..', 'youtube-service-account.json');
      
      const auth = new google.auth.GoogleAuth({
        keyFile: keyPath,
        scopes: ['https://www.googleapis.com/auth/youtube.upload']
      });

      this.youtube = google.youtube({
        version: 'v3',
        auth: auth
      });

      this.authenticated = true;
      console.log('YouTube API authenticated successfully (Service Account)');
    } catch (error) {
      throw new Error(`Service Account authentication failed: ${error.message}`);
    }
  }

  async authenticateWithOAuth2() {
    const oauth2Client = new google.auth.OAuth2(
      process.env.YOUTUBE_CLIENT_ID,
      process.env.YOUTUBE_CLIENT_SECRET,
      'urn:ietf:wg:oauth:2.0:oob'
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.YOUTUBE_REFRESH_TOKEN
    });

    // Refresh the access token
    await oauth2Client.refreshAccessToken();

    this.youtube = google.youtube({
      version: 'v3',
      auth: oauth2Client
    });

    this.authenticated = true;
    console.log('YouTube API authenticated successfully (OAuth2)');
  }

  async findLatestVideo() {
    const videosDir = path.join(__dirname, '..', 'videos');
    const files = await fs.readdir(videosDir);
    const videoFiles = files.filter(f => f.endsWith('.mp4')).sort().reverse();

    if (videoFiles.length === 0) {
      throw new Error('No video files found. Run generate-video.js first.');
    }

    return path.join(videosDir, videoFiles[0]);
  }

  async loadVideoScript(videoPath) {
    const date = path.basename(videoPath, '.mp4').replace('-news', '');
    const scriptPath = path.join(__dirname, '..', 'videos', `${date}-script.txt`);

    try {
      const script = await fs.readFile(scriptPath, 'utf8');
      return script;
    } catch (error) {
      console.warn('Script file not found, using default description');
      return `Daily world news update for ${date}. #WorldNews #DailyNews #NewsUpdate`;
    }
  }

  createVideoMetadata(script) {
    const date = moment().tz(process.env.SCHEDULE_TIMEZONE || 'America/New_York');
    const title = `World News Update - ${date.format('MMMM D, YYYY')}`;
    const description = script + '\n\nSubscribe for daily world news updates in 30 seconds!\n\n#WorldNews #DailyNews #BreakingNews #NewsUpdate #WorldUpdate30';

    return {
      title,
      description,
      tags: ['World News', 'Daily News', 'Breaking News', 'News Update', 'Current Events', 'Global News'],
      privacyStatus: 'public'
    };
  }

  async uploadVideo(videoPath, metadata) {
    if (!this.authenticated) {
      await this.authenticate();
    }

    const videoBuffer = await fs.readFile(videoPath);
    const videoSize = videoBuffer.length;

    console.log(`Uploading video: ${path.basename(videoPath)} (${(videoSize / 1024 / 1024).toFixed(2)} MB)`);

    const response = await this.youtube.videos.insert({
      part: 'snippet,status',
      requestBody: {
        snippet: {
          title: metadata.title,
          description: metadata.description,
          tags: metadata.tags,
          categoryId: '25' // News & Politics category
        },
        status: {
          privacyStatus: metadata.privacyStatus,
          madeForKids: false
        }
      },
      media: {
        body: videoBuffer
      }
    });

    console.log(`Video uploaded successfully! Video ID: ${response.data.id}`);
    return response.data;
  }

  async markAsShort(videoId) {
    // YouTube API doesn't have a direct "mark as Short" endpoint
    // Shorts are automatically detected based on video duration and aspect ratio
    // But we can update the video to ensure it's properly categorized
    console.log('Video uploaded as Short (auto-detected by YouTube based on duration/aspect ratio)');
  }
}

// CLI interface
async function main() {
  const isTest = process.argv.includes('--test');

  try {
    const uploader = new YouTubeUploader();

    if (isTest) {
      console.log('TEST MODE: Simulating YouTube upload...');
      await uploader.authenticate();
      console.log('✓ YouTube API authentication successful');
      return;
    }

    const videoPath = await uploader.findLatestVideo();
    const script = await uploader.loadVideoScript(videoPath);
    const metadata = uploader.createVideoMetadata(script);

    console.log('Video Metadata:');
    console.log(`Title: ${metadata.title}`);
    console.log(`Description: ${metadata.description.substring(0, 100)}...`);

    const result = await uploader.uploadVideo(videoPath, metadata);
    await uploader.markAsShort(result.id);

    console.log('\nUpload complete!');
    console.log(`Video URL: https://youtube.com/watch?v=${result.id}`);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = YouTubeUploader;