# GitHub Repository Setup Guide

## Step 1: Create Repository on GitHub

1. **Visit**: https://github.com/new
2. **Fill in the form**:
   - Repository name: `WorldUpdate30`
   - Description: `World News in 30 seconds - Daily YouTube Shorts automation`
   - Visibility: **PUBLIC** (required for GitHub Actions free tier)
   - Initialize repository: Leave unchecked (you already have local code)
3. **Click**: "Create repository"

## Step 2: Connect Local Repository to GitHub

In your terminal, run these commands:

```powershell
cd "c:\Users\KAxel\OneDrive\Desktop\WorldUpdate30"

# Add the remote
git remote add origin https://github.com/kaxelson1/WorldUpdate30.git

# Rename branch to main
git branch -M main

# Push your code
git push -u origin main
```

You'll be prompted for GitHub credentials. Use:
- Username: Your GitHub username
- Password: Your GitHub personal access token (not your GitHub password)
  - Generate at: https://github.com/settings/tokens
  - Scopes needed: `repo` and `workflow`

## Step 3: Add GitHub Secrets

This is critical for the automation to work!

### Get Your Secret Values

The file `github-secrets.txt` in your project root contains all the secrets you need to add.

You can view it with:
```powershell
cat github-secrets.txt
```

### Add Secrets to GitHub

1. Go to: **https://github.com/kaxelson1/WorldUpdate30/settings/secrets/actions**
2. Click **New repository secret**
3. For each secret below, add:
   - **Name**: (exactly as shown)
   - **Value**: (from github-secrets.txt)
   - Click **Add secret**

### Required Secrets:

| Secret Name | Description |
|------------|-------------|
| `NEWSAPI_KEY` | Your NewsAPI key from newsapi.org |
| `NEWSDATA_KEY` | Your NewsData.io key from newsdata.io |
| `GUARDIAN_KEY` | Your Guardian API key from open-platform.theguardian.com |
| `YOUTUBE_SERVICE_ACCOUNT_JSON` | Base64-encoded service account JSON (in github-secrets.txt) |

### Optional Secrets:

| Secret Name | Value |
|------------|-------|
| `OPENAI_API_KEY` | Your OpenAI API key (for future enhancements) |

## Step 4: Verify Secrets Were Added

Go to your repository settings and confirm all 4 required secrets are listed (values are hidden for security).

## Step 5: Enable GitHub Actions

1. Go to your repository: **https://github.com/kaxelson1/WorldUpdate30**
2. Click the **Actions** tab
3. You should see "Daily News Update" workflow
4. Click it and verify it's enabled

## Step 6: Test the Workflow (Optional)

1. Go to **Actions** tab
2. Click **Daily News Update**
3. Click **Run workflow**
4. Select **main** branch
5. Click **Run workflow**
6. Wait ~5 minutes for it to complete

## Cleanup: Delete Local Files

⚠️ **IMPORTANT**: After verifying all secrets are in GitHub, delete these local files:

```powershell
cd "c:\Users\KAxel\OneDrive\Desktop\WorldUpdate30"

# Remove .env file
Remove-Item .env

# Remove service account JSON
Remove-Item youtube-service-account.json

# Verify they're deleted
git status
```

This ensures your sensitive credentials are never accidentally committed to Git.

## Troubleshooting

### "Permission denied (publickey)"
- You need to set up SSH keys or use HTTPS with a personal access token
- Generate token at: https://github.com/settings/tokens
- Use token as password when git prompts

### "Authentication failed"
- Make sure your GitHub username is correct
- Use a personal access token, not your password
- Token needs `repo` and `workflow` scopes

### Secrets not working
- Verify you copied the entire base64 string for YOUTUBE_SERVICE_ACCOUNT_JSON
- Make sure secret names are spelled exactly as shown (case-sensitive)
- GitHub requires secrets to be updated after adding them (no way to view them)

### Workflow not triggering
- Verify secrets are added correctly
- Check that repository is PUBLIC
- Make sure `daily-update.yml` is in `.github/workflows/`

## Next: Monitor Your First Run

Once everything is set up:

1. The workflow will run daily at **8:00 AM EST** automatically
2. You can manually trigger it in the Actions tab
3. Watch for videos appearing on your YouTube channel

---

**Setup complete!** Your WorldUpdate30 automation is now live! 🚀📺