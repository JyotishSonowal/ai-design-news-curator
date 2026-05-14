# Quick Start Guide

Get your AI Design News Curator running in 2 minutes!

## Installation

```bash
cd /Users/jyotishsonowal/Documents/Bob/ai-design-news-curator
npm install
```

## Run It!

```bash
npm start
```

That's it! The system will:
1. ✅ Fetch articles from 15+ design and AI sources
2. 🎯 Filter for UX/Product Design relevance
3. 📰 Generate beautiful newsletters
4. 💾 Save them in `newsletters/` directory

## View Your Newsletter

```bash
open newsletters/ai-design-news-*.html
```

## Common Commands

```bash
# Last 7 days (default)
npm start

# Last 30 days
npm start -- --days 30

# Specific date range
npm start -- --start 2026-05-01 --end 2026-05-08

# HTML only
npm start -- --format html

# Clear cache and fetch fresh
npm start -- --clear-cache
```

## What You'll Get

### 📧 HTML Newsletter
- Beautiful, professional design
- Organized by category
- Relevance scores
- Direct links to articles

### 📝 Markdown Newsletter
- Easy to share in Slack/Teams
- Clean, readable format
- All article details

### 📊 JSON Data
- Raw data for further processing
- Complete article metadata
- Statistics included

## Customize

Edit `config.json` to:
- Add/remove news sources
- Adjust keywords
- Change relevance threshold
- Modify categories

## Schedule It

### macOS/Linux (cron)
```bash
# Weekly on Monday at 9 AM
0 9 * * 1 cd /Users/jyotishsonowal/Documents/Bob/ai-design-news-curator && npm start
```

### Add to crontab
```bash
crontab -e
# Paste the line above
```

## Troubleshooting

### No articles found
```bash
# Try longer date range
npm start -- --days 30

# Clear cache
npm start -- --clear-cache
```

### Too many irrelevant articles
Edit `config.json`:
```json
{
  "filters": {
    "minRelevanceScore": 0.7  // Increase from 0.5
  }
}
```

## Next Steps

1. ✅ Review your first newsletter
2. 📝 Customize keywords in config.json
3. ⏰ Set up scheduling
4. 📧 Share with your team!

---

**Need more help?** Check README.md for complete documentation.