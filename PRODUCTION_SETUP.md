# 🚀 Production Environment Setup

## Critical Environment Variables for Vercel

Add these environment variables in your Vercel dashboard (`Settings > Environment Variables`):

### **Authentication & Security**
```bash
ADMIN_TOKEN="a838847shd374875y8sd8f88e37387sd87862j2h2jg2bn2jg2767wushb2"
NEXT_PUBLIC_ADMIN_TOKEN="a838847shd374875y8sd8f88e37387sd87862j2h2jg2bn2jg2767wushb2"
CRON_SHARED_SECRET="your-cron-secret-here"
```

### **Database**
```bash
DATABASE_URL="your-postgres-connection-string"
DIRECT_DATABASE_URL="your-postgres-connection-string"
```

### **Email System (Resend)**
```bash
RESEND_API_KEY="re_your_api_key_here"
RESEND_WEBHOOK_SECRET="whsec_your_webhook_secret"
EMAIL_FROM="softly.becoming.studio@gmail.com"
TEST_EMAIL="sammii.h@icloud.com"
```

### **Payments (Stripe)**
```bash
STRIPE_SECRET_KEY="sk_live_or_test_key"
STRIPE_WEBHOOK_SECRET="whsec_stripe_webhook_secret"
STRIPE_PRICE_ID="price_your_subscription_price_id"
```

### **Storage (Vercel Blob)**
```bash
BLOB_READ_WRITE_TOKEN="vercel_blob_token"
```

### **Social Media (Ayrshare)**
```bash
AYRSHARE_API_KEY="your_ayrshare_key"
AYRSHARE_PROFILE="your_instagram_handle"
```

### **Redis (Upstash)**
```bash
REDIS_URL="rediss://your-redis-url"
REDIS_PREFIX="softrebuild"
```

### **Base Configuration**
```bash
NEXT_PUBLIC_BASE_URL="https://softly-becoming.vercel.app"
```

---

## 🔧 Required Vercel Settings

### **1. Build Command**
```bash
pnpm build && pnpm db:generate
```

### **2. Install Command**
```bash
pnpm install
```

### **3. Node.js Version**
Set to `18.x` or `20.x`

---

## 📋 Production Checklist

### **Before Deployment:**
- [ ] All environment variables added to Vercel
- [ ] Database migrations run: `pnpm db:migrate`
- [ ] Stripe webhooks configured
- [ ] Resend webhooks configured
- [ ] Domain DNS properly configured

### **After Deployment:**
- [ ] Test admin login: `https://your-domain.com/admin`
- [ ] Test email system: `https://your-domain.com/test/email`
- [ ] Test subscription: `https://your-domain.com/inbox`
- [ ] Test webhook endpoints: `/api/webhooks/stripe` and `/api/webhooks/resend`
- [ ] Verify analytics: `https://your-domain.com/admin/email-analytics`

### **Health Checks:**
- [ ] System health: `https://your-domain.com/api/health`
- [ ] Database connection working
- [ ] Email delivery working
- [ ] Payment processing working

---

## 🚨 Common Production Issues

### **401 Unauthorized Errors**
**Cause:** Missing or mismatched admin tokens
**Fix:** Ensure both `ADMIN_TOKEN` and `NEXT_PUBLIC_ADMIN_TOKEN` are set to the same value

### **404 Not Found Errors**
**Cause:** Missing pages or API routes
**Fix:** Verify all required files are deployed and routes exist

### **Email Not Sending**
**Cause:** Missing email environment variables or domain not verified
**Fix:** Check RESEND_API_KEY, EMAIL_FROM, and verify domain in Resend dashboard

### **Webhook Failures**
**Cause:** Incorrect webhook URLs or missing secrets
**Fix:** Verify webhook URLs match your domain and secrets are correctly set

---

## 🔍 Debugging Production Issues

### **Check Vercel Logs**
```bash
vercel logs --follow
```

### **Test API Endpoints**
```bash
# Test admin authentication
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://your-domain.com/api/admin/metrics

# Test email system
curl https://your-domain.com/api/test/email?email=test@example.com

# Test health endpoint
curl https://your-domain.com/api/health
```

### **Environment Variable Check**
Use the health endpoint to verify configuration:
```
GET https://your-domain.com/api/health
```

---

## 📞 Support

If you encounter issues:
1. Check Vercel deployment logs
2. Verify all environment variables are set
3. Test individual API endpoints
4. Check webhook delivery logs in Stripe/Resend dashboards
5. Use the health endpoint to diagnose configuration issues

