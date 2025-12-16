import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = new Hono();

// Environment variables
const PORT = parseInt(process.env.PORT || '3000');
const ROLE = process.env.ROLE || 'master'; // master | slave
const REPLICAS = process.env.REPLICAS?.split(',') || []; // For master: comma-separated replica URLs
const MASTER_URL = process.env.MASTER_URL || ''; // For slave: master URL
const REPLICATION_DELAY = parseInt(process.env.REPLICATION_DELAY || '0'); // Delay in ms for replication

// Database setup - each node has its own database file
const dbFileName = ROLE === 'master' ? 'master.db' : `slave-${PORT}.db`;
const dbPath = path.join(__dirname, '..', 'data', dbFileName);

// Ensure data directory exists
import { mkdirSync } from 'fs';
try {
   mkdirSync(path.join(__dirname, '..', 'data'), { recursive: true });
} catch { }

const db = new Database(dbPath);

// Create table if not exists
db.exec(`
   CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      author TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
   )
`);

console.log(`📁 Database: ${dbPath}`);

// Prepared statements for better performance
const insertMessage = db.prepare(`
   INSERT OR REPLACE INTO messages (id, content, author, timestamp, date) 
   VALUES (?, ?, ?, ?, ?)
`);

const getAllMessages = db.prepare(`
   SELECT id, content, author, timestamp, date FROM messages ORDER BY created_at DESC
`);

const getMessageCount = db.prepare(`SELECT COUNT(*) as count FROM messages`);

// Message interface
interface Message {
   id: string;
   content: string;
   author: string;
   timestamp: string;
   date: string;
}

// CORS middleware
app.use('*', cors({
   origin: '*',
   allowMethods: ['GET', 'POST', 'OPTIONS'],
   allowHeaders: ['Content-Type'],
}));

// Helper: Generate UUID
const genId = () => crypto.randomUUID();

// Helper: Format timestamp
const formatTime = () => {
   const now = new Date();
   return now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta'
   }) + ' WIB';
};

const formatDate = () => {
   const now = new Date();
   return now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta'
   });
};

// Helper: Replicate to slaves
const replicateToSlaves = async (message: Message) => {
   for (const replicaUrl of REPLICAS) {
      try {
         await fetch(`${replicaUrl}/api/replicate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(message),
         });
         console.log(`✅ Replicated to ${replicaUrl}`);
      } catch (error) {
         console.error(`❌ Failed to replicate to ${replicaUrl}:`, error);
      }
   }
};

// ============ MASTER ENDPOINTS ============

// GET /api/master - Fetch all messages (Strong Consistency)
app.get('/api/master', (c) => {
   const messages = getAllMessages.all() as Message[];
   console.log(`📖 [MASTER] GET /api/master - ${messages.length} messages`);
   return c.json(messages);
});

// POST /api/send - Create new message
app.post('/api/send', async (c) => {
   const body = await c.req.json();

   const newMessage: Message = {
      id: genId(),
      content: body.content || '',
      author: body.author || 'anonymous',
      timestamp: formatTime(),
      date: formatDate(),
   };

   // Save to local database
   insertMessage.run(newMessage.id, newMessage.content, newMessage.author, newMessage.timestamp, newMessage.date);
   console.log(`✍️ [MASTER] New message: "${newMessage.content}" by ${newMessage.author}`);

   // Replicate to slaves asynchronously
   if (ROLE === 'master' && REPLICAS.length > 0) {
      replicateToSlaves(newMessage);
   }

   return c.json(newMessage, 201);
});

// ============ SLAVE ENDPOINTS ============

// POST /api/replicate - Receive replicated message from master
app.post('/api/replicate', async (c) => {
   const message = await c.req.json() as Message;

   // Simulate replication delay
   if (REPLICATION_DELAY > 0) {
      console.log(`⏳ [SLAVE] Waiting ${REPLICATION_DELAY}ms before storing...`);
      await new Promise(resolve => setTimeout(resolve, REPLICATION_DELAY));
   }

   // Save to local database
   insertMessage.run(message.id, message.content, message.author, message.timestamp, message.date);
   console.log(`📥 [SLAVE] Received message: "${message.content}"`);

   return c.json({ success: true });
});

// GET /api/slave - Fetch messages (Eventually Consistent - For Replica A)
app.get('/api/slave', (c) => {
   const messages = getAllMessages.all() as Message[];
   console.log(`📖 [SLAVE] GET /api/slave - ${messages.length} messages`);
   return c.json(messages);
});

// GET /api/slave-delayed - Fetch messages (Weak Consistency - For Replica B)
app.get('/api/slave-delayed', (c) => {
   const messages = getAllMessages.all() as Message[];
   console.log(`📖 [SLAVE-DELAYED] GET /api/slave-delayed - ${messages.length} messages`);
   return c.json(messages);
});

// ============ HEALTH CHECK ============

app.get('/health', (c) => {
   const count = (getMessageCount.get() as { count: number }).count;
   return c.json({
      status: 'ok',
      role: ROLE,
      port: PORT,
      database: dbFileName,
      messagesCount: count,
      replicationDelay: REPLICATION_DELAY
   });
});

// ============ START SERVER ============

console.log(`
🚀 Server starting...
   Role: ${ROLE}
   Port: ${PORT}
   Database: ${dbFileName}
   ${ROLE === 'master' ? `Replicas: ${REPLICAS.join(', ') || 'none'}` : `Master: ${MASTER_URL}`}
   ${REPLICATION_DELAY > 0 ? `Replication Delay: ${REPLICATION_DELAY}ms` : ''}
`);

serve({
   fetch: app.fetch,
   port: PORT,
});

console.log(`✅ Server running on http://localhost:${PORT}`);


