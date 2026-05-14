import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { format } from 'date-fns';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Newsletter Generator
 * Creates beautiful newsletters in multiple formats
 */
class NewsletterGenerator {
  constructor(config) {
    this.config = config;
    this.outputDir = path.join(__dirname, '..', config.output.directory);
    
    // Create output directory if it doesn't exist
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Generate newsletter in all configured formats
   * @param {Array} articles - Filtered articles
   * @param {Object} stats - Statistics
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Object} Paths to generated files
   */
  async generate(articles, stats, startDate, endDate) {
    const timestamp = format(new Date(), 'yyyy-MM-dd');
    const outputs = {};

    console.log(`\n📰 Generating newsletter...`);

    if (this.config.output.formats.includes('html')) {
      const htmlPath = path.join(this.outputDir, `ai-design-news-${timestamp}.html`);
      await this.generateHTML(articles, stats, startDate, endDate, htmlPath);
      outputs.html = htmlPath;
    }

    if (this.config.output.formats.includes('markdown')) {
      const mdPath = path.join(this.outputDir, `ai-design-news-${timestamp}.md`);
      await this.generateMarkdown(articles, stats, startDate, endDate, mdPath);
      outputs.markdown = mdPath;
    }

    if (this.config.output.formats.includes('json')) {
      const jsonPath = path.join(this.outputDir, `ai-design-news-${timestamp}.json`);
      await this.generateJSON(articles, stats, startDate, endDate, jsonPath);
      outputs.json = jsonPath;
    }

    if (this.config.output.formats.includes('pdf')) {
      const pdfPath = path.join(this.outputDir, `ai-design-news-${timestamp}.pdf`);
      await this.generatePDF(articles, startDate, endDate, pdfPath);
      outputs.pdf = pdfPath;
    }

    return outputs;
  }

  /**
   * Generate HTML newsletter
   */
  async generateHTML(articles, stats, startDate, endDate, outputPath) {
    const groupedArticles = this.groupArticlesByCategory(articles);
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.config.newsletter.title}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #e8eaed;
            background: #0a0e14;
            margin: 0;
        }
        .container {
            display: flex;
            min-height: 100vh;
            max-width: 1400px;
            margin: 0 auto;
            background: #0f1419;
        }
        .sidebar {
            width: 280px;
            background: #0a0e14;
            color: #e8eaed;
            padding: 40px 24px;
            position: sticky;
            top: 0;
            height: 100vh;
            overflow-y: auto;
            border-right: 1px solid #1e2530;
        }
        .sidebar::-webkit-scrollbar {
            width: 6px;
        }
        .sidebar::-webkit-scrollbar-thumb {
            background: #1e2530;
            border-radius: 3px;
        }
        .logo {
            margin-bottom: 40px;
        }
        .logo h1 {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
            color: #ffffff;
            letter-spacing: -0.5px;
        }
        .logo p {
            font-size: 13px;
            color: #8b92a0;
            font-weight: 400;
        }
        .filter-section {
            margin-bottom: 32px;
        }
        .filter-title {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1.2px;
            color: #5a6270;
            margin-bottom: 16px;
            font-weight: 600;
        }
        .filter-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            margin-bottom: 4px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s ease;
            background: transparent;
            border: 1px solid transparent;
        }
        .filter-item:hover {
            background: #1a1f2b;
            border-color: #2a3140;
        }
        .filter-item.active {
            background: #1a1f2b;
            border-color: #ff6b35;
        }
        .filter-label {
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 10px;
            color: #e8eaed;
            font-weight: 500;
        }
        .filter-count {
            font-size: 12px;
            background: #1e2530;
            color: #8b92a0;
            padding: 3px 10px;
            border-radius: 12px;
            font-weight: 600;
        }
        .filter-item.active .filter-count {
            background: #ff6b35;
            color: #ffffff;
        }
        .stats-mini {
            margin-top: 40px;
            padding-top: 24px;
            border-top: 1px solid #1e2530;
        }
        .stat-mini {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 13px;
            color: #8b92a0;
        }
        .stat-mini-value {
            font-weight: 600;
            color: #e8eaed;
        }
        .main-content {
            flex: 1;
            overflow-y: auto;
            background: #0f1419;
        }
        .header {
            background: #0a0e14;
            color: #ffffff;
            padding: 60px 48px 40px;
            border-bottom: 1px solid #1e2530;
        }
        .header h2 {
            font-size: 42px;
            font-weight: 700;
            margin-bottom: 12px;
            letter-spacing: -1px;
            line-height: 1.2;
        }
        .header p {
            font-size: 16px;
            color: #8b92a0;
            font-weight: 400;
        }
        .date-range {
            background: #0a0e14;
            padding: 16px 48px;
            font-size: 13px;
            color: #5a6270;
            border-bottom: 1px solid #1e2530;
        }
        .content {
            padding: 40px 48px;
            background: #0f1419;
        }
        .category-section {
            margin-bottom: 56px;
        }
        .category-section.hidden {
            display: none !important;
        }
        .category-section:target {
            scroll-margin-top: 20px;
        }
        .category-header {
            display: flex;
            align-items: center;
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 1px solid #1e2530;
        }
        .category-title {
            font-size: 24px;
            font-weight: 700;
            color: #ffffff;
            letter-spacing: -0.5px;
        }
        .article-card {
            background: #1a1f2b;
            border-radius: 12px;
            padding: 28px;
            margin-bottom: 16px;
            transition: all 0.2s ease;
            border: 1px solid #1e2530;
        }
        .article-card:hover {
            border-color: #2a3140;
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
        .article-title {
            font-size: 20px;
            font-weight: 600;
            color: #ffffff;
            margin-bottom: 12px;
            line-height: 1.5;
            letter-spacing: -0.3px;
        }
        .article-title a {
            color: #ffffff;
            text-decoration: none;
        }
        .article-title a:hover {
            color: #ff6b35;
        }
        .article-meta {
            display: flex;
            gap: 16px;
            font-size: 13px;
            color: #5a6270;
            margin-bottom: 14px;
            flex-wrap: wrap;
        }
        .article-meta span {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .article-description {
            color: #8b92a0;
            margin-bottom: 18px;
            line-height: 1.7;
            font-size: 15px;
        }
        .article-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
        }
        .relevance-badge {
            display: inline-block;
            padding: 6px 14px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.8px;
        }
        .relevance-high {
            background: rgba(52, 211, 153, 0.15);
            color: #34d399;
            border: 1px solid rgba(52, 211, 153, 0.3);
        }
        .relevance-medium {
            background: rgba(251, 191, 36, 0.15);
            color: #fbbf24;
            border: 1px solid rgba(251, 191, 36, 0.3);
        }
        .read-more {
            display: inline-block;
            padding: 10px 20px;
            background: #ff6b35;
            color: #ffffff;
            text-decoration: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            transition: all 0.2s ease;
            border: 1px solid #ff6b35;
        }
        .read-more:hover {
            background: #ff8555;
            border-color: #ff8555;
            transform: translateY(-1px);
        }
        @media (max-width: 968px) {
            .container {
                flex-direction: column;
            }
            .sidebar {
                width: 100%;
                height: auto;
                position: relative;
                border-right: none;
                border-bottom: 1px solid #1e2530;
            }
            .header {
                padding: 40px 24px 30px;
            }
            .header h2 {
                font-size: 32px;
            }
            .content {
                padding: 24px;
            }
            .date-range {
                padding: 12px 24px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="sidebar">
            <div class="logo">
                <h1>AI × Design</h1>
                <p>Weekly Digest</p>
            </div>
            
            <div class="filter-section">
                <div class="filter-title">Categories</div>
                <div class="filter-item active" onclick="showAll(this)">
                    <span class="filter-label">📋 All Articles</span>
                    <span class="filter-count">${stats.total}</span>
                </div>
                ${this.generateSidebarFilters(groupedArticles, stats)}
            </div>
            
            <div class="stats-mini">
                <div class="stat-mini">
                    <span>Period</span>
                    <span class="stat-mini-value">${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d')}</span>
                </div>
                <div class="stat-mini">
                    <span>Sources</span>
                    <span class="stat-mini-value">${Object.keys(stats.bySource).length}</span>
                </div>
                <div class="stat-mini">
                    <span>Avg Relevance</span>
                    <span class="stat-mini-value">${(stats.averageScore * 100).toFixed(0)}%</span>
                </div>
            </div>
        </div>
        
        <div class="main-content">
            <div class="header">
                <h2>${this.config.newsletter.title}</h2>
                <p>${this.config.newsletter.description}</p>
            </div>
            
            <div class="date-range">
                📅 ${format(startDate, 'MMMM d, yyyy')} - ${format(endDate, 'MMMM d, yyyy')}
            </div>
            
            <div class="content">
                ${this.generateHTMLCategories(groupedArticles)}
            </div>
        </div>
    </div>
    
    <script>
        function showAll(element) {
            console.log('showAll called');
            const sections = document.querySelectorAll('.category-section');
            console.log('Found sections:', sections.length);
            sections.forEach(el => {
                el.classList.remove('hidden');
                console.log('Showing section:', el.id);
            });
            document.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
            element.classList.add('active');
        }
        
        function filterCategory(categoryId, element) {
            console.log('filterCategory called with:', categoryId);
            const sections = document.querySelectorAll('.category-section');
            console.log('Found sections:', sections.length);
            sections.forEach(el => {
                if (el.id === categoryId) {
                    el.classList.remove('hidden');
                    console.log('Section', el.id, ': showing');
                } else {
                    el.classList.add('hidden');
                    console.log('Section', el.id, ': hiding');
                }
            });
            document.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
            element.classList.add('active');
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                mainContent.scrollTop = 0;
            }
        }
        
        // Log on page load
        document.addEventListener('DOMContentLoaded', function() {
            console.log('Page loaded');
            console.log('Category sections found:', document.querySelectorAll('.category-section').length);
            console.log('Filter items found:', document.querySelectorAll('.filter-item').length);
        });
    </script>
</body>
</html>`;

    fs.writeFileSync(outputPath, html, 'utf8');
    console.log(`✅ HTML newsletter: ${outputPath}`);
  }

  /**
   * Generate sidebar filter items
   */
  generateSidebarFilters(groupedArticles, stats) {
    let html = '';
    
    const categoryConfig = this.config.newsletter.categories.reduce((acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    }, {});

    for (const [categoryId, articles] of Object.entries(groupedArticles)) {
      const category = categoryConfig[categoryId] || { name: categoryId };
      const count = articles.length;

      html += `
        <div class="filter-item" onclick="filterCategory('${categoryId}', this)">
            <span class="filter-label">${category.name}</span>
            <span class="filter-count">${count}</span>
        </div>
      `;
    }

    return html;
  }

  /**
   * Generate HTML for categories
   */
  generateHTMLCategories(groupedArticles) {
    let html = '';
    
    const categoryConfig = this.config.newsletter.categories.reduce((acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    }, {});

    for (const [categoryId, articles] of Object.entries(groupedArticles)) {
      const category = categoryConfig[categoryId] || {
        name: categoryId,
        description: ''
      };

      html += `
        <div class="category-section" id="${categoryId}">
            <div class="category-header">
                <div class="category-title">${category.name}</div>
            </div>
            ${articles.map(article => this.generateHTMLArticle(article)).join('')}
        </div>
      `;
    }

    return html;
  }

  /**
   * Generate HTML for a single article
   */
  generateHTMLArticle(article) {
    return `
        <div class="article-card">
            <div class="article-title">
                <a href="${article.link}" target="_blank">${this.escapeHtml(article.title)}</a>
            </div>
            <div class="article-meta">
                <span>📰 ${article.source.name}</span>
                <span>📅 ${format(article.publishedDate, 'MMM d, yyyy')}</span>
                <span>✍️ ${article.author}</span>
            </div>
            <div class="article-description">
                ${this.escapeHtml(article.description)}
            </div>
            <div class="article-footer">
                <a href="${article.link}" class="read-more" target="_blank">Read More →</a>
            </div>
        </div>
    `;
  }

  /**
   * Generate Markdown newsletter
   */
  async generateMarkdown(articles, stats, startDate, endDate, outputPath) {
    const groupedArticles = this.groupArticlesByCategory(articles);
    
    let markdown = `# ${this.config.newsletter.title}\n\n`;
    markdown += `${this.config.newsletter.subtitle}\n\n`;
    markdown += `📅 **Period:** ${format(startDate, 'MMMM d, yyyy')} - ${format(endDate, 'MMMM d, yyyy')}\n\n`;
    markdown += `---\n\n`;

    // Stats
    markdown += `## 📊 Summary\n\n`;
    markdown += `- **Total Articles:** ${stats.total}\n`;
    markdown += `- **Categories:** ${Object.keys(stats.byCategory).length}\n`;
    markdown += `- **Sources:** ${Object.keys(stats.bySource).length}\n`;
    markdown += `- **Average Relevance:** ${(stats.averageScore * 100).toFixed(0)}%\n\n`;
    markdown += `---\n\n`;

    // Articles by category
    const categoryConfig = this.config.newsletter.categories.reduce((acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    }, {});

    for (const [categoryId, categoryArticles] of Object.entries(groupedArticles)) {
      const category = categoryConfig[categoryId] || { name: categoryId };
      
      markdown += `## ${category.name}\n\n`;
      
      categoryArticles.forEach(article => {
        markdown += `### [${article.title}](${article.link})\n\n`;
        markdown += `**Source:** ${article.source.name} | `;
        markdown += `**Date:** ${format(article.publishedDate, 'MMM d, yyyy')} | `;
        markdown += `**Relevance:** ${(article.relevanceScore * 100).toFixed(0)}%\n\n`;
        markdown += `${article.description}\n\n`;
        markdown += `[Read more →](${article.link})\n\n`;
        markdown += `---\n\n`;
      });
    }

    markdown += `\n*Generated on ${format(new Date(), 'MMMM d, yyyy')}*\n`;

    fs.writeFileSync(outputPath, markdown, 'utf8');
    console.log(`✅ Markdown newsletter: ${outputPath}`);
  }

  /**
   * Generate JSON newsletter
   */
  async generateJSON(articles, stats, startDate, endDate, outputPath) {
    const data = {
      metadata: {
        title: this.config.newsletter.title,
        subtitle: this.config.newsletter.subtitle,
        generatedAt: new Date().toISOString(),
        period: {
          start: startDate.toISOString(),
          end: endDate.toISOString()
        }
      },
      statistics: stats,
      articles: articles
    };

    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ JSON newsletter: ${outputPath}`);
  }

  /**
   * Group articles by category
   */
  groupArticlesByCategory(articles) {
    const grouped = {};
    
    articles.forEach(article => {
      const category = article.category || 'industry-news';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(article);
    });

    return grouped;
  }

  /**
   * Generate professional 2-page PDF newsletter
   */
  async generatePDF(articles, startDate, endDate, pdfPath) {
    try {
      console.log(`   Generating PDF newsletter...`);
      
      const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      const page = await browser.newPage();
      
      // Create curated PDF-optimized HTML with real article data
      const pdfHtml = await this.generatePDFHTML(articles, startDate, endDate);
      await page.setContent(pdfHtml, { waitUntil: 'networkidle0' });
      
      // Generate compact 2-page PDF
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '15mm',
          right: '15mm',
          bottom: '15mm',
          left: '15mm'
        }
      });
      
      await browser.close();
      
      console.log(`✅ PDF newsletter: ${pdfPath}`);
    } catch (error) {
      console.error(`❌ Error generating PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate PDF-optimized HTML with curated top articles
   */
  async generatePDFHTML(articles, startDate, endDate) {
    const today = format(new Date(), 'MMMM d, yyyy');
    const groupedArticles = this.groupArticlesByCategory(articles);
    
    // Select top 2-3 articles per category for a curated 2-page PDF
    const curatedArticles = {};
    const maxPerCategory = {
      'workflows': 2,
      'ai-tools': 2,
      'ux-implications': 2,
      'industry-news': 3,
      'research': 2,
      'product-design': 1
    };
    
    for (const [category, categoryArticles] of Object.entries(groupedArticles)) {
      const limit = maxPerCategory[category] || 2;
      curatedArticles[category] = categoryArticles
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, limit);
    }
    
    // Generate article HTML for each category
    const generateArticleHTML = (article) => {
      const pubDate = article.pubDate ? format(new Date(article.pubDate), 'MMM d, yyyy') : '';
      const description = article.contentSnippet || article.description || '';
      const truncatedDesc = description.length > 150 ? description.substring(0, 150) + '...' : description;
      
      return `
                <div class="article">
                    <div class="article-title"><a href="${this.escapeHtml(article.link)}">${this.escapeHtml(article.title)}</a></div>
                    <div class="article-meta">${this.escapeHtml(article.source)} • ${pubDate}</div>
                    <div class="article-description">${this.escapeHtml(truncatedDesc)}</div>
                </div>`;
    };
    
    const generateSectionHTML = (categorySlug, articles) => {
      if (!articles || articles.length === 0) return '';
      
      const categoryConfig = this.config.categories.find(c => c.slug === categorySlug);
      const emoji = categoryConfig?.emoji || '📌';
      const displayName = categoryConfig?.name || categorySlug;
      
      return `
            <div class="section">
                <div class="section-title">${emoji} ${displayName}</div>
                ${articles.map(generateArticleHTML).join('')}
            </div>`;
    };
    
    // Split categories into two columns (using slugs)
    const leftColumn = ['workflows', 'ai-tools', 'ux-implications'];
    const rightColumn = ['industry-news', 'research', 'product-design'];
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            font-size: 10pt;
            line-height: 1.4;
            color: #e8eaed;
            background: #0f1419;
        }
        .header {
            background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
            color: #ffffff;
            padding: 20px;
            margin-bottom: 15px;
        }
        .header h1 {
            font-size: 28pt;
            font-weight: 700;
            margin-bottom: 5px;
            letter-spacing: -0.5px;
        }
        .header .subtitle {
            font-size: 11pt;
            opacity: 0.95;
        }
        .header .date {
            font-size: 9pt;
            opacity: 0.9;
            margin-top: 8px;
        }
        .section {
            margin-bottom: 15px;
            page-break-inside: avoid;
        }
        .section-title {
            font-size: 14pt;
            font-weight: 700;
            color: #ff6b35;
            margin-bottom: 8px;
            padding-bottom: 4px;
            border-bottom: 2px solid #ff6b35;
        }
        .article {
            margin-bottom: 10px;
            padding: 8px;
            background: #1a1f2b;
            border-radius: 4px;
            page-break-inside: avoid;
            border: 1px solid #2a3140;
        }
        .article-title {
            font-size: 11pt;
            font-weight: 600;
            color: #ffffff;
            margin-bottom: 3px;
        }
        .article-title a {
            color: #ffffff;
            text-decoration: none;
        }
        .article-title a:hover {
            color: #ff6b35;
        }
        .article-meta {
            font-size: 8pt;
            color: #8b92a0;
            margin-bottom: 4px;
        }
        .article-description {
            font-size: 9pt;
            color: #c5c9d1;
            line-height: 1.3;
        }
        .footer {
            margin-top: 20px;
            padding-top: 10px;
            border-top: 1px solid #2a3140;
            font-size: 8pt;
            color: #5a6270;
            text-align: center;
        }
        .two-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>AI × Design Weekly</h1>
        <div class="subtitle">Curated AI news for UX and Product Design professionals</div>
        <div class="date">${today}</div>
    </div>

    <div class="two-column">
        <div>
            ${leftColumn.map(cat => generateSectionHTML(cat, curatedArticles[cat])).join('')}
        </div>

        <div>
            ${rightColumn.map(cat => generateSectionHTML(cat, curatedArticles[cat])).join('')}
        </div>
    </div>

    <div class="footer">
        AI × Design Weekly • Generated with AI Design News Curator
    </div>
</body>
</html>
    `;
  }

  /**
   * Escape HTML special characters
   */
  escapeHtml(text) {
    const map = {
      '&': '&',
      '<': '<',
      '>': '>',
      '"': '"',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}

export default NewsletterGenerator;

// Made with Bob
