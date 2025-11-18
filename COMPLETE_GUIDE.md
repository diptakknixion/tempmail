# TempMail - Complete Setup & Usage Guide

A comprehensive guide to setting up and using your temporary email service locally and with cloud services.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Local Setup](#local-setup)
3. [Using the Web Interface](#using-the-web-interface)
4. [API Reference](#api-reference)
5. [Cloud Integration (ngrok)](#cloud-integration-ngrok)
6. [Gamma.app Integration](#gammaapp-integration)
7. [Troubleshooting](#troubleshooting)

---

## Quick Start

**Minimum steps to get running:**

```bash
# 1. Install Python dependencies
pip install -r requirements.txt

# 2. Start the backend
python app.py

# 3. Open in browser
# Open: d:\Blender_Codes\Codes\Py\Temp Mail\index.html
```

That's it! You now have a working temporary email service.

---

## Local Setup

### Prerequisites

- **Python 3.8+** (required)
- **Modern web browser** (Chrome, Firefox, Edge, Safari)
- **Optional:** ngrok (for cloud integration)

### Step 1: Install Dependencies

Navigate to the project folder and install Python packages:

```bash
cd d:\Blender_Codes\Codes\Py\Temp Mail
pip install -r requirements.txt
```

**What gets installed:**
- `Flask==2.3.3` - Web framework for the API
- `Flask-CORS==4.0.0` - Allows frontend to communicate with backend
- `python-dotenv==1.0.0` - Environment variables (optional)

### Step 2: Start the Backend Server

```bash
python app.py
```

**Expected output:**
```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
```

**Keep this terminal open** - it's your API server.

### Step 3: Open the Frontend

Open the HTML file in your browser:
- **File path:** `d:\Blender_Codes\Codes\Py\Temp Mail\index.html`
- **Or direct URL:** `file:///d:/Blender_Codes/Codes/Py/Temp%20Mail/index.html`

You should see the TempMail interface with a purple gradient background.

---

## Using the Web Interface

### Generating a Temporary Email

1. **Click "Generate New Address"**
   - A random email like `abc123def456@mailbox.io` is created
   - The address is valid for **1 hour**

2. **Copy the Email**
   - Click the 📋 icon next to the email address
   - It's automatically copied to your clipboard
   - You'll see "Copied!" confirmation

3. **Use the Email**
   - Paste it into any website's signup form
   - Use it for testing, registrations, or avoiding spam

### Checking Your Inbox

1. **Auto-Refresh**
   - The inbox automatically refreshes every 3 seconds
   - No need to manually refresh

2. **View Emails**
   - Emails appear in the inbox list as they arrive
   - Shows: Sender, Subject, and Timestamp

3. **Read Full Email**
   - Click any email to view its complete content
   - Shows: From, Date, and Full Body

### Testing (Development)

1. **Click "Test Email"**
   - A form appears to send test emails
   - Fill in: Sender email, Subject, Body

2. **Send Test Email**
   - Click "Send"
   - The email appears in your inbox immediately
   - Useful for testing without real emails

3. **Close Test Form**
   - Click "Cancel" to hide the test email form

### Managing Addresses

1. **Generate New Address**
   - Click "New Address" to create another temp email
   - Old address and emails are preserved
   - Switch between addresses by generating new ones

2. **Delete Address**
   - Click "Delete" to remove the current address
   - All associated emails are deleted
   - You'll return to the welcome screen

---

## API Reference

All endpoints are available at: `http://localhost:5000/api`

### 1. Generate New Address

**Request:**
```
POST /api/generate
```

**Response:**
```json
{
  "success": true,
  "id": "062b49f0-9b84-42bd-8226-5b570ca66bc0",
  "email": "abc123def456@mailbox.io",
  "expires_at": "2025-11-18T12:00:00"
}
```

**Use case:** Create a new temporary email address

---

### 2. Get Inbox

**Request:**
```
GET /api/inbox/{address_id}
```

**Example:**
```
GET /api/inbox/062b49f0-9b84-42bd-8226-5b570ca66bc0
```

**Response:**
```json
{
  "success": true,
  "email": "abc123def456@mailbox.io",
  "expires_at": "2025-11-18T12:00:00",
  "emails": [
    {
      "id": "email-uuid-1",
      "sender": "noreply@example.com",
      "subject": "Verify your email",
      "received_at": "2025-11-18T11:00:00"
    },
    {
      "id": "email-uuid-2",
      "sender": "support@website.com",
      "subject": "Welcome!",
      "received_at": "2025-11-18T11:05:00"
    }
  ]
}
```

**Use case:** Check all emails for an address

---

### 3. Get Email Content

**Request:**
```
GET /api/email/{email_id}
```

**Example:**
```
GET /api/email/email-uuid-1
```

**Response:**
```json
{
  "success": true,
  "sender": "noreply@example.com",
  "subject": "Verify your email",
  "body": "Click here to verify your account: https://example.com/verify?token=abc123",
  "received_at": "2025-11-18T11:00:00"
}
```

**Use case:** Read the full content of a specific email

---

### 4. Send Test Email

**Request:**
```
POST /api/email/{address_id}
Content-Type: application/json

{
  "sender": "test@example.com",
  "subject": "Test Subject",
  "body": "This is a test email body"
}
```

**Response:**
```json
{
  "success": true,
  "email_id": "new-email-uuid"
}
```

**Use case:** Simulate receiving an email (for testing)

---

### 5. Delete Address

**Request:**
```
DELETE /api/delete/{address_id}
```

**Example:**
```
DELETE /api/delete/062b49f0-9b84-42bd-8226-5b570ca66bc0
```

**Response:**
```json
{
  "success": true
}
```

**Use case:** Delete an address and all its emails

---

### 6. Health Check

**Request:**
```
GET /health
```

**Response:**
```json
{
  "status": "ok"
}
```

**Use case:** Verify the API is running

---

## Cloud Integration (ngrok)

### Why ngrok?

Your local TempMail runs on `localhost:5000`, which is only accessible from your computer. Cloud services (gamma.app, Zapier, Make, etc.) can't reach it. **ngrok creates a public tunnel** to your local server.

### Step 1: Download ngrok

1. Visit https://ngrok.com/download
2. Download for Windows (you have Windows)
3. Extract the `ngrok.exe` file to a folder

### Step 2: Create ngrok Account (Free)

1. Go to https://ngrok.com/
2. Click "Sign Up" (free account)
3. Verify your email
4. Copy your **Auth Token** from the dashboard

### Step 3: Configure ngrok

Open PowerShell and run:

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
```

Replace `YOUR_AUTH_TOKEN_HERE` with your actual token from the ngrok dashboard.

### Step 4: Start ngrok Tunnel

```bash
ngrok http 5000
```

**Expected output:**
```
ngrok                                                                    (Ctrl+C to quit)

Session Status                online
Account                       your-email@example.com
Version                        3.0.0
Region                         us (United States)
Forwarding                     https://abc123def456.ngrok.io -> http://localhost:5000
Forwarding                     http://abc123def456.ngrok.io -> http://localhost:5000

Web Interface                  http://127.0.0.1:4040
```

**Copy the HTTPS URL:** `https://abc123def456.ngrok.io`

### Step 5: Keep Both Running

Now you need **two terminal windows open:**

**Terminal 1 (Flask Backend):**
```bash
python app.py
# Running on http://127.0.0.1:5000
```

**Terminal 2 (ngrok Tunnel):**
```bash
ngrok http 5000
# Forwarding https://abc123def456.ngrok.io -> http://localhost:5000
```

### Step 6: Test the Public URL

Open your browser and visit:
```
https://abc123def456.ngrok.io/health
```

You should see:
```json
{"status": "ok"}
```

**Congratulations!** Your TempMail is now publicly accessible.

### Important Notes

- **Free ngrok:** URL changes every time you restart (unless you have a paid account)
- **Keep ngrok running:** Close it and the URL stops working
- **HTTPS only:** ngrok provides HTTPS for security
- **Rate limits:** Free tier has rate limits (should be fine for testing)

---

## Gamma.app Integration

### Prerequisites

- ngrok running and public URL ready (see above)
- Gamma.app account
- Basic understanding of HTTP requests

### Complete Workflow Example

Here's a step-by-step workflow to use TempMail with gamma.app:

#### Scenario: Auto-signup and verify email

**Step 1: Generate Temp Email**

```
HTTP Request (POST)
URL: https://YOUR_NGROK_URL/api/generate
Method: POST
Headers: Content-Type: application/json
Body: {}

Store response as: temp_email_response
```

**Extract from response:**
- `email` → Use this for signup
- `id` → Use this for checking inbox

**Step 2: Signup on Website**

```
HTTP Request (POST)
URL: https://example.com/signup
Method: POST
Headers: Content-Type: application/json
Body: {
  "email": "{{temp_email_response.email}}",
  "password": "TestPassword123!",
  "name": "Test User"
}

Store response as: signup_response
```

**Step 3: Wait for Email**

```
Wait: 5 seconds
(Allow time for email to arrive)
```

**Step 4: Check Inbox**

```
HTTP Request (GET)
URL: https://YOUR_NGROK_URL/api/inbox/{{temp_email_response.id}}
Method: GET

Store response as: inbox_response
```

**Step 5: Get First Email**

```
Extract: {{inbox_response.emails[0].id}}
Store as: email_id
```

**Step 6: Read Email Content**

```
HTTP Request (GET)
URL: https://YOUR_NGROK_URL/api/email/{{email_id}}
Method: GET

Store response as: email_content
```

**Step 7: Extract Verification Link**

```
Text Processing: Extract URL from {{email_content.body}}
Pattern: https://example.com/verify?token=.*
Store as: verification_link
```

**Step 8: Click Verification Link**

```
HTTP Request (GET)
URL: {{verification_link}}
Method: GET

Store response as: verification_response
```

**Step 9: Verify Account**

```
Condition: If verification_response.status == 200
Then: Account verified successfully
```

**Step 10: Cleanup**

```
HTTP Request (DELETE)
URL: https://YOUR_NGROK_URL/api/delete/{{temp_email_response.id}}
Method: DELETE
```

### Gamma.app Code Example

If gamma.app uses JavaScript/Node.js, here's sample code:

```javascript
// Step 1: Generate email
const generateResponse = await fetch('https://YOUR_NGROK_URL/api/generate', {
  method: 'POST'
});
const tempEmail = await generateResponse.json();
console.log('Generated:', tempEmail.email);

// Step 2: Use email for signup
const signupResponse = await fetch('https://example.com/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: tempEmail.email,
    password: 'TestPassword123!'
  })
});

// Step 3: Wait and check inbox
await new Promise(resolve => setTimeout(resolve, 5000));

const inboxResponse = await fetch(
  `https://YOUR_NGROK_URL/api/inbox/${tempEmail.id}`
);
const inbox = await inboxResponse.json();

// Step 4: Get email content
if (inbox.emails.length > 0) {
  const emailResponse = await fetch(
    `https://YOUR_NGROK_URL/api/email/${inbox.emails[0].id}`
  );
  const email = await emailResponse.json();
  console.log('Email body:', email.body);
  
  // Extract verification link and process...
}

// Step 5: Cleanup
await fetch(`https://YOUR_NGROK_URL/api/delete/${tempEmail.id}`, {
  method: 'DELETE'
});
```

---

## Troubleshooting

### Problem: "Connection refused" error

**Cause:** Flask backend is not running

**Solution:**
```bash
# Make sure you're in the correct directory
cd d:\Blender_Codes\Codes\Py\Temp Mail

# Start Flask
python app.py
```

---

### Problem: ngrok shows "Connection refused"

**Cause:** Flask is not running on port 5000

**Solution:**
1. Check Flask is running: `python app.py`
2. Verify it says "Running on http://127.0.0.1:5000"
3. Then start ngrok in a new terminal

---

### Problem: "Address not found" error

**Cause:** Address has expired (1 hour limit) or doesn't exist

**Solution:**
- Generate a new address
- Addresses automatically expire after 1 hour
- Check the address ID is correct

---

### Problem: Emails not appearing in inbox

**Cause:** 
1. Emails haven't arrived yet (takes a few seconds)
2. Email was sent to wrong address
3. Inbox not refreshing

**Solution:**
1. Wait 5-10 seconds
2. Click "Refresh" button
3. Check the email address is correct
4. Use "Test Email" to verify the system works

---

### Problem: ngrok URL keeps changing

**Cause:** Using free ngrok account

**Solution:**
- Free accounts get new URLs on restart
- Upgrade to paid ngrok for static URLs
- Or update your gamma.app workflow with new URL each time

---

### Problem: CORS errors in browser console

**Cause:** Frontend can't communicate with backend

**Solution:**
1. Verify Flask is running
2. Check the API URL is correct (`http://localhost:5000`)
3. Restart Flask: `python app.py`

---

### Problem: Port 5000 already in use

**Cause:** Another application is using port 5000

**Solution:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Or use a different port in app.py
# Change: app.run(debug=True, port=5001)
```

---

## Database

### Location
- **File:** `tempmail.db` (created automatically in project folder)
- **Type:** SQLite3
- **Size:** Grows as you add emails

### Tables

**addresses table:**
```
id (UUID)           - Unique address ID
email (TEXT)        - Email address
created_at (TIME)   - When created
expires_at (TIME)   - When it expires (1 hour)
```

**emails table:**
```
id (UUID)           - Unique email ID
address_id (UUID)   - Which address received it
sender (TEXT)       - From address
subject (TEXT)      - Email subject
body (TEXT)         - Email body
received_at (TIME)  - When received
```

### Backup

To backup your data:
```bash
# Copy the database file
copy tempmail.db tempmail_backup.db
```

---

## Security Notes

### Local Use (No ngrok)
- ✅ Completely private
- ✅ Only accessible from your computer
- ✅ No internet exposure

### With ngrok
- ⚠️ API is publicly accessible
- ⚠️ Anyone with the URL can generate emails
- ⚠️ No authentication by default

### Recommendations
- Don't share your ngrok URL publicly
- Use ngrok's IP whitelist feature (paid)
- Consider adding authentication to Flask if needed
- Keep ngrok updated

---

## Advanced: Custom Domain

If you want a custom domain instead of `mailbox.io`:

1. Edit `app.py` line 48:
```python
domain = 'your-custom-domain.com'
```

2. Restart Flask

3. New emails will use your custom domain

---

## Advanced: Longer Expiration

To change address expiration from 1 hour to something else:

1. Edit `app.py` line 57:
```python
expires_at = datetime.now() + timedelta(hours=24)  # 24 hours instead of 1
```

2. Restart Flask

---

## Support & Resources

- **ngrok docs:** https://ngrok.com/docs
- **Flask docs:** https://flask.palletsprojects.com/
- **Gamma.app docs:** https://gamma.app/docs
- **SQLite docs:** https://www.sqlite.org/docs.html

---

## Summary

You now have:
- ✅ A working temporary email service
- ✅ Local web interface
- ✅ REST API for automation
- ✅ Cloud integration via ngrok
- ✅ Gamma.app workflow examples
- ✅ Complete troubleshooting guide

**Next steps:**
1. Start Flask: `python app.py`
2. Open `index.html` in browser
3. Generate a temp email and test it
4. When ready for cloud: Setup ngrok and integrate with gamma.app
