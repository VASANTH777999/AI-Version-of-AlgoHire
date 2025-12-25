FIRST MAKE SURE YOU DOWNLOAD THE DATASET AND STORE IN THE PROJECT FOLDER - https://drive.google.com/drive/folders/1whNo2Uey61dmLz9-aDlXVwLifyDKyqWe?usp=sharing


# ALgoHire Video Platform

A full-stack video processing platform with AI assistant, built with React, TypeScript, Express, PostgreSQL, Redis, and Groq AI.

## 🚀 Quick Start

**One-command startup:**
```bash
python Algohire.py
```

The script auto-detects Docker and starts all services automatically.

## ✨ Features

### 🎥 Video Processing
- Single video upload with quality variants
- Batch upload (multiple files/folders)
- Dataset browser with search
- Real-time processing status
- Download processed videos

### 🤖 AI Assistant
- **Powered by Groq AI** (Llama 3.3 70B model)
- Async job processing with BullMQ
- Real-time status updates (2-second polling)
- Conversation history persistence
- Beautiful glassmorphic UI

### 🌍 3D Globe Background
- Animated rotating world map
- Three.js powered
- Smooth performance

## 🏗️ Architecture

### Backend (TypeScript)
- **Express.js** - Web framework
- **BullMQ** - Job queue for async AI processing
- **Redis** - Queue storage
- **PostgreSQL** - Data persistence
- **Drizzle ORM** - Type-safe database queries
- **Groq SDK** - AI integration

### Frontend (React)
- **React 18** - UI framework
- **TanStack Query** - Data fetching & polling
- **Three.js** - 3D graphics
- **Vite** - Build tool

### Infrastructure
- **Docker Compose** - Multi-service orchestration
- **PostgreSQL 15** - Database
- **Redis 7** - Cache & queue
- **nginx** - Production frontend server

## 📋 Prerequisites

### Option 1: Docker (Recommended)
- Docker Desktop installed and running
- Docker Compose

### Option 2: Development Mode
- Node.js 18+
- PostgreSQL 15 (running on port 5432)
- Redis 7 (running on port 6379)
- Python 3.x

## 🎯 Installation

1. **Clone the repository**
   ```bash
   cd ALgoHire
   ```

2. **Configure environment**
   
   Edit `server/.env`:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   DATABASE_URL=postgresql://algohire:algohire123@localhost:5432/algohire_ai
   REDIS_URL=redis://localhost:6379
   PORT=4000
   ```

3. **Run the application**
   ```bash
   python Algohire.py
   ```

## 🐳 Docker Mode

**Start with Docker:**
```bash
python Algohire.py --docker
```

**What it does:**
- Builds TypeScript backend
- Builds React frontend
- Starts PostgreSQL database
- Starts Redis cache
- Runs database migrations
- Starts all services

**Access:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

## 💻 Development Mode

**Start in dev mode:**
```bash
python Algohire.py --dev
```

**Requirements:**
- PostgreSQL running on port 5432
- Redis running on port 6379

**Quick setup (Windows):**
```bash
# Using Docker for databases
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=algohire123 -e POSTGRES_USER=algohire -e POSTGRES_DB=algohire_ai postgres:15-alpine
docker run -d -p 6379:6379 redis:7-alpine
```

## 📁 Project Structure

```
ALgoHire/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Globe.jsx          # 3D globe background
│   │   │   └── AIAssistant.tsx    # AI chat interface
│   │   ├── pages/         # Page components
│   │   ├── styles.css     # Main styles
│   │   └── main.jsx       # Entry point
│   ├── Dockerfile         # Frontend Docker config
│   └── package.json
│
├── server/                # TypeScript backend
│   ├── src/
│   │   ├── config/       # Configuration
│   │   │   ├── redis.ts         # Redis client
│   │   │   └── queue.ts         # BullMQ setup
│   │   ├── db/           # Database
│   │   │   ├── schema.ts        # Drizzle schema
│   │   │   ├── migrate.ts       # Migration runner
│   │   │   └── migrations/      # SQL migrations
│   │   ├── services/     # Business logic
│   │   │   ├── ai.service.ts    # Groq AI integration
│   │   │   └── chat.service.ts  # Chat operations
│   │   ├── workers/      # Background jobs
│   │   │   └── ai.worker.ts     # AI job processor
│   │   ├── routes/       # API routes
│   │   │   └── chat.routes.ts
│   │   └── index.ts      # Server entry
│   ├── Dockerfile        # Backend Docker config
│   ├── tsconfig.json     # TypeScript config
│   └── package.json
│
├── docker-compose.yml    # Multi-service orchestration
├── Algohire.py          # One-command launcher
└── README.md
```

## 🔌 API Endpoints

### Chat API

**Ask a question:**
```http
POST /api/chat/ask
Content-Type: application/json

{
  "question": "How do I upload a video?",
  "userId": "default"
}

Response: {
  "messageId": "uuid",
  "status": "pending",
  "question": "..."
}
```

**Get message status:**
```http
GET /api/chat/status/:messageId

Response: {
  "id": "uuid",
  "question": "...",
  "answer": "...",
  "status": "completed|pending|processing|failed",
  "createdAt": "...",
  "updatedAt": "..."
}
```

**Get conversation history:**
```http
GET /api/chat/history?userId=default&limit=50

Response: {
  "messages": [...]
}
```

## 🎨 AI Assistant Usage

1. **Open the application** at http://localhost:5173
2. **Click the robot button** (bottom-right corner)
3. **Ask any question:**
   - "What is this platform about?"
   - "How do I upload videos?"
   - "What formats are supported?"
4. **Watch real-time updates:**
   - "Queued..." (pending)
   - "AI is thinking..." (processing)
   - Answer appears (completed)

## 🗄️ Database Schema

### Conversations Table
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id),
  question TEXT NOT NULL,
  answer TEXT,
  status ENUM('pending', 'processing', 'completed', 'failed'),
  error TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔧 Configuration

### Environment Variables

**Server (.env):**
```env
GROQ_API_KEY=your_api_key
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://host:6379
PORT=4000
NODE_ENV=development
```

### Docker Compose Services

- **postgres**: PostgreSQL 15-alpine
- **redis**: Redis 7-alpine
- **backend**: Node.js 18-alpine with TypeScript
- **frontend**: nginx-alpine serving React build

## 📊 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React | 18.3 |
| Frontend | TanStack Query | 5.17 |
| Frontend | Three.js | 0.160 |
| Frontend | Vite | 5.4 |
| Backend | TypeScript | 5.3 |
| Backend | Express | 4.19 |
| Backend | BullMQ | 5.1 |
| Backend | Drizzle ORM | 0.29 |
| Backend | Groq SDK | 0.3 |
| Database | PostgreSQL | 15 |
| Cache | Redis | 7 |
| Container | Docker Compose | - |

## 🚦 Troubleshooting

### Docker build fails
```bash
# Clean and rebuild
docker-compose down -v
python Algohire.py --docker
```

### Database connection errors
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# View logs
docker logs algohire-postgres
```

### Redis connection errors
```bash
# Check Redis is running
docker ps | grep redis

# View logs
docker logs algohire-redis
```

### AI Assistant not responding
1. Check Groq API key in `server/.env`
2. View backend logs: `docker logs algohire-backend`
3. Check database tables exist: `docker exec -it algohire-postgres psql -U algohire -d algohire_ai -c "\dt"`

## 📝 Development

### Run tests
```bash
cd server
npm test
```

### Build TypeScript
```bash
cd server
npm run build
```

### Database migrations
```bash
cd server
npm run db:generate  # Generate migration
npm run db:push      # Push to database
```

## 🎯 Features in Detail

### Async AI Processing
- Questions queued in BullMQ
- Background worker processes jobs
- Real-time status updates via polling
- Conversation history for context

### Video Processing
- Multiple quality profiles (480p, 720p, 1080p)
- Format variants (MP4/H.264, WebM/VP9)
- Batch processing support
- Progress tracking

### 3D Globe
- WebGL-powered animation
- Wireframe world map
- Smooth rotation
- Performance optimized

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 🙏 Acknowledgments

- **Groq AI** for the Llama 3.3 70B model
- **Three.js** for 3D graphics
- **BullMQ** for job processing
- **Drizzle ORM** for type-safe database queries

---

**Built with ❤️ using TypeScript, React, and Groq AI**

