# Vercel Deployment Guide - Always-On Backend

## Overview
This guide explains how to deploy the NIKA AI platform on Vercel with an always-on backend that keeps your AI Data Analyst services running continuously.

## Features Implemented

### 1. Serverless Backend Architecture
- **API Endpoints**: All backend routes converted to Vercel serverless functions
- **Warm State**: Backend services kept warm with health checks
- **Auto-scaling**: Automatically scales with demand

### 2. Keep-Alive Mechanisms
- **Cron Jobs**: Health check runs every 5 minutes (`*/5 * * * *`)
- **Warm-up Functions**: Backend services initialized on first request
- **State Management**: Backend state maintained between invocations

### 3. Configuration Updates
- **Vercel.json**: Updated with proper function configuration
- **Cron Jobs**: Automatic health checks to prevent cold starts
- **Memory/Duration**: Increased to 1024MB memory and 60s timeout

## Files Added/Modified

### New Files:
- `api/backend-server.ts` - Main backend serverless function
- Contains AI Data Analyst functionality
- Handles warming and state management

### Modified Files:
- `vercel.json` - Added cron jobs and function configuration
- `frontend/config.ts` - Production-ready API configuration
- `api/health.ts` - Enhanced health check endpoint

## Deployment Steps

### 1. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod
```

### 2. Environment Variables
Set these in your Vercel dashboard:
- `GEMINI_API_KEY` - Your Google Gemini API key
- `FIREBASE_*` - Firebase configuration (optional)
- `NODE_ENV` - Set to `production`

### 3. Verify Deployment
Check these endpoints:
- `https://your-app.vercel.app/api/health` - Health check
- `https://your-app.vercel.app/api/ai-suggestions` - AI Data Analyst

## Keep-Alive Strategy

### Cron Job Configuration
```json
{
  "crons": [
    {
      "path": "/api/health",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

### Benefits:
1. **Prevents Cold Starts**: Backend stays warm
2. **Consistent Performance**: Faster response times
3. **Reliability**: Services always available
4. **Cost Effective**: Only runs when needed

## Monitoring

### Health Check Response
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "NIKA AI Backend",
  "version": "1.0.0",
  "uptime": 3600,
  "memory": {...},
  "message": "Backend is running and ready to serve requests"
}
```

### AI Suggestions Endpoint
- **URL**: `/api/ai-suggestions`
- **Method**: POST
- **Response**: AI Data Analyst insights in your required JSON format

## Performance Optimization

### 1. Function Configuration
- **Memory**: 1024MB (increased from default)
- **Duration**: 60 seconds (increased from 30)
- **Timeout**: Properly handled for long AI operations

### 2. Caching Strategy
- **No Cache**: API endpoints set to `no-store`
- **State Management**: Backend state preserved
- **Warm Transfers**: Quick response times

## Troubleshooting

### Common Issues:
1. **Cold Starts**: Fixed by cron jobs
2. **Timeout Errors**: Increased duration to 60s
3. **Memory Issues**: Increased to 1024MB
4. **CORS Issues**: Headers properly configured

### Debug Mode:
Add `?debug=true` to any endpoint for additional logging.

## Cost Considerations

### Vercel Functions:
- **Free Tier**: 100GB-hours/month
- **Pro Plan**: More generous limits
- **Cron Jobs**: Minimal impact on costs

### Optimization Tips:
1. Monitor function execution time
2. Check memory usage patterns
3. Review cron job effectiveness
4. Scale based on actual usage

## Next Steps

1. **Deploy**: Push changes and deploy to Vercel
2. **Test**: Verify all endpoints work correctly
3. **Monitor**: Set up alerts for health checks
4. **Scale**: Adjust resources based on usage

## Support

For issues:
1. Check Vercel function logs
2. Verify environment variables
3. Test health check endpoint
4. Review cron job execution

Your NIKA AI platform with always-on backend is now ready for production deployment! 🚀
