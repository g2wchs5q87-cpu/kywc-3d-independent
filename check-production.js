#!/usr/bin/env node

/**
 * Production Deployment Checklist
 * Run this before deploying to production
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Production Deployment Checklist\n');

const checks = [
  {
    name: 'Environment file exists',
    check: () => fs.existsSync('.env.production'),
    fix: 'Copy .env.production.example to .env.production and fill in production values'
  },
  {
    name: 'GitHub repository is clean',
    check: () => {
      try {
        const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
        return gitStatus.trim() === '';
      } catch {
        return false;
      }
    },
    fix: 'Commit all changes before deploying'
  },
  {
    name: 'No sensitive data in .env.example',
    check: () => {
      const exampleEnv = fs.readFileSync('.env.example', 'utf8');
      const hasRealKeys = /AIzaSy[^"'\s]+|sk-[a-zA-Z0-9]+|xoxb-[0-9]+-[0-9]+-[a-zA-Z0-9]+/g.test(exampleEnv);
      return !hasRealKeys;
    },
    fix: 'Remove real API keys from .env.example'
  },
  {
    name: 'Dockerfile exists',
    check: () => fs.existsSync('Dockerfile'),
    fix: 'Dockerfile is required for Railway deployment'
  },
  {
    name: 'Railway config exists',
    check: () => fs.existsSync('railway.toml'),
    fix: 'railway.toml is required for Railway deployment'
  },
  {
    name: 'Production build works',
    check: () => {
      try {
        execSync('npm run build', { stdio: 'pipe' });
        return true;
      } catch {
        return false;
      }
    },
    fix: 'Fix build errors before deploying'
  }
];

let allPassed = true;

checks.forEach(({ name, check, fix }) => {
  const passed = check();
  const status = passed ? '✅' : '❌';
  console.log(`${status} ${name}`);

  if (!passed) {
    console.log(`   💡 ${fix}`);
    allPassed = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allPassed) {
  console.log('🎉 All checks passed! Ready for production deployment.');
  console.log('\nNext steps:');
  console.log('1. Push to GitHub: git push');
  console.log('2. Deploy on Railway: https://railway.app');
  console.log('3. Configure domain and HTTPS');
  console.log('4. Test all features in production');
} else {
  console.log('❌ Some checks failed. Please fix before deploying.');
  process.exit(1);
}

console.log('\n📖 See PRODUCTION_DEPLOYMENT.md for detailed instructions.');