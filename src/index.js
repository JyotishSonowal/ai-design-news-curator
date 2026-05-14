#!/usr/bin/env node

import FeedAggregator from './feedAggregator.js';
import ContentFilter from './contentFilter.js';
import NewsletterGenerator from './newsletterGenerator.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { subDays, startOfDay, endOfDay } from 'date-fns';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * AI Design News Curator
 * Main application orchestrator
 */
class AIDesignNewsCurator {
  constructor() {
    // Load configuration
    const configPath = path.join(__dirname, '..', 'config.json');
    const configData = fs.readFileSync(configPath, 'utf8');
    this.config = JSON.parse(configData);

    // Initialize components
    this.feedAggregator = new FeedAggregator(this.config);
    this.contentFilter = new ContentFilter(this.config);
    this.newsletterGenerator = new NewsletterGenerator(this.config);
  }

  /**
   * Parse command line arguments
   */
  parseArgs() {
    const args = process.argv.slice(2);
    const options = {
      days: 7,
      startDate: null,
      endDate: null,
      categories: null,
      format: null,
      clearCache: false
    };

    for (let i = 0; i < args.length; i++) {
      switch (args[i]) {
        case '--days':
          options.days = parseInt(args[++i]);
          break;
        case '--start':
          options.startDate = new Date(args[++i]);
          break;
        case '--end':
          options.endDate = new Date(args[++i]);
          break;
        case '--categories':
          options.categories = args[++i].split(',');
          break;
        case '--format':
          options.format = args[++i];
          break;
        case '--clear-cache':
          options.clearCache = true;
          break;
      }
    }

    return options;
  }

  /**
   * Main execution flow
   */
  async run() {
    try {
      console.log('\n🎨 AI × Design News Curator\n');
      console.log('='.repeat(60));

      // Parse command line arguments
      const options = this.parseArgs();

      // Clear cache if requested
      if (options.clearCache) {
        this.feedAggregator.clearCache();
      }

      // Determine date range
      let startDate, endDate;
      if (options.startDate && options.endDate) {
        startDate = startOfDay(options.startDate);
        endDate = endOfDay(options.endDate);
      } else {
        endDate = endOfDay(new Date());
        startDate = startOfDay(subDays(endDate, options.days));
      }

      console.log(`\n📅 Date Range: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`);

      // Override output format if specified
      if (options.format) {
        this.config.output.formats = options.format.split(',');
      }

      // Fetch articles from RSS feeds
      const rawArticles = await this.feedAggregator.fetchAll(startDate);

      if (rawArticles.length === 0) {
        console.log('\n⚠️  No articles found for the specified period.');
        console.log('💡 Try:');
        console.log('   - Adjusting the date range (--days or --start/--end)');
        console.log('   - Clearing the cache (--clear-cache)');
        console.log('   - Checking your internet connection');
        return;
      }

      // Filter and score articles
      let filteredArticles = this.contentFilter.filterArticles(rawArticles);

      if (filteredArticles.length === 0) {
        console.log('\n⚠️  No relevant articles found after filtering.');
        console.log('💡 Try:');
        console.log('   - Lowering minRelevanceScore in config.json');
        console.log('   - Adjusting keywords in config.json');
        console.log('   - Using a longer date range');
        return;
      }

      // Remove duplicates
      filteredArticles = this.contentFilter.removeDuplicates(filteredArticles);

      // Limit articles per source
      filteredArticles = this.contentFilter.limitPerSource(filteredArticles);

      // Limit total articles if configured
      const maxArticles = this.config.output.maxArticles || 50;
      if (filteredArticles.length > maxArticles) {
        console.log(`   📊 Limiting to top ${maxArticles} articles`);
        filteredArticles = filteredArticles.slice(0, maxArticles);
      }

      // Filter by categories if specified
      if (options.categories) {
        filteredArticles = filteredArticles.filter(article => 
          options.categories.includes(article.category)
        );
        console.log(`   🎯 Filtered to categories: ${options.categories.join(', ')}`);
      }

      // Generate statistics
      console.log('\n📊 Generating statistics...');
      const stats = this.contentFilter.getStatistics(filteredArticles);

      console.log('\n📈 Summary:');
      console.log(`   Total Articles: ${stats.total}`);
      console.log(`   Average Relevance: ${(stats.averageScore * 100).toFixed(0)}%`);
      console.log(`   High Relevance (>80%): ${stats.scoreDistribution.high}`);
      console.log(`   Medium Relevance (50-80%): ${stats.scoreDistribution.medium}`);
      
      console.log('\n📂 By Category:');
      Object.entries(stats.byCategory)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .forEach(([category, count]) => {
          console.log(`   ${category}: ${count}`);
        });

      console.log('\n📰 Top Sources:');
      Object.entries(stats.bySource)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .forEach(([source, count]) => {
          console.log(`   ${source}: ${count}`);
        });

      // Generate newsletter
      const outputs = await this.newsletterGenerator.generate(
        filteredArticles,
        stats,
        startDate,
        endDate
      );

      console.log('\n✨ Newsletter generation complete!');
      console.log('\n📁 Generated files:');
      for (const [format, filepath] of Object.entries(outputs)) {
        console.log(`   ${format.toUpperCase()}: ${filepath}`);
      }

      // Show cache stats
      const cacheStats = this.feedAggregator.getCacheStats();
      console.log(`\n💾 Cache: ${cacheStats.files} files (${cacheStats.sizeFormatted})`);

      console.log('\n' + '='.repeat(60));
      console.log('✅ Done!\n');

    } catch (error) {
      console.error('\n❌ Error:', error.message);
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Check your internet connection');
      console.error('   2. Try clearing the cache: npm start -- --clear-cache');
      console.error('   3. Check config.json for valid settings');
      console.error('   4. Verify RSS feed URLs are accessible\n');
      process.exit(1);
    }
  }
}

// Run the application
const app = new AIDesignNewsCurator();
app.run();

// Made with Bob
