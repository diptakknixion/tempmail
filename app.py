import os
import sqlite3
import uuid
import string
import random
from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DB_PATH = 'tempmail.db'

def init_db():
    """Initialize SQLite database"""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    # Create tables
    c.execute('''
        CREATE TABLE IF NOT EXISTS addresses (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP NOT NULL
        )
    ''')
    
    c.execute('''
        CREATE TABLE IF NOT EXISTS emails (
            id TEXT PRIMARY KEY,
            address_id TEXT NOT NULL,
            sender TEXT,
            subject TEXT,
            body TEXT,
            received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    conn.close()

def generate_temp_email():
    """Generate a random temporary email address"""
    username = ''.join(random.choices(string.ascii_lowercase + string.digits, k=10))
    domain = 'mailbox.io'
    return f"{username}@{domain}"

@app.route('/api/generate', methods=['POST'])
def generate_address():
    """Generate a new temporary email address"""
    try:
        email = generate_temp_email()
        address_id = str(uuid.uuid4())
        expires_at = datetime.now() + timedelta(hours=1)
        
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute(
            'INSERT INTO addresses (id, email, expires_at) VALUES (?, ?, ?)',
            (address_id, email, expires_at)
        )
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'id': address_id,
            'email': email,
            'expires_at': expires_at.isoformat()
        }), 201
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/inbox/<address_id>', methods=['GET'])
def get_inbox(address_id):
    """Get all emails for a temporary address"""
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        
        # Get address info
        c.execute('SELECT email, expires_at FROM addresses WHERE id = ?', (address_id,))
        address = c.fetchone()
        
        if not address:
            conn.close()
            return jsonify({'success': False, 'error': 'Address not found'}), 404
        
        # Get emails
        c.execute(
            'SELECT id, sender, subject, received_at FROM emails WHERE address_id = ? ORDER BY received_at DESC',
            (address_id,)
        )
        emails = [
            {
                'id': row[0],
                'sender': row[1],
                'subject': row[2],
                'received_at': row[3]
            }
            for row in c.fetchall()
        ]
        
        conn.close()
        
        return jsonify({
            'success': True,
            'email': address[0],
            'expires_at': address[1],
            'emails': emails
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/email/<email_id>', methods=['GET'])
def get_email(email_id):
    """Get full email content"""
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        
        c.execute('SELECT sender, subject, body, received_at FROM emails WHERE id = ?', (email_id,))
        email = c.fetchone()
        conn.close()
        
        if not email:
            return jsonify({'success': False, 'error': 'Email not found'}), 404
        
        return jsonify({
            'success': True,
            'sender': email[0],
            'subject': email[1],
            'body': email[2],
            'received_at': email[3]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/email/<address_id>', methods=['POST'])
def receive_email(address_id):
    """Simulate receiving an email (for testing)"""
    try:
        data = request.json
        email_id = str(uuid.uuid4())
        
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        
        # Verify address exists
        c.execute('SELECT id FROM addresses WHERE id = ?', (address_id,))
        if not c.fetchone():
            conn.close()
            return jsonify({'success': False, 'error': 'Address not found'}), 404
        
        c.execute(
            'INSERT INTO emails (id, address_id, sender, subject, body) VALUES (?, ?, ?, ?, ?)',
            (email_id, address_id, data.get('sender', 'unknown'), data.get('subject', ''), data.get('body', ''))
        )
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'email_id': email_id}), 201
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/delete/<address_id>', methods=['DELETE'])
def delete_address(address_id):
    """Delete a temporary address and all its emails"""
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('DELETE FROM addresses WHERE id = ?', (address_id,))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'}), 200

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
