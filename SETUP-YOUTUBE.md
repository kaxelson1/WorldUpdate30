# YouTube Service Account Setup Guide

This guide explains how to set up the YouTube Service Account for automated video uploads.

## Why Service Account?

Service Accounts are ideal for **server-side automation** (like GitHub Actions) because:
- ✅ No user authentication required
- ✅ No redirect URIs needed
- ✅ Key-based authentication (more secure)
- ✅ Perfect for headless/automated posting

## Prerequisites

- Google Cloud Project (free tier available)
- YouTube Channel (where videos will be posted)
- Access to your Google Cloud Console

## Step-by-Step Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click the project dropdown at the top
3. Click **NEW PROJECT**
4. Enter project name: `WorldUpdate30`
5. Click **CREATE**
6. Wait for the project to be created and selected

### 2. Enable YouTube Data API v3

1. In Cloud Console, go to **APIs & Services** → **Library**
2. Search for **YouTube Data API v3**
3. Click on it and click **ENABLE**
4. Wait for it to be enabled

### 3. Create a Service Account

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **Service Account**
3. Fill in the following:
   - **Service account name**: `WorldUpdate30`
   - **Service account ID**: Auto-filled
   - **Description**: `Automated YouTube Shorts uploader for news`
4. Click **CREATE AND CONTINUE**
5. Click **CONTINUE** (you don't need to add a user)
6. Click **DONE**

### 4. Create and Download JSON Key

1. In **Credentials**, find your service account in the list
2. Click on the service account name
3. Go to the **KEYS** tab
4. Click **ADD KEY** → **Create new key**
5. Select **JSON**
6. Click **CREATE**
7. The JSON file will download automatically
8. **Save this file as `youtube-service-account.json` in the project root**

### 5. Give Service Account YouTube Access

1. Go to your YouTube Studio: https://studio.youtube.com
2. Go to **Settings** → **Channel** → **Advanced settings**
3. Scroll to **Permissions** 
4. Add the service account email (looks like: `worldupdate30@PROJECT_ID.iam.gserviceaccount.com`)
5. Grant **Manager** or **Content Manager** role

Or use Google Cloud Console:
1. Go to **IAM & Admin** → **IAM**
2. Click **+ GRANT ACCESS**
3. Paste the service account email
4. Select role: **Editor** or **YouTube Content Manager**
5. Click **SAVE**

### 6. Update Your Project

Replace the downloaded JSON file in your project:

```bash
# Local testing
# Copy the json file to the project root
cp ~/Downloads/worldnewsin30-*.json ./youtube-service-account.json

# Test it works
npm run dev  # Test news fetching
npm run test # Test full pipeline
```

## GitHub Actions Deployment

The service account JSON contains sensitive credentials. Here's how to safely deploy:

### Option 1: Store JSON as GitHub Secret (Recommended)

1. **Encode the JSON file in base64**:
   ```bash
   # Windows PowerShell
   $content = Get-Content youtube-service-account.json -Raw
   $encoded = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($content))
   $encoded | Set-Clipboard
   ```

   Or on Mac/Linux:
   ```bash
   cat youtube-service-account.json | base64 | pbcopy
   ```

2. **Add to GitHub Secrets**:
   - Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
   - Click **New repository secret**
   - Name: `YOUTUBE_SERVICE_ACCOUNT_JSON`
   - Value: Paste the base64-encoded content
   - Click **Add secret**

3. **GitHub Actions will automatically decode and create the file** before running the upload step.

### Option 2: Keep JSON File Locally Only

If you prefer not to store the JSON in GitHub:

1. Add `youtube-service-account.json` to `.gitignore` (already done)
2. Keep the file locally for testing: `npm run upload`
3. For GitHub Actions, set up OAuth2 credentials instead
4. Or manually run the workflow with the file

## Testing Locally

Once you have the service account JSON:

```bash
# Test news fetching
npm run fetch

# Test video generation
npm run generate

# Test YouTube upload
npm run upload
```

Watch for success message:
```
Video uploaded successfully! Video ID: dQw4w9WgXcQ
Video uploaded as Short (auto-detected by YouTube based on duration/aspect ratio)
```

## Troubleshooting

### Error: "Service Account authentication failed"

- Check that `youtube-service-account.json` is in the project root
- Verify the JSON file is valid (not corrupted)
- Ensure the service account has YouTube API permissions

### Error: "permission denied"

- Verify the service account has been added to your YouTube channel
- Check the service account has "Manager" or "Content Manager" role
- Wait a few minutes for permissions to propagate

### Error: "API quota exceeded"

- YouTube API has free quotas
- Check your quota at: Google Cloud Console → **APIs & Services** → **Quotas**
- Each upload uses ~1500 quota units
- Default quota is 10,000 units/day

### Video not appearing as Short

- Verify video is exactly 1080×1920 (9:16 aspect ratio)
- Check duration is between 15-60 seconds
- Wait a few minutes for YouTube to process
- Manually mark as Short in YouTube Studio if needed

## Security Notes

⚠️ **IMPORTANT**: 
- **NEVER** commit `youtube-service-account.json` to Git
- **NEVER** share the JSON file or its contents
- The file is already in `.gitignore` - don't remove it
- Regenerate the key if it's ever exposed
- Consider rotating the key periodically

## Support

For detailed YouTube API documentation:
- [YouTube Data API Documentation](https://developers.google.com/youtube/v3)
- [Service Accounts Guide](https://cloud.google.com/docs/authentication/production)

---

**Setup complete!** Your service account is ready for automated YouTube uploads. 🚀📹