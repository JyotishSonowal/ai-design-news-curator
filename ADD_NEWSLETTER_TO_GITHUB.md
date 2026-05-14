# Adding Newsletter to GitHub - Quick Guide

## If You Haven't Set Up Git Yet

Follow the main [GITHUB_SHARING_GUIDE.md](./GITHUB_SHARING_GUIDE.md) first to initialize your repository.

## If Git is Already Initialized

Run these commands to add your newsletter file:

```bash
cd ~/Documents/Bob/ai-design-news-curator

# Check current status
git status

# Add the newsletter file
git add newsletters/ai-design-news-2026-05-13.html

# Commit with a descriptive message
git commit -m "Add AI Design News newsletter for 2026-05-13"

# Push to GitHub
git push
```

## To Add All Newsletter Files at Once

If you have multiple newsletters:

```bash
# Add all files in newsletters directory
git add newsletters/

# Commit
git commit -m "Add all newsletters"

# Push
git push
```

## Sharing the Newsletter with Your Team

Once pushed to GitHub, your team can access it:

### Option 1: Direct GitHub Link
Share the file URL:
```
https://github.com/YOUR_USERNAME/ai-design-news-curator/blob/main/newsletters/ai-design-news-2026-05-13.html
```

### Option 2: GitHub Pages (Live Preview)
If you enabled GitHub Pages, the newsletter will be live at:
```
https://YOUR_USERNAME.github.io/ai-design-news-curator/newsletters/ai-design-news-2026-05-13.html
```

### Option 3: Raw HTML Download
Team members can download the raw HTML:
```
https://raw.githubusercontent.com/YOUR_USERNAME/ai-design-news-curator/main/newsletters/ai-design-news-2026-05-13.html
```

## Viewing the Newsletter

Team members can:
1. Clone the repository
2. Open `newsletters/ai-design-news-2026-05-13.html` in their browser
3. Or view it directly via GitHub Pages (if enabled)

---

**Next Steps:** Run the commands above to add your newsletter to GitHub!