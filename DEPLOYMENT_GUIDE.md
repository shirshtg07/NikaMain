# Vercel Deployment Guide

## Prerequisites
- Vercel account
- Node.js 18+
- Git repository

## Environment Variables Setup

### Required Environment Variables
Set these in your Vercel dashboard under Project Settings > Environment Variables:

1. **Gemini API Key**
   - Name: `GEMINI_API_KEY`
   - Value: Your Google Gemini API key

2. **Firebase Configuration**
   - Name: `FIREBASE_PROJECT_ID`
   - Value: Your Firebase project ID

3. **Optional: Firebase Service Account**
   - Name: `FIREBASE_CLIENT_EMAIL`
   - Value: Firebase service account email

   - Name: `FIREBASE_PRIVATE_KEY`
   - Value: Firebase service account private key

## Deployment Steps

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Login to Vercel
```bash
vercel login
```

### 3. Deploy Project
```bash
vercel --prod
```

### 4. Set Environment Variables
Go to your Vercel dashboard and add the environment variables listed above.

## API Endpoints

Your backend is now available as serverless functions:

- `GET /api/health` - Health check
- `POST /api/upload` - File upload and processing
- `POST /api/insights` - Generate insights
- `POST /api/qa` - Q&A functionality
- `GET /api/datasets` - List datasets
- `POST /api/datasets` - Create dataset
- `POST /api/ai-insights-search` - AI-powered search

## Frontend Configuration

The frontend automatically uses the correct API base URL:
- Development: `http://localhost:3000`
- Production: Same origin (relative URLs)

## Testing

### Local Development
```bash
npm run dev
```

### Production Testing
Visit your Vercel deployment URL and test all features.

## Benefits

✅ **24/7 Availability** - Functions run on demand
✅ **Auto-scaling** - Handles traffic automatically  
✅ **Global CDN** - Fast worldwide response times
✅ **Zero Downtime** - Instant rollbacks and deployments
✅ **No Server Management** - Vercel handles infrastructure

## Monitoring

Monitor your functions in the Vercel dashboard:
- Function logs
- Performance metrics
- Error tracking
- Usage analytics

## Troubleshooting

### Common Issues

1. **Function Timeouts**
   - Increase `maxDuration` in `vercel.json`
   - Optimize function performance

2. **Memory Issues**
   - Increase `memory` allocation
   - Check for memory leaks

3. **Environment Variables**
   - Ensure all required variables are set
   - Check variable names match exactly

4. **Build Errors**
   - Check `vercel.json` syntax
   - Verify all dependencies are installed

## Database Migration

Current setup uses in-memory storage. For production, consider:
- **Vercel KV** - Simple key-value storage
- **Vercel Postgres** - Full SQL database
- **External Database** - MongoDB, Supabase, etc.

## Support

For issues:
1. Check Vercel function logs
2. Verify environment variables
3. Test locally with `vercel dev`
4. Contact Vercel support for platform issues
