# AI Job Posting System - Setup Guide

## 🎯 Overview

The AI Job Posting System can work in two modes:

### 🟢 Demo Mode (Default)
- **Mock AI processing** - No external API calls
- **Perfect for testing** - See how the system works instantly
- **No rate limits** - Test with any job URL
- **No API costs** - Free to use

### 🔥 Production Mode  
- **Real OpenAI integration** - Uses GPT-3.5-turbo for content rewriting
- **Professional results** - AI-optimized job descriptions and requirements
- **Requires API key** - OpenAI account needed
- **Rate limits apply** - Based on your OpenAI plan

---

## 🚀 Quick Start (Demo Mode)

The system is **ready to use immediately** in demo mode:

1. **Start the application**:
   ```bash
   ./mvnw spring-boot:run
   ```

2. **Open admin dashboard**: `http://localhost:8080`
   - Username: `admin`
   - Password: `admin123`

3. **Test AI job posting**:
   - Click "AI Job Processing"
   - Enter any job URL (e.g., from LinkedIn, Indeed, company websites)
   - Click "Preview with AI" - gets instant mock results!

---

## 🔧 Production Setup (Real OpenAI)

### Step 1: Get OpenAI API Key

1. **Sign up at OpenAI**: https://platform.openai.com
2. **Create API key**: Dashboard → API Keys → Create new secret key
3. **Choose your plan**: 
   - **Free tier**: $5 credit, good for testing
   - **Pay-as-you-go**: $0.002 per 1K tokens (~200 job processings = $1)

### Step 2: Configure Application

1. **Update `application.properties`**:
   ```properties
   # Switch to production mode
   app.demo-mode=false
   
   # Add your real OpenAI API key
   openai.api.key=sk-your-actual-api-key-here
   ```

2. **Restart the application**:
   ```bash
   ./mvnw spring-boot:run
   ```

### Step 3: Production Features

✅ **Real AI content rewriting**  
✅ **Professional job descriptions**  
✅ **Optimized requirements formatting**  
✅ **Smart company name extraction**  
✅ **Rate limiting with retry logic**  
✅ **Comprehensive error handling**  

---

## 🛡️ Rate Limiting & Error Handling

### Built-in Protection
- **Automatic retry**: 3 attempts with exponential backoff
- **Rate limiting**: 2-second intervals between requests
- **Smart error handling**: Specific messages for different issues
- **Graceful degradation**: Clear user feedback

### OpenAI Rate Limits
- **Free tier**: 3 requests/minute, 200 requests/day
- **Tier 1** ($5+ spent): 3,500 requests/minute
- **Tier 2** ($50+ spent): 5,000 requests/minute

### Cost Estimation
- **Typical job**: ~1,500 tokens (input + output)
- **Cost per job**: ~$0.003 (less than 1 cent)
- **100 jobs processed**: ~$0.30

---

## 🐛 Troubleshooting

### "Rate limit exceeded" Error
```
✅ This is normal behavior - you're hitting OpenAI's limits
✅ Wait 1-2 minutes and try again
✅ Consider upgrading your OpenAI plan for higher limits
```

### "Job not found" Error
```
✅ Check if the URL is publicly accessible
✅ Ensure the job posting hasn't expired
✅ Try a different job URL
```

### API Key Issues
```
✅ Verify your API key is correct
✅ Check your OpenAI account has credits
✅ Ensure no extra spaces in the key
```

---

## 📊 Demo vs Production Comparison

| Feature | Demo Mode | Production Mode |
|---------|-----------|-----------------|
| **Setup Time** | ⚡ Instant | 🕐 5 minutes |
| **Cost** | 🆓 Free | 💰 ~$0.003/job |
| **Rate Limits** | ❌ None | ⚠️ Based on plan |
| **Content Quality** | 📝 Good mock | 🎯 AI-optimized |
| **Job URL Support** | ✅ Any URL | ✅ Any URL |
| **Error Simulation** | ✅ Yes | ✅ Real handling |

---

## 🎉 Success Stories

### Demo Mode Testing
```
✅ Test job URL: https://techjobadda.com/2025/04/14/adobe-2025-recruitment-drive
✅ Web scraping: 29,284 characters extracted
✅ Mock AI processing: Professional format generated
✅ Job posting: Successfully created in database
```

### Production Results
```
✅ Real AI processing: GPT-3.5-turbo optimization
✅ Professional descriptions: Improved readability
✅ Smart formatting: Bullet points, sections, emphasis
✅ SEO optimization: Keywords and structure enhanced
```

---

## 🔄 Switching Between Modes

### Enable Demo Mode
```properties
app.demo-mode=true
```

### Enable Production Mode
```properties
app.demo-mode=false
openai.api.key=your-real-api-key
```

**No other changes needed!** The system automatically detects the mode and adjusts behavior.

---

## 📞 Support

Need help? The system includes comprehensive error messages and logging to help you troubleshoot any issues.

**Happy job posting! 🚀**
