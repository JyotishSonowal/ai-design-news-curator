import Parser from 'rss-parser';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * RSS Feed Aggregator
 * Fetches and parses RSS feeds from multiple sources
 */
class FeedAggregator {
  constructor(config) {
    this.config = config;
    this.parser = new Parser({
      timeout: config.advanced?.requestTimeout || 10000,
      headers: {
        'User-Agent': config.advanced?.userAgent || 'AI-Design-News-Curator/1.0'
      }
    });
    this.cacheDir = path.join(__dirname, '..', '.cache');
    this.cacheDuration = config.advanced?.cacheDuration || 3600000; // 1 hour default
    
    // Create cache directory if it doesn't exist
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  /**
   * Fetch all RSS feeds from configured sources
   * @param {Date} since - Only fetch articles published after this date
   * @returns {Promise<Array>} Array of articles
   */
  async fetchAll(since = null) {
    const sources = this.config.sources.rss.filter(source => source.enabled);
    console.log(`\n📡 Fetching from ${sources.length} RSS sources...`);

    const allArticles = [];
    const errors = [];

    for (const source of sources) {
      try {
        console.log(`   Fetching: ${source.name}...`);
        const articles = await this.fetchFeed(source, since);
        allArticles.push(...articles);
        console.log(`   ✅ ${source.name}: ${articles.length} articles`);
      } catch (error) {
        console.error(`   ❌ ${source.name}: ${error.message}`);
        errors.push({ source: source.name, error: error.message });
      }
    }

    console.log(`\n📊 Total articles fetched: ${allArticles.length}`);
    if (errors.length > 0) {
      console.log(`⚠️  ${errors.length} sources failed`);
    }

    return allArticles;
  }

  /**
   * Fetch a single RSS feed
   * @param {Object} source - Source configuration
   * @param {Date} since - Only fetch articles published after this date
   * @returns {Promise<Array>} Array of articles from this source
   */
  async fetchFeed(source, since = null) {
    // Check cache first
    const cached = this.getFromCache(source.url);
    if (cached) {
      console.log(`   📦 Using cached data for ${source.name}`);
      return this.filterByDate(cached, since);
    }

    try {
      const feed = await this.parser.parseURL(source.url);
      const articles = feed.items.map(item => this.normalizeArticle(item, source));
      
      // Cache the results
      this.saveToCache(source.url, articles);
      
      return this.filterByDate(articles, since);
    } catch (error) {
      throw new Error(`Failed to fetch ${source.name}: ${error.message}`);
    }
  }

  /**
   * Normalize article data from different RSS formats
   * @param {Object} item - RSS feed item
   * @param {Object} source - Source configuration
   * @returns {Object} Normalized article object
   */
  normalizeArticle(item, source) {
    return {
      title: item.title || 'Untitled',
      link: item.link || item.guid || '',
      description: this.cleanDescription(item.contentSnippet || item.description || ''),
      content: item.content || item['content:encoded'] || '',
      author: item.creator || item.author || source.name,
      publishedDate: item.pubDate ? new Date(item.pubDate) : new Date(item.isoDate || Date.now()),
      source: {
        name: source.name,
        category: source.category,
        url: source.url
      },
      categories: item.categories || [],
      image: this.extractImage(item),
      guid: item.guid || item.link || `${source.name}-${Date.now()}`
    };
  }

  /**
   * Clean HTML from description
   * @param {string} text - Text to clean
   * @returns {string} Cleaned text
   */
  cleanDescription(text) {
    return text
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ')
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 500); // Limit length
  }

  /**
   * Extract image URL from article
   * @param {Object} item - RSS feed item
   * @returns {string} Image URL or empty string
   */
  extractImage(item) {
    // Try various common image fields
    if (item.enclosure?.url) return item.enclosure.url;
    if (item['media:thumbnail']?.url) return item['media:thumbnail'].url;
    if (item['media:content']?.url) return item['media:content'].url;
    
    // Try to extract from content
    if (item.content) {
      const imgMatch = item.content.match(/<img[^>]+src="([^">]+)"/);
      if (imgMatch) return imgMatch[1];
    }
    
    return '';
  }

  /**
   * Filter articles by date
   * @param {Array} articles - Articles to filter
   * @param {Date} since - Only include articles after this date
   * @returns {Array} Filtered articles
   */
  filterByDate(articles, since) {
    if (!since) return articles;
    
    return articles.filter(article => {
      return article.publishedDate >= since;
    });
  }

  /**
   * Get cached feed data
   * @param {string} url - Feed URL
   * @returns {Array|null} Cached articles or null
   */
  getFromCache(url) {
    const cacheFile = this.getCacheFilePath(url);
    
    if (!fs.existsSync(cacheFile)) {
      return null;
    }

    try {
      const stats = fs.statSync(cacheFile);
      const age = Date.now() - stats.mtimeMs;
      
      if (age > this.cacheDuration) {
        // Cache expired
        fs.unlinkSync(cacheFile);
        return null;
      }

      const data = fs.readFileSync(cacheFile, 'utf8');
      const cached = JSON.parse(data);
      
      // Convert date strings back to Date objects
      return cached.map(article => ({
        ...article,
        publishedDate: new Date(article.publishedDate)
      }));
    } catch (error) {
      console.error(`Cache read error: ${error.message}`);
      return null;
    }
  }

  /**
   * Save feed data to cache
   * @param {string} url - Feed URL
   * @param {Array} articles - Articles to cache
   */
  saveToCache(url, articles) {
    const cacheFile = this.getCacheFilePath(url);
    
    try {
      fs.writeFileSync(cacheFile, JSON.stringify(articles, null, 2), 'utf8');
    } catch (error) {
      console.error(`Cache write error: ${error.message}`);
    }
  }

  /**
   * Get cache file path for a URL
   * @param {string} url - Feed URL
   * @returns {string} Cache file path
   */
  getCacheFilePath(url) {
    const hash = Buffer.from(url).toString('base64').replace(/[/+=]/g, '_');
    return path.join(this.cacheDir, `${hash}.json`);
  }

  /**
   * Clear all cached data
   */
  clearCache() {
    if (fs.existsSync(this.cacheDir)) {
      const files = fs.readdirSync(this.cacheDir);
      files.forEach(file => {
        fs.unlinkSync(path.join(this.cacheDir, file));
      });
      console.log('✅ Cache cleared');
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache stats
   */
  getCacheStats() {
    if (!fs.existsSync(this.cacheDir)) {
      return { files: 0, size: 0 };
    }

    const files = fs.readdirSync(this.cacheDir);
    let totalSize = 0;

    files.forEach(file => {
      const stats = fs.statSync(path.join(this.cacheDir, file));
      totalSize += stats.size;
    });

    return {
      files: files.length,
      size: totalSize,
      sizeFormatted: this.formatBytes(totalSize)
    };
  }

  /**
   * Format bytes to human-readable string
   * @param {number} bytes - Bytes to format
   * @returns {string} Formatted string
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export default FeedAggregator;

// Made with Bob
