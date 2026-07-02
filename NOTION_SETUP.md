# 📋 Notion Integration Setup

## 🎯 What You'll Get

**Beautiful Notion Dashboard with:**
- 📅 **Tomorrow's Content** - Preview of scheduled posts and newsletters
- 📊 **Live Metrics** - Subscriber counts, email performance
- 💰 **Business Stats** - Revenue, growth trends
- 🎨 **Content Pipeline** - Pack generation status
- ⚡ **Automatic Updates** - Syncs daily via your admin panel

## 🔧 Setup Steps

### 1. Create Notion Integration

1. **Go to [Notion Integrations](https://www.notion.so/my-integrations)**
2. **Click "New integration"**
3. **Name**: "Softly Becoming Dashboard"
4. **Associated workspace**: Select your workspace
5. **Copy the Internal Integration Token** (starts with `secret_`)

### 2. Create Notion Database

1. **Create a new page** in Notion
2. **Add a database** with these properties:

**Database Properties:**
- **Date** (Date) - Primary key
- **Free Subscribers** (Number) 
- **Paid Subscribers** (Number)
- **Email Open Rate** (Number) - Percentage
- **Emails Delivered** (Number)
- **Status** (Select) - Options: Active, Maintenance, Error

3. **Share the database** with your integration:
   - Click **"Share"** on the database page
   - **Add your integration** ("Softly Becoming Dashboard")
   - Give it **edit permissions**

4. **Copy the Database ID** from the URL:
   ```
   https://notion.so/your-workspace/DATABASE_ID?v=...
   ```

### 3. Add Environment Variables

**In Vercel Dashboard:**
```bash
NOTION_API_KEY="secret_your_integration_token_here"
NOTION_DATABASE_ID="your_database_id_here"
```

### 4. Test the Integration

1. **Go to your admin dashboard**: `/admin`
2. **Click "📋 Update Notion Dashboard"**
3. **Check your Notion database** - you should see a new entry!

## 🎨 Dashboard Features

### **Daily Content Preview**
```
📅 Tomorrow's Content
• Morning Post: "you are becoming the person you needed"
• Newsletter: "gentle reminder that progress isn't linear"
```

### **Live Business Metrics**
```
📊 Today's Metrics  
• Total Subscribers: 1,247
• Email Open Rate: 23.4%
• Revenue This Month: £342
```

### **Automated Updates**
- **Manual trigger**: Admin panel button
- **Automatic**: Can be added to your cron jobs
- **Real-time data**: Always current metrics

## 🚀 Advanced Features (Optional)

### **Auto-Sync Daily**
Add to your cron dispatcher to update Notion automatically every morning.

### **Rich Content**
- **Quote preview images** embedded
- **Performance charts** 
- **Growth tracking**

### **Team Collaboration**
- **Share dashboard** with team members
- **Comment on performance**
- **Plan content strategy**

## 🔍 Troubleshooting

### **Common Issues:**
- **"Unauthorized"**: Check integration token
- **"Database not found"**: Verify database ID and permissions
- **"API key invalid"**: Regenerate integration token

### **Debug Endpoint:**
Test the sync manually:
```bash
curl -X POST https://your-domain.com/api/admin/notion-sync \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

**Your Notion dashboard will become the central hub for monitoring your automated content empire!** 🎯✨
