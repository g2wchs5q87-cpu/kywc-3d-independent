#!/usr/bin/env node

/**
 * Environment Variables Validation Script
 * Run this before deploying to ensure all required environment variables are set
 */

const requiredVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'COOKIE_SECRET',
  'VITE_APP_ID',
  'FIREBASE_ADMIN_SDK_KEY',
  'IDRIVE_E2_ACCESS_KEY_ID',
  'IDRIVE_E2_SECRET_ACCESS_KEY',
  'IDRIVE_E2_BUCKET',
  'OWNER_EMAIL',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

const optionalVars = [
  'OWNER_OPEN_ID',
  'VITE_FIREBASE_MEASUREMENT_ID',
  'VITE_ANALYTICS_ENDPOINT',
  'VITE_ANALYTICS_WEBSITE_ID',
  'OAUTH_SERVER_URL',
  'VITE_OAUTH_PORTAL_URL',
  'NODE_ENV'
];

console.log('🔍 Checking environment variables...\n');

let missingRequired = [];
let warnings = [];

requiredVars.forEach(varName => {
  if (!process.env[varName]) {
    missingRequired.push(varName);
  }
});

optionalVars.forEach(varName => {
  if (!process.env[varName]) {
    warnings.push(`${varName} (optional but recommended)`);
  }
});

// Check for insecure defaults
if (process.env.JWT_SECRET === 'your_secret_key_for_sessions') {
  warnings.push('JWT_SECRET is using default insecure value');
}

if (process.env.COOKIE_SECRET === 'your_secret_key_for_cookies_change_this') {
  warnings.push('COOKIE_SECRET is using default insecure value');
}

if (process.env.OWNER_EMAIL === 'admin@example.com') {
  warnings.push('OWNER_EMAIL is using example value');
}

if (missingRequired.length > 0) {
  console.log('❌ Missing required environment variables:');
  missingRequired.forEach(varName => console.log(`   - ${varName}`));
  console.log('\n💡 Copy from .env.example and fill in your actual values\n');
  process.exit(1);
}

if (warnings.length > 0) {
  console.log('⚠️  Warnings:');
  warnings.forEach(warning => console.log(`   - ${warning}`));
  console.log('');
}

console.log('✅ All required environment variables are set!\n');

if (process.env.NODE_ENV === 'production') {
  console.log('🚀 Production environment detected');
  console.log('   - Ensure all secrets are properly configured');
  console.log('   - Database should be production instance');
  console.log('   - Firebase should be production project');
  console.log('   - Storage should be production bucket\n');
} else {
  console.log('🛠️  Development environment detected');
  console.log('   - Using development configuration\n');
}