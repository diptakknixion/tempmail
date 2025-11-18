# TempMail - Disposable Email Service

A local temporary email service that generates disposable email addresses with their own inboxes. Perfect for testing and signing up on websites without using your real email.

## Features

- ✉️ Generate unlimited temporary email addresses
- 📬 View inbox for each address
- 🔄 Auto-refresh inbox every 3 seconds
- 📋 Copy email address to clipboard
- 🗑️ Delete addresses and all associated emails
- 🧪 Send test emails for development
- 🎨 Modern, responsive UI
- ⏱️ Addresses expire after 1 hour

## Project Structure

```
Temp Mail/
├── app.py                 # Flask backend API
├── requirements.txt       # Python dependencies
├── frontend/              # React frontend
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js
│       ├── App.css
│       ├── index.js
│       └── index.css
└── README.md
```

## Setup & Installation

### Prerequisites
- Python 3.8+

### Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the Flask server:
```bash
python app.py
```

The backend will start on `http://localhost:5000`

### Frontend Setup

**Option A: Standalone HTML (No npm required)**
- Simply open `index.html` in your browser
- Works immediately with the Flask backend

**Option B: React Frontend (Requires Node.js)**
1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will open at `http://localhost:3000`

## Usage - Local

1. Click "Generate New Address" to create a temporary email
2. Copy the email address using the copy button
3. Use this email on any website
4. The inbox will auto-refresh every 3 seconds to show new emails
5. Click on any email to view its full content
6. Use "Test Email" button to send test emails (for development)
7. Click "Delete" to remove the address and all its emails

## Usage - With Cloud Services (Gamma.app, Zapier, etc.)

### Step 1: Setup ngrok Tunnel

1. Download ngrok from https://ngrok.com/download
2. Extract and run:
```bash
ngrok http 5000
```
3. Copy the public URL (looks like: `https://abc123.ngrok.io`)

### Step 2: Use in Cloud Services

Replace `localhost:5000` with your ngrok URL in any cloud automation tool:

**Example for gamma.app:**
```
POST https://abc123.ngrok.io/api/generate
GET https://abc123.ngrok.io/api/inbox/{address_id}
GET https://abc123.ngrok.io/api/email/{email_id}
```

### Step 3: Keep ngrok Running

- Keep the ngrok terminal window open while using it
- The URL changes each time you restart ngrok (unless you have a paid account)
- Your TempMail API is now accessible from anywhere in the world

## API Endpoints

### Generate Address
```
POST /api/generate
Response: { id, email, expires_at }
```

### Get Inbox
```
GET /api/inbox/<address_id>
Response: { email, expires_at, emails[] }
```

### Get Email Content
```
GET /api/email/<email_id>
Response: { sender, subject, body, received_at }
```

### Send Test Email (Development)
```
POST /api/email/<address_id>
Body: { sender, subject, body }
```

### Delete Address
```
DELETE /api/delete/<address_id>
```

## Database

The application uses SQLite (`tempmail.db`) to store:
- Temporary email addresses
- Received emails with metadata

The database is automatically created on first run.

## Notes

- Addresses are valid for 1 hour
- This is a local service - emails are not actually received from the internet
- Use the "Test Email" feature to simulate incoming emails
- All data is stored locally in `tempmail.db`

## Future Enhancements

- Real SMTP integration for actual email receiving
- Email filtering and search
- Custom domain support
- Bulk email generation
- Email forwarding
- Dark mode
