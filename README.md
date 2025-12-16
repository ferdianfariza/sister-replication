# AnonymChat - Distributed Systems Replication Demo

An Anonymous Message Board demonstrating database replication latency (Strong vs. Eventual Consistency).

## 🎯 Purpose

This frontend demonstrates how data consistency works in distributed systems:
- **Strong Consistency** (`/strong`) - Reads from Master, always up-to-date
- **Eventual Consistency** (`/eventually`) - Reads from Replica A, slight delay
- **Weak Consistency** (`/weak`) - Reads from Replica B, more delay

## 🚀 Quick Start (Local Development)

```bash
# Frontend
npm install
npm run dev

# Backend (in separate terminal)
cd backend
npm install
npm run dev
```

Visit: `http://localhost:5173/`

---


## 🖥️ Architecture (1 Master + 3 Slaves)

```
                    ┌─────────────────────┐
                    │       MASTER        │
                    │    (Write Only)     │
                    │      :3000          │
                    └──────────┬──────────┘
                               │
           ┌───────────────────┼───────────────────┐
           │                   │                   │
           ▼                   ▼                   ▼
    ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
    │   SLAVE 1   │     │   SLAVE 2   │     │   SLAVE 3   │
    │   STRONG    │     │  EVENTUALLY │     │    WEAK     │
    │   :3001     │     │   :3002     │     │   :3003     │
    │   0 delay   │     │  2 min      │     │  5 min      │
    └─────────────┘     └─────────────┘     └─────────────┘
          │                   │                   │
          ▼                   ▼                   ▼
      /strong            /eventually           /weak
```

**Flow:**
- Write → Master (:3000) → Replicates to all 3 slaves
- /strong → Reads from Slave 1 (immediate sync)
- /eventually → Reads from Slave 2 (~2 min delay)
- /weak → Reads from Slave 3 (~5 min delay)

---

## 🛠️ VPS Setup (Copy-Paste Commands)

> **VPS Specs:** Ubuntu 22.04, 2 Core CPU, 2GB RAM, 20GB Storage

---

### Step 1: SSH dan Install Dependencies

```bash
# 1. SSH ke VPS (ganti dengan IP kamu)
ssh root@YOUR_VPS_IP

# 2. Update system
apt update && apt upgrade -y

# 3. Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 4. Install PM2 (process manager)
npm install -g pm2

# 5. Install Git
apt install -y git
```

---

### Step 2: Clone dan Setup Project

```bash
# Clone repo (ganti dengan repo kamu)
cd ~
git clone https://github.com/YOUR_USERNAME/sister-replicate.git
cd sister-replicate

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

### Step 3: Jalankan Backend (4 Services)

```bash
cd ~/sister-replicate/backend

# 1. Master (Write Only) - Port 3000
PORT=3000 ROLE=master REPLICAS=http://localhost:3001,http://localhost:3002,http://localhost:3003 pm2 start npm --name "master" -- run start

# 2. Slave 1 - Strong (0 delay) - Port 3001
PORT=3001 ROLE=slave REPLICATION_DELAY=0 pm2 start npm --name "slave-strong" -- run start

# 3. Slave 2 - Eventually (~2 min) - Port 3002
PORT=3002 ROLE=slave REPLICATION_DELAY=120000 pm2 start npm --name "slave-eventually" -- run start

# 4. Slave 3 - Weak (~5 min) - Port 3003
PORT=3003 ROLE=slave REPLICATION_DELAY=300000 pm2 start npm --name "slave-weak" -- run start

# Cek status
pm2 status
```

---

### Step 4: Jalankan Frontend

```bash
cd ~/sister-replicate

# Jalankan frontend (bind ke semua IP agar akses dari luar)
pm2 start "npm run dev -- --host 0.0.0.0" --name "frontend"

# Cek semua service
pm2 status
```

---

### Step 5: Buka Firewall

```bash
# Buka ports yang diperlukan
ufw allow 22       # SSH
ufw allow 3000     # Master
ufw allow 3001     # Slave 1 (Strong)
ufw allow 3002     # Slave 2 (Eventually)
ufw allow 3003     # Slave 3 (Weak)
ufw allow 5173     # Frontend
ufw enable
ufw status
```

---

### Step 6: Auto-Start on Reboot

```bash
pm2 save
pm2 startup
```

---

## ✅ Test Endpoints

Ganti `YOUR_VPS_IP` dengan IP publik VPS kamu:

```bash
# Test Master
curl http://YOUR_VPS_IP:3000/health

# Test Replica A
curl http://YOUR_VPS_IP:3001/health

# Test Replica B
curl http://YOUR_VPS_IP:3002/health

# Akses Frontend di browser
# http://YOUR_VPS_IP:5173
```

---

## 📋 PM2 Cheatsheet

```bash
pm2 status          # Lihat semua service
pm2 logs            # Lihat logs (realtime)
pm2 logs master     # Logs master saja
pm2 restart all     # Restart semua
pm2 stop all        # Stop semua
pm2 delete all      # Hapus semua
```

---

## 🔌 API Endpoints

| Service | Port | Endpoint | Konsistensi |
|---------|------|----------|-------------|
| Master | 3000 | `GET /api/master` | Strong |
| Master | 3000 | `POST /api/send` | Write |
| Replica A | 3001 | `GET /api/slave` | Eventually (~500ms) |
| Replica B | 3002 | `GET /api/slave-delayed` | Weak (~2s) |

---

## 💾 Database (SQLite)

Setiap node memiliki database SQLite sendiri:

```
backend/data/
├── master.db       # Database Master
├── slave-3001.db   # Database Replica A
└── slave-3002.db   # Database Replica B
```

**Schema:**
```sql
CREATE TABLE messages (
   id TEXT PRIMARY KEY,
   content TEXT NOT NULL,
   author TEXT NOT NULL,
   timestamp TEXT NOT NULL,
   date TEXT NOT NULL,
   created_at INTEGER
);
```

---

## ⚙️ Update Frontend Config (Opsional)

Jika ingin akses dari laptop, edit `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  MASTER: {
    BASE_URL: 'http://YOUR_VPS_IP:3000',
    MESSAGES_ENDPOINT: 'http://YOUR_VPS_IP:3000/api/master',
    SEND_ENDPOINT: 'http://YOUR_VPS_IP:3000/api/send',
  },
  EVENTUALLY: {
    MESSAGES_ENDPOINT: 'http://YOUR_VPS_IP:3001/api/slave',
  },
  WEAK: {
    MESSAGES_ENDPOINT: 'http://YOUR_VPS_IP:3002/api/slave-delayed',
  },
};
```

---

## 📱 Demo Flow

1. **Open 3 browser tabs** side by side:
   - Tab 1: `/strong` (green)
   - Tab 2: `/eventually` (orange)
   - Tab 3: `/weak` (red)

2. **Send a message** from `/master`

3. **Click Refresh** on each tab to observe:
   - `/strong` shows message immediately
   - `/eventually` shows after ~500ms
   - `/weak` shows after ~2000ms

---

## 📁 Project Structure

```
src/
├── config/
│   └── api.ts          # API endpoints
├── types/
│   └── message.ts      # TypeScript types
├── components/
│   ├── Navbar.tsx      # Navigation
│   ├── MessageForm.tsx # Send messages
│   ├── MessageList.tsx # Display list
│   ├── MessageCard.tsx # Single message
│   ├── NodeBadge.tsx   # Connection indicator
│   └── RefreshButton.tsx
├── pages/
│   ├── MasterPage.tsx  # /master - Send form
│   ├── StrongPage.tsx  # /strong - Green theme
│   ├── EventuallyPage.tsx  # /eventually - Orange
│   └── WeakPage.tsx    # /weak - Red theme
├── App.tsx
├── main.tsx
└── index.css
```

---

## 🔧 Tech Stack

- **Frontend:** React 19 + Vite + TypeScript
- **Styling:** Tailwind CSS (CDN)
- **HTTP:** Axios
- **Routing:** React Router v7

---

## 📝 Expected Backend API Response

```json
// GET /api/master or /api/slave
[
  {
    "id": "uuid",
    "content": "Why ferdian is the goat?",
    "author": "alpaca man",
    "timestamp": "19:26 WIB",
    "date": "30 November 2025"
  }
]

// POST /api/send
{
  "content": "Message text",
  "author": "anonymous",
  "timestamp": "19:26 WIB",
  "date": "30 November 2025"
}
```
