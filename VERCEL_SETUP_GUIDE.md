# Vercel Setup Guide

## 🚀 Connect GitHub to Vercel

Your project is now on GitHub! Let's connect it to Vercel for automatic deployments.

## Step 1: Go to Vercel Dashboard
1. Visit https://vercel.com/dashboard
2. Click **"Add New Project"**
3. Click **"Import Git Repository"**

## Step 2: Import Your Repository
1. Search for: `jaijaijai353/NIKA--main`
2. Click **"Import"** on your repository
3. Vercel will automatically detect your framework

## Step 3: Configure Project
Vercel will detect:
- **Framework**: Vite (for frontend)
- **Root Directory**: `./frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Step 4: Add Environment Variables
In Vercel dashboard, add these environment variables:

### Required Variables
```
GEMINI_API_KEY=your_google_gemini_api_key
FIREBASE_PROJECT_ID=your_firebase_project_id
```

### Optional Variables
```
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY=your_service_account_private_key
FIREBASE_DATABASE_URL=your_firebase_database_url
```

## Step 5: Deploy
1. Click **"Deploy"**
2. Vercel will build and deploy your project
3. You'll get a production URL like: `https://nika-main.vercel.app`

## ✅ After Setup

### Automatic Deployments
- Every `git push` triggers a new deployment
- Pull requests create preview URLs
- Zero-downtime deployments

### API Endpoints Available
Your serverless functions will be at:
- `https://nika-main.vercel.app/api/health`
- `https://nika-main.vercel.app/api/upload`
- `https://nika-main.vercel.app/api/insights`
- `https://nika-main.vercel.app/api/qa`
- etc.

### Monitoring
- Check Vercel dashboard for:
  - Function logs
  - Performance metrics
  - Error tracking
  - Usage analytics

## 🎯 You're Done!

Your NIKA.AI backend will now run **24/7** on Vercel's global infrastructure!
