#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);
require('dotenv').config();

class VideoGenerator {
  constructor() {
    this.width = parseInt(process.env.VIDEO_WIDTH) || 1080;
    this.height = parseInt(process.env.VIDEO_HEIGHT) || 1920;
    this.fps = parseInt(process.env.VIDEO_FPS) || 30;
    this.duration = parseInt(process.env.VIDEO_DURATION) || 30;
  }

  async loadLatestNews() {
    const contentDir = path.join(__dirname, '..', 'src', 'content');
    const files = await fs.readdir(contentDir);
    const newsFiles = files.filter(f => f.endsWith('-news.json')).sort().reverse();

    if (newsFiles.length === 0) {
      throw new Error('No news files found. Run fetch-news.js first.');
    }

    const latestFile = path.join(contentDir, newsFiles[0]);
    const data = await fs.readFile(latestFile, 'utf8');
    return JSON.parse(data);
  }

  createScriptContent(articles) {
    const headlines = articles.slice(0, 5).map((article, i) =>
      `${i + 1}. ${article.title}`
    ).join('\n\n');

    return `World News Update - ${new Date().toLocaleDateString()}

${headlines}

#WorldNews #DailyNews #NewsUpdate`;
  }

  async generateVideo(newsData) {
    const date = newsData.date;
    const outputPath = path.join(__dirname, '..', 'videos', `${date}-news.mp4`);

    // Create FFmpeg command for text overlay video
    const ffmpegCmd = this.buildFFmpegCommand(newsData, outputPath);

    console.log('Generating video with FFmpeg...');
    console.log(`Command: ${ffmpegCmd}`);

    try {
      await execAsync(ffmpegCmd);
      console.log(`Video generated successfully: ${outputPath}`);
      return outputPath;
    } catch (error) {
      console.error('FFmpeg error:', error.stderr);
      throw new Error(`Video generation failed: ${error.message}`);
    }
  }

  buildFFmpegCommand(newsData, outputPath) {
    const articles = newsData.articles.slice(0, 5);
    const duration = this.duration;
    const segmentDuration = duration / articles.length;

    // Create a black background with text overlays
    let filterComplex = '';

    articles.forEach((article, i) => {
      const startTime = i * segmentDuration;
      const endTime = (i + 1) * segmentDuration;

      // Escape special characters for FFmpeg
      const title = article.title.replace(/'/g, "\\'").replace(/:/g, '\\:');
      const source = article.source.replace(/'/g, "\\'").replace(/:/g, '\\:');

      if (i === 0) {
        // First segment: Add title and first headline
        filterComplex += `color=black:${this.width}x${this.height}:d=${duration}[bg];`;
        filterComplex += `[bg]drawtext=text='WORLD NEWS UPDATE':fontcolor=white:fontsize=72:fontfile=/System/Library/Fonts/Arial.ttf:x=(w-text_w)/2:y=100:enable='between(t,0,${segmentDuration})'[title];`;
        filterComplex += `[title]drawtext=text='${title}':fontcolor=white:fontsize=48:fontfile=/System/Library/Fonts/Arial.ttf:x=(w-text_w)/2:y=(h/2)-100:enable='between(t,0,${segmentDuration})'[text${i}];`;
      } else {
        // Subsequent segments: Just the headline
        filterComplex += `[text${i-1}]drawtext=text='${title}':fontcolor=white:fontsize=48:fontfile=/System/Library/Fonts/Arial.ttf:x=(w-text_w)/2:y=(h/2)-100:enable='between(t,${startTime},${endTime})'[text${i}];`;
      }

      // Add source attribution
      if (i === articles.length - 1) {
        filterComplex += `[text${i}]drawtext=text='Source: ${source}':fontcolor=gray:fontsize=36:fontfile=/System/Library/Fonts/Arial.ttf:x=(w-text_w)/2:y=h-150:enable='between(t,${startTime},${endTime})'[final];`;
      }
    });

    const outputFilter = filterComplex.includes('[final]') ? '[final]' : `[text${articles.length-1}]`;

    return `ffmpeg -f lavfi -i color=black:${this.width}x${this.height}:d=${duration} -filter_complex "${filterComplex}" -c:v libx264 -t ${duration} -pix_fmt yuv420p -r ${this.fps} "${outputPath}" -y`;
  }

  async createScriptFile(newsData) {
    const scriptContent = this.createScriptContent(newsData.articles);
    const date = newsData.date;
    const scriptPath = path.join(__dirname, '..', 'videos', `${date}-script.txt`);

    await fs.writeFile(scriptPath, scriptContent);
    console.log(`Script saved to: ${scriptPath}`);
    return scriptPath;
  }
}

// CLI interface
async function main() {
  try {
    const generator = new VideoGenerator();
    const newsData = await generator.loadLatestNews();

    console.log(`Generating video for ${newsData.date} with ${newsData.articles.length} articles...`);

    // Generate video
    const videoPath = await generator.generateVideo(newsData);

    // Create script file
    const scriptPath = await generator.createScriptFile(newsData);

    console.log('\nVideo generation complete!');
    console.log(`Video: ${videoPath}`);
    console.log(`Script: ${scriptPath}`);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = VideoGenerator;