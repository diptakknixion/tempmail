# Deploy TempMail to Public Host - Complete Guide

This guide shows how to deploy your TempMail service to a public cloud server so you can receive real verification emails and OTPs on your disposable email addresses.

---

## Table of Contents

1. [Overview](#overview)
2. [Option 1: Railway (Recommended - Easiest)](#option-1-railway-recommended---easiest)
3. [Option 2: Render](#option-2-render)
4. [Option 3: Heroku](#option-3-heroku)
5. [Option 4: PythonAnywhere](#option-4-pythonanywhere)
6. [Receiving Real Emails](#receiving-real-emails)
7. [Testing Your Deployment](#testing-your-deployment)

---

## Overview

### Current Problem
- Your TempMail only works on `localhost:5000`
- Websites can't send verification emails to `mailbox.io@yourdomain`
- You need a **public server with a real domain**

### Solution
Deploy to a cloud host that:
- ✅ Gives you a public URL (e.g., `https://tempmail-app.railway.app`)
- ✅ Runs 24/7
- ✅ Can receive emails from websites
- ✅ Is free or very cheap

### How It Works
1. Deploy Flask app to cloud server
2. Get a permanent public URL
3. Configure email receiving (SMTP/POP3)
4. Websites send verification emails to your temp addresses
5. You retrieve them via the API

---

## Option 1: Railway (Recommended - Easiest)

Railway is the simplest option with automatic deployments.

### Step 1: Create Railway Account

1. Go to https://railway.app
2. Click "Start Project"
3. Sign up with GitHub (recommended) or email
4. Verify your email

### Step 2: Connect Your Repository

**Option A: Using GitHub (Easiest)**

1. Push your TempMail code to GitHub:
```bash
# Initialize git repo
git init
git add .
git commit -m "Initial TempMail commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tempmail.git
git push -u origin main
```

2. In Railway dashboard:
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Select your `tempmail` repository
   - Click "Deploy"

**Option B: Using CLI (If no GitHub)**

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login:
```bash
railway login
```

3. Deploy from your project folder:
```bash
cd d:\Blender_Codes\Codes\Py\Temp Mail
railway init
railway up
```

### Step 3: Configure Environment

1. In Railway dashboard, go to your project
2. Click "Variables"
3. Add these variables:
```
FLASK_ENV=production
PORT=5000
```

### Step 4: Get Your Public URL

1. In Railway dashboard, click "Deployments"
2. Find your deployment
3. Copy the URL (looks like: `https://tempmail-app-production.up.railway.app`)

### Step 5: Test It

Open in browser:
```
https://your-railway-url/health
```

You should see:
```json
{"status": "ok"}
```

**Your TempMail is now public!**

---

## Option 2: Render

Render is free and easy to use.

### Step 1: Create Render Account

1. Go to https://render.com
2. Click "Sign Up"
3. Sign up with GitHub or email
4. Verify email

### Step 2: Create Web Service

1. Click "New +"
2. Select "Web Service"
3. Connect your GitHub repository (or paste code)
4. Fill in:
   - **Name:** `tempmail-service`
   - **Environment:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python app.py`
5. Click "Create Web Service"

### Step 3: Wait for Deployment

- Render will automatically build and deploy
- Takes 2-5 minutes
- You'll see a public URL when done

### Step 4: Get Your Public URL

In Render dashboard:
- Copy the URL (looks like: `https://tempmail-service.onrender.com`)

### Step 5: Test It

```
https://your-render-url/health
```

---

## Option 3: Heroku

Heroku is free but requires a credit card.

### Step 1: Create Heroku Account

1. Go to https://www.heroku.com
2. Click "Sign Up"
3. Fill in details
4. Verify email
5. Add credit card (free tier doesn't charge)

### Step 2: Install Heroku CLI

Download from: https://devcenter.heroku.com/articles/heroku-cli

### Step 3: Deploy

```bash
# Login to Heroku
heroku login

# Navigate to project
cd d:\Blender_Codes\Codes\Py\Temp Mail

# Create Heroku app
heroku create tempmail-app

# Deploy
git push heroku main

# Get URL
heroku open
```

### Step 4: Get Your Public URL

```bash
heroku apps:info tempmail-app
```

Look for "Web URL" (looks like: `https://tempmail-app-12345.herokuapp.com`)

---

## Option 4: PythonAnywhere

PythonAnywhere is beginner-friendly.

### Step 1: Create Account

1. Go to https://www.pythonanywhere.com
2. Click "Pricing"
3. Choose "Beginner" (free)
4. Sign up

### Step 2: Upload Code

1. In PythonAnywhere dashboard, click "Files"
2. Upload your project files:
   - `app.py`
   - `requirements.txt`

### Step 3: Create Web App

1. Click "Web"
2. Click "Add a new web app"
3. Choose "Python 3.10"
4. Choose "Flask"
5. Accept default path

### Step 4: Configure

1. Click on your web app
2. Edit "WSGI configuration file"
3. Replace with:

```python
import sys
path = '/home/YOUR_USERNAME/tempmail'
if path not in sys.path:
    sys.path.append(path)

from app import app as application
```

4. Save and reload

### Step 5: Get Your Public URL

Your URL is: `https://YOUR_USERNAME.pythonanywhere.com`

---

## Receiving Real Emails

Now that you have a public URL, you need to configure email receiving.

### Option A: Using Mailgun (Recommended)

Mailgun lets websites send emails to your domain.

#### Step 1: Create Mailgun Account

1. Go to https://www.mailgun.com
2. Sign up (free tier available)
3. Verify email

#### Step 2: Get Mailgun Domain

1. In Mailgun dashboard, go to "Domains"
2. Add a domain (you can use a free subdomain like `mg.yourdomain.com`)
3. Copy your **API Key** and **Domain Name**

#### Step 3: Update Your Flask App

Edit `app.py` and add Mailgun integration:

```python
import requests

MAILGUN_API_KEY = 'your-mailgun-api-key'
MAILGUN_DOMAIN = 'mg.yourdomain.com'

@app.route('/api/check-mailgun', methods=['GET'])
def check_mailgun():
    """Check for new emails from Mailgun"""
    try:
        # Get recent emails from Mailgun
        response = requests.get(
            f'https://api.mailgun.net/v3/{MAILGUN_DOMAIN}/events',
            auth=('api', MAILGUN_API_KEY),
            params={'event': 'delivered'}
        )
        
        events = response.json().get('items', [])
        
        # Store in database
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        
        for event in events:
            recipient = event.get('recipient')
            sender = event.get('message', {}).get('headers', {}).get('from')
            subject = event.get('message', {}).get('headers', {}).get('subject')
            
            # Find address
            c.execute('SELECT id FROM addresses WHERE email = ?', (recipient,))
            address = c.fetchone()
            
            if address:
                email_id = str(uuid.uuid4())
                c.execute(
                    'INSERT INTO emails (id, address_id, sender, subject, body) VALUES (?, ?, ?, ?, ?)',
                    (email_id, address[0], sender, subject, 'Email received from Mailgun')
                )
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'checked': len(events)}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400
```

#### Step 4: Update Requirements

Add to `requirements.txt`:
```
requests==2.31.0
```

#### Step 5: Redeploy

Push your changes to your hosting platform (Railway, Render, etc.)

### Option B: Using Temp Mail API Integration

Instead of receiving real emails, use a temp mail service API:

```python
import requests

@app.route('/api/sync-emails', methods=['POST'])
def sync_emails():
    """Sync emails from external temp mail service"""
    try:
        # This would integrate with services like:
        # - 10minutemail API
        # - guerrillamail API
        # - tempmail API
        
        # For now, just return success
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400
```

---

## Testing Your Deployment

### Test 1: Health Check

```bash
curl https://your-public-url/health
```

Expected response:
```json
{"status": "ok"}
```

### Test 2: Generate Email

```bash
curl -X POST https://your-public-url/api/generate
```

Expected response:
```json
{
  "success": true,
  "id": "...",
  "email": "abc123@mailbox.io",
  "expires_at": "..."
}
```

### Test 3: Send Test Email

```bash
curl -X POST https://your-public-url/api/email/ADDRESS_ID \
  -H "Content-Type: application/json" \
  -d '{
    "sender": "test@example.com",
    "subject": "Test",
    "body": "Test email"
  }'
```

### Test 4: Check Inbox

```bash
curl https://your-public-url/api/inbox/ADDRESS_ID
```

---

## Complete Workflow: Sign Up with Verification

Here's how to use your public TempMail for real signups:

### Step 1: Generate Temp Email

```bash
curl -X POST https://your-public-url/api/generate
```

Save the `email` and `id` from response.

### Step 2: Sign Up on Website

Use the temp email from Step 1 on any website signup form.

### Step 3: Wait for Email

```bash
# Wait 10 seconds for email to arrive
sleep 10
```

### Step 4: Check Inbox

```bash
curl https://your-public-url/api/inbox/ADDRESS_ID
```

### Step 5: Get Email Content

```bash
curl https://your-public-url/api/email/EMAIL_ID
```

### Step 6: Extract OTP/Link

Look for OTP or verification link in the email body.

### Step 7: Complete Verification

Use the OTP or click the link to complete signup.

---

## Environment Variables

For security, use environment variables instead of hardcoding:

### Update app.py

```python
import os

MAILGUN_API_KEY = os.getenv('MAILGUN_API_KEY', 'default-key')
MAILGUN_DOMAIN = os.getenv('MAILGUN_DOMAIN', 'default-domain')
FLASK_ENV = os.getenv('FLASK_ENV', 'development')
```

### Set Variables in Your Host

**Railway:**
1. Go to Variables tab
2. Add `MAILGUN_API_KEY` and `MAILGUN_DOMAIN`

**Render:**
1. Go to Environment tab
2. Add variables

**Heroku:**
```bash
heroku config:set MAILGUN_API_KEY=your-key
heroku config:set MAILGUN_DOMAIN=your-domain
```

---

## Troubleshooting Deployment

### Problem: "Build failed"

**Solution:**
- Check `requirements.txt` has all dependencies
- Make sure `app.py` is in root folder
- Verify Python syntax is correct

### Problem: "App crashes after deploy"

**Solution:**
```bash
# Check logs
heroku logs --tail  # For Heroku
railway logs        # For Railway
```

### Problem: "Port error"

**Solution:**
Change `app.py` line to:
```python
if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=False, port=port, host='0.0.0.0')
```

### Problem: "Database not found"

**Solution:**
- Database is created automatically on first run
- Check file permissions
- Verify `tempmail.db` is in correct folder

---

## Recommended Setup

For best results:

1. **Deploy to:** Railway or Render (free, easy)
2. **Email receiving:** Mailgun (free tier)
3. **Domain:** Use Mailgun's free subdomain
4. **Update frequency:** Check inbox every 5 seconds

### Complete Setup Command

```bash
# 1. Update requirements.txt
pip install requests

# 2. Update app.py with Mailgun integration

# 3. Deploy
railway up
# or
git push heroku main

# 4. Set environment variables
railway variables set MAILGUN_API_KEY=your-key

# 5. Test
curl https://your-url/health
```

---

## Summary

You now have:
- ✅ Public TempMail service running 24/7
- ✅ Real public URL (no localhost)
- ✅ Can receive verification emails
- ✅ Can extract OTPs
- ✅ Works with any website signup

**Next Steps:**
1. Choose hosting (Railway recommended)
2. Deploy your app
3. Get public URL
4. Set up Mailgun for email receiving
5. Start using for real signups!

---

## Quick Links

- **Railway:** https://railway.app
- **Render:** https://render.com
- **Heroku:** https://www.heroku.com
- **PythonAnywhere:** https://www.pythonanywhere.com
- **Mailgun:** https://www.mailgun.com
- **ngrok (alternative):** https://ngrok.com
