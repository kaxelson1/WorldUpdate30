# WorldUpdate30 - World News in 30 Seconds

Daily automated YouTube Shorts channel delivering world news highlights in 30-second videos.

## Features

- **Multi-Source News Aggregation**: Rotates between NewsAPI, NewsData.io, and The Guardian APIs
- **Automated Video Generation**: Creates vertical 9:16 aspect ratio videos with FFmpeg
- **Daily Scheduling**: Posts new videos every day at 8:00 AM EST/EDT
- **YouTube Integration**: Automatic upload to YouTube with proper metadata and tags

## Project Structure

```
worldupdate30/
├── scripts/
│   ├── fetch-news.js      # Fetches news from multiple APIs
│   ├── generate-video.js  # Creates videos with FFmpeg
│   └── upload-youtube.js  # Uploads to YouTube
├── src/content/           # Generated news data
├── videos/               # Generated video files
├── assets/               # Background images/audio (future)
├── .github/workflows/    # GitHub Actions automation
└── .env.example         # Environment configuration template
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and fill in your API keys:

```bash
cp .env.example .env
```

### 3. Get API Keys

#### News APIs (choose at least one):
- **NewsAPI**: Get free API key at [newsapi.org](https://newsapi.org)
- **NewsData.io**: Get free API key at [newsdata.io](https://newsdata.io)
- **The Guardian**: Get free API key at [open-platform.theguardian.com](https://open-platform.theguardian.com)

#### YouTube API (Service Account):
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable **YouTube Data API v3**
4. Go to **Credentials** → **Create Credentials** → **Service Account**
5. Fill in service account details and create
6. Click **Create Key** → **JSON** and download the file
7. Save the JSON file as `youtube-service-account.json` in the project root
8. The service account will need "Editor" or "YouTube Content Manager" role

### 4. Test the System

```bash
# Test news fetching
npm run dev

# Test full pipeline (fetch + generate)
npm run test
```

## Usage

### Manual Commands

```bash
# Fetch latest news
npm run fetch

# Generate video from latest news
npm run generate

# Upload latest video to YouTube
npm run upload

# Run full daily schedule
npm run schedule
```

### Automation

The system is designed to run automatically via GitHub Actions. The workflow:

1. **Daily at 8:00 AM EST**: Fetches latest news
2. **Generates video**: Creates 30-second news highlight
3. **Uploads to YouTube**: Posts as a Short with proper metadata

## Video Format

- **Resolution**: 1080x1920 (9:16 aspect ratio for YouTube Shorts)
- **Duration**: 30 seconds
- **Frame Rate**: 30 FPS
- **Format**: MP4 with H.264 encoding
- **Content**: Text overlays on black background with 5 top headlines

## Scheduling

Videos are posted daily at 8:00 AM Eastern Time. The GitHub Actions workflow handles:

- Timezone conversion (EST/EDT)
- Error handling and retries
- Logging and notifications

## Customization

### Video Settings

Edit `.env` to customize:
- `VIDEO_WIDTH`: Video width (default: 1080)
- `VIDEO_HEIGHT`: Video height (default: 1920)
- `VIDEO_FPS`: Frame rate (default: 30)
- `VIDEO_DURATION`: Duration in seconds (default: 30)

### News Sources

Modify `scripts/fetch-news.js` to:
- Add new news APIs
- Change article filtering logic
- Adjust number of headlines per video

## Troubleshooting

### Common Issues

1. **No news articles fetched**
   - Check API keys are valid and have quota remaining
   - Verify internet connection
   - Try different news APIs

2. **Video generation fails**
   - Ensure FFmpeg is installed: `ffmpeg -version`
   - Check file permissions in videos/ directory
   - Verify news data exists from previous step

3. **YouTube upload fails**
   - Verify OAuth credentials are correct
   - Check YouTube API quota
   - Ensure channel has upload permissions

### Logs

Check the GitHub Actions logs for detailed error information when running automated schedules.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- Check the troubleshooting section above
- Review GitHub Actions workflow logs
- Test individual components manually

---

**WorldUpdate30** - Automated daily world news in 30 seconds 🎥🌍