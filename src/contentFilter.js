import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Content Filter
 * Filters and scores articles based on relevance to AI and Design
 */
class ContentFilter {
  constructor(config) {
    this.config = config;
    this.keywords = config.filters.keywords;
    this.excludeKeywords = config.filters.excludeKeywords || [];
    this.minScore = config.filters.minRelevanceScore || 0.5;
  }

  /**
   * Filter and score all articles
   * @param {Array} articles - Articles to filter
   * @returns {Array} Filtered and scored articles
   */
  filterArticles(articles) {
    console.log(`\n🔍 Filtering ${articles.length} articles...`);

    const filtered = articles
      .map(article => this.scoreArticle(article))
      .filter(article => article.relevanceScore >= this.minScore)
      .filter(article => !this.hasExcludedKeywords(article))
      .sort((a, b) => b.relevanceScore - a.relevanceScore);

    console.log(`✅ ${filtered.length} articles passed filters`);
    console.log(`   Average relevance score: ${this.getAverageScore(filtered).toFixed(2)}`);

    return filtered;
  }

  /**
   * Score an article's relevance to AI and Design
   * @param {Object} article - Article to score
   * @returns {Object} Article with relevance score and categories
   */
  scoreArticle(article) {
    const text = `${article.title} ${article.description} ${article.content}`.toLowerCase();
    
    let score = 0;
    const matchedCategories = new Set();
    const matchedKeywords = [];

    // Score AI keywords
    const aiMatches = this.countKeywordMatches(text, this.keywords.ai);
    score += aiMatches * 0.3;
    if (aiMatches > 0) matchedCategories.add('ai');

    // Score Design keywords
    const designMatches = this.countKeywordMatches(text, this.keywords.design);
    score += designMatches * 0.3;
    if (designMatches > 0) matchedCategories.add('design');

    // Score intersection keywords (AI + Design) - highest weight
    const intersectionMatches = this.countKeywordMatches(text, this.keywords.intersection);
    score += intersectionMatches * 0.5;
    if (intersectionMatches > 0) {
      matchedCategories.add('ai');
      matchedCategories.add('design');
    }

    // Bonus for having both AI and Design keywords
    if (matchedCategories.has('ai') && matchedCategories.has('design')) {
      score += 0.3;
    }

    // Normalize score to 0-1 range
    const normalizedScore = Math.min(score, 1.0);

    // Categorize the article
    const category = this.categorizeArticle(article, text, matchedCategories);

    return {
      ...article,
      relevanceScore: normalizedScore,
      matchedCategories: Array.from(matchedCategories),
      category: category,
      matchedKeywords: matchedKeywords
    };
  }

  /**
   * Count keyword matches in text
   * @param {string} text - Text to search
   * @param {Array} keywords - Keywords to find
   * @returns {number} Number of matches
   */
  countKeywordMatches(text, keywords) {
    let matches = 0;
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword.toLowerCase()}\\b`, 'gi');
      const found = text.match(regex);
      if (found) {
        matches += found.length;
      }
    });
    return matches;
  }

  /**
   * Check if article contains excluded keywords
   * @param {Object} article - Article to check
   * @returns {boolean} True if article should be excluded
   */
  hasExcludedKeywords(article) {
    const text = `${article.title} ${article.description}`.toLowerCase();
    
    return this.excludeKeywords.some(keyword => {
      return text.includes(keyword.toLowerCase());
    });
  }

  /**
   * Categorize article into specific topics
   * @param {Object} article - Article to categorize
   * @param {string} text - Article text (lowercase)
   * @param {Set} matchedCategories - Matched category tags
   * @returns {string} Category ID
   */
  categorizeArticle(article, text, matchedCategories) {
    // AI Tools for Designers
    if (this.matchesPattern(text, [
      'figma plugin', 'design tool', 'ai plugin', 'ai assistant',
      'midjourney', 'dall-e', 'stable diffusion', 'generative design',
      'ai-powered tool', 'design automation'
    ])) {
      return 'ai-tools';
    }

    // Design Workflows
    if (this.matchesPattern(text, [
      'workflow', 'process', 'integrate', 'automation',
      'productivity', 'efficiency', 'streamline'
    ])) {
      return 'workflows';
    }

    // UX Implications
    if (this.matchesPattern(text, [
      'user experience', 'ux', 'usability', 'user interface',
      'interaction', 'user behavior', 'user research'
    ])) {
      return 'ux-implications';
    }

    // Product Design
    if (this.matchesPattern(text, [
      'product design', 'product development', 'product strategy',
      'product manager', 'feature', 'roadmap'
    ])) {
      return 'product-design';
    }

    // Accessibility
    if (this.matchesPattern(text, [
      'accessibility', 'a11y', 'inclusive', 'wcag',
      'screen reader', 'disability', 'accessible'
    ])) {
      return 'accessibility';
    }

    // Research & Insights
    if (this.matchesPattern(text, [
      'research', 'study', 'paper', 'findings', 'analysis',
      'survey', 'experiment', 'data', 'insights'
    ])) {
      return 'research';
    }

    // Case Studies
    if (this.matchesPattern(text, [
      'case study', 'implementation', 'how we', 'lessons learned',
      'real-world', 'in practice', 'success story'
    ])) {
      return 'case-studies';
    }

    // Default to industry news
    return 'industry-news';
  }

  /**
   * Check if text matches any pattern
   * @param {string} text - Text to check
   * @param {Array} patterns - Patterns to match
   * @returns {boolean} True if any pattern matches
   */
  matchesPattern(text, patterns) {
    return patterns.some(pattern => text.includes(pattern.toLowerCase()));
  }

  /**
   * Get average relevance score
   * @param {Array} articles - Articles to average
   * @returns {number} Average score
   */
  getAverageScore(articles) {
    if (articles.length === 0) return 0;
    const sum = articles.reduce((acc, article) => acc + article.relevanceScore, 0);
    return sum / articles.length;
  }

  /**
   * Group articles by category
   * @param {Array} articles - Articles to group
   * @returns {Object} Articles grouped by category
   */
  groupByCategory(articles) {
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
   * Get statistics about filtered articles
   * @param {Array} articles - Filtered articles
   * @returns {Object} Statistics
   */
  getStatistics(articles) {
    const stats = {
      total: articles.length,
      byCategory: {},
      bySource: {},
      averageScore: this.getAverageScore(articles),
      scoreDistribution: {
        high: 0,    // > 0.8
        medium: 0,  // 0.5 - 0.8
        low: 0      // < 0.5
      }
    };

    articles.forEach(article => {
      // Category stats
      const category = article.category || 'uncategorized';
      stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;

      // Source stats
      const source = article.source.name;
      stats.bySource[source] = (stats.bySource[source] || 0) + 1;

      // Score distribution
      if (article.relevanceScore > 0.8) {
        stats.scoreDistribution.high++;
      } else if (article.relevanceScore >= 0.5) {
        stats.scoreDistribution.medium++;
      } else {
        stats.scoreDistribution.low++;
      }
    });

    return stats;
  }

  /**
   * Remove duplicate articles
   * @param {Array} articles - Articles to deduplicate
   * @returns {Array} Deduplicated articles
   */
  removeDuplicates(articles) {
    const seen = new Set();
    const unique = [];

    articles.forEach(article => {
      // Create a simple hash from title
      const hash = article.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      if (!seen.has(hash)) {
        seen.add(hash);
        unique.push(article);
      }
    });

    const removed = articles.length - unique.length;
    if (removed > 0) {
      console.log(`   🔄 Removed ${removed} duplicate articles`);
    }

    return unique;
  }

  /**
   * Limit articles per source
   * @param {Array} articles - Articles to limit
   * @param {number} maxPerSource - Maximum articles per source
   * @returns {Array} Limited articles
   */
  limitPerSource(articles, maxPerSource = null) {
    if (!maxPerSource) {
      maxPerSource = this.config.filters.maxArticlesPerSource || 10;
    }

    const bySource = {};
    const limited = [];

    articles.forEach(article => {
      const source = article.source.name;
      if (!bySource[source]) {
        bySource[source] = 0;
      }

      if (bySource[source] < maxPerSource) {
        limited.push(article);
        bySource[source]++;
      }
    });

    const removed = articles.length - limited.length;
    if (removed > 0) {
      console.log(`   📊 Limited to ${maxPerSource} articles per source (removed ${removed})`);
    }

    return limited;
  }
}

export default ContentFilter;

// Made with Bob
