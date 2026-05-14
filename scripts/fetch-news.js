#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

class NewsFetcher {
  constructor() {
    this.apis = [
      {
        name: 'NewsAPI',
        url: 'https://newsapi.org/v2/top-headlines',
        params: { country: 'us', apiKey: process.env.NEWSAPI_KEY },
        enabled: !!process.env.NEWSAPI_KEY
      },
      {
        name: 'NewsData',
        url: 'https://newsdata.io/api/1/news',
        params: { apikey: process.env.NEWSDATA_KEY, language: 'en' },
        enabled: !!process.env.NEWSDATA_KEY
      },
      {
        name: 'Guardian',
        url: 'https://content.guardianapis.com/search',
        params: { 'api-key': process.env.GUARDIAN_KEY, 'show-fields': 'headline,trailText' },
        enabled: !!process.env.GUARDIAN_KEY
      }
    ];

    this.enabledApis = this.apis.filter(api => api.enabled);
    if (this.enabledApis.length === 0) {
      throw new Error('No news API keys configured. Please set at least one API key in .env');
    }
  }

  async fetchFromAPI(api) {
    try {
      console.log(`Fetching from ${api.name}...`);
      const response = await axios.get(api.url, { params: api.params, timeout: 10000 });
      return this.normalizeArticles(response.data, api.name);
    } catch (error) {
      console.warn(`Failed to fetch from ${api.name}:`, error.message);
      return [];
    }
  }

  normalizeArticles(data, source) {
    const articles = [];

    if (source === 'NewsAPI' && data.articles) {
      data.articles.slice(0, 5).forEach(article => {
        if (article.title && article.description) {
          articles.push({
            title: article.title,
            summary: article.description,
            source: article.source?.name || 'NewsAPI',
            url: article.url,
            publishedAt: article.publishedAt
          });
        }
      });
    } else if (source === 'NewsData' && data.results) {
      data.results.slice(0, 5).forEach(article => {
        if (article.title && article.description) {
          articles.push({
            title: article.title[0],
            summary: article.description[0],
            source: article.source_id || 'NewsData',
            url: article.link,
            publishedAt: article.pubDate
          });
        }
      });
    } else if (source === 'Guardian' && data.response?.results) {
      data.response.results.slice(0, 5).forEach(article => {
        if (article.webTitle && article.fields?.trailText) {
          articles.push({
            title: article.webTitle,
            summary: article.fields.trailText,
            source: 'The Guardian',
            url: article.webUrl,
            publishedAt: article.webPublicationDate
          });
        }
      });
    }

    return articles;
  }

  async fetchAllNews() {
    const allArticles = [];

    for (const api of this.enabledApis) {
      const articles = await this.fetchFromAPI(api);
      allArticles.push(...articles);
    }

    // Remove duplicates and sort by published date
    const uniqueArticles = this.removeDuplicates(allArticles);
    return uniqueArticles.slice(0, 10); // Return top 10 articles
  }

  removeDuplicates(articles) {
    const seen = new Set();
    return articles.filter(article => {
      const key = article.title.toLowerCase().replace(/[^\w]/g, '');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }

  async saveNews(articles) {
    const contentDir = path.join(__dirname, '..', 'src', 'content');
    await fs.mkdir(contentDir, { recursive: true });

    const date = new Date().toISOString().split('T')[0];
    const filename = `${date}-news.json`;
    const filepath = path.join(contentDir, filename);

    const newsData = {
      date,
      timestamp: new Date().toISOString(),
      articles
    };

    await fs.writeFile(filepath, JSON.stringify(newsData, null, 2));
    console.log(`Saved ${articles.length} news articles to ${filename}`);
    return filepath;
  }
}

// CLI interface
async function main() {
  const isTest = process.argv.includes('--test');

  try {
    const fetcher = new NewsFetcher();
    const articles = await fetcher.fetchAllNews();

    if (articles.length === 0) {
      console.error('No articles fetched from any API');
      process.exit(1);
    }

    const filepath = await fetcher.saveNews(articles);

    if (isTest) {
      console.log('\n--- TEST MODE: Latest Headlines ---');
      articles.slice(0, 5).forEach((article, i) => {
        console.log(`${i + 1}. ${article.title}`);
        console.log(`   ${article.summary.substring(0, 100)}...`);
        console.log(`   Source: ${article.source}\n`);
      });
    } else {
      console.log(`Successfully fetched and saved ${articles.length} articles`);
    }

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = NewsFetcher;