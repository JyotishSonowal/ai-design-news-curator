# AI Design News Curator

Automated news aggregator that curates AI-related content relevant to UX and Product Design professionals.

## Overview

This tool automatically:
- 📰 Aggregates news from 20+ design and AI sources
- 🎯 Filters for UX/Product Design relevance
- 🤖 Uses AI to score and categorize content
- 📧 Generates beautiful HTML newsletters
- ⏰ Runs on schedule (daily/weekly)
- 🚀 No API keys or approvals needed for basic features

## Features

### News Sources

**Design Publications:**
- UX Collective
- Nielsen Norman Group
- Smashing Magazine
- A List Apart
- UX Design.cc
- Designer News

**AI & Tech News:**
- TechCrunch (AI section)
- The Verge (AI section)
- MIT Technology Review
- VentureBeat AI
- AI News

**Company Blogs:**
- OpenAI Blog
- Google AI Blog
- Anthropic Blog
- Figma Blog
- Adobe Blog
- Sketch Blog

**Research & Academia:**
- arXiv (HCI papers)
- ACM Digital Library
- Papers with Code

**Community:**
- Reddit (r/UXDesign, r/artificial)
- Hacker News
- Product Hunt

### Content Categories

- 🎨 **AI Tools for Designers** - New AI-powered design tools
- 🔧 **Design Workflows** - AI integration in design processes
- 👥 **UX Implications** - How AI affects user experience
- 🏗️ **Product Design** - AI in product development
- ♿ **Accessibility** - AI and inclusive design
- 📐 **Design Systems** - AI-assisted design systems
- 🔬 **Research** - Latest UX/AI research
- 💡 **Case Studies** - Real-world implementations

### Newsletter Formats

- **HTML** - Professional, styled newsletter
- **Markdown** - Easy to share in Slack/Teams
- **JSON** - Raw data for further processing
- **Email** - Direct email delivery (optional)

## Quick Start

```bash
# Install dependencies
npm install

# Run once to generate newsletter
npm start

# Run with custom date range
npm start -- --days 7

# Run in watch mode (auto-updates)
npm run dev
```

## Configuration

Edit `config.json` to customize:

```json
{
  "sources": {
    "enabled": ["ux-collective", "techcrunch-ai", "figma-blog"],
    "disabled": []
  },
  "filters": {
    "keywords": ["ai", "machine learning", "ux", "design"],
    "minRelevanceScore": 0.6
  },
  "newsletter": {
    "title": "AI × Design Weekly",
    "frequency": "weekly"
  }
}
```

## How It Works

1. **Fetch** - Retrieves articles from RSS feeds and web sources
2. **Filter** - Applies keyword and relevance filtering
3. **Score** - AI-powered relevance scoring (optional)
4. **Categorize** - Groups articles by topic
5. **Generate** - Creates beautiful newsletters
6. **Deliver** - Saves locally or sends via email

## Requirements

- Node.js 18+
- Internet connection
- Optional: OpenAI API key for enhanced filtering

## Output

Newsletters saved in `newsletters/` directory:
- `ai-design-news-2026-05-08.html`
- `ai-design-news-2026-05-08.md`
- `ai-design-news-2026-05-08.json`

## Scheduling

### macOS/Linux (cron)
```bash
# Weekly on Monday at 9 AM
0 9 * * 1 cd /path/to/project && npm start
```

### Windows (Task Scheduler)
Create a task that runs `npm start` on your schedule.

## Advanced Features

### AI-Powered Filtering (Optional)

Add OpenAI API key to `.env`:
```
OPENAI_API_KEY=sk-...
```

This enables:
- Better relevance scoring
- Automatic summarization
- Smart categorization
- Duplicate detection

### Email Delivery (Optional)

Configure email in `.env`:
```
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Custom Sources

Add your own sources in `config.json`:
```json
{
  "customSources": [
    {
      "name": "My Design Blog",
      "url": "https://example.com/feed.xml",
      "type": "rss"
    }
  ]
}
```

## Examples

### Generate Weekly Newsletter
```bash
npm start -- --days 7
```

### Focus on Specific Topics
```bash
npm start -- --categories "ai-tools,design-workflows"
```

### Export as Markdown Only
```bash
npm start -- --format markdown
```

## Troubleshooting

### No articles found
- Check internet connection
- Verify RSS feeds are accessible
- Adjust relevance score threshold

### Too many irrelevant articles
- Increase `minRelevanceScore` in config
- Add more specific keywords
- Enable AI-powered filtering

## Privacy & Ethics

- ✅ Uses public RSS feeds and APIs
- ✅ Respects robots.txt
- ✅ No personal data collection
- ✅ Proper attribution in newsletters
- ✅ Rate limiting to avoid overload

## License

MIT

## Contributing

Suggestions for new sources or features? Open an issue!

---

**Created for:** UX and Product Design professionals who want to stay updated on AI developments relevant to their work.