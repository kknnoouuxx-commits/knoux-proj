# 🚀 KNOUX Project Intelligence

**AI-Powered Project Analysis Platform**

KNOUX is a comprehensive Full Stack web application for analyzing software projects using advanced AI. It provides deep insights into code quality, detects errors, predicts bugs, and optimizes performance.

![KNOUX Logo](https://via.placeholder.com/200x200/EFFF00/000000?text=K)

## ✨ Features

### Core Analysis (50+ Services)
- 📊 **Project Upload & Processing** - ZIP upload, Git integration, Demo mode
- 🎯 **Demo Mode** - Try without uploading files
- 🔗 **Git Integration** - Connect with GitHub, GitLab, Bitbucket
- 📁 **File Processing Engine** - Intelligent file analysis

### Dashboard (25+ Features)
- 📈 **Project Summary** - Complete project overview
- 🧬 **Project DNA Detection** - Automatically detect project type
- 💯 **Project Score** - 0-100 scoring system
- 📊 **Progress Rings** - Visual metrics display

### Structure Analysis (30+ Features)
- 🌳 **Folder Tree View** - Interactive project structure
- 📊 **Language Detection** - Detect all used languages
- 🎯 **Entry Points Detection** - Find main files
- 🔥 **HeatMap** - Visual heat analysis

### Content Scanner (20+ Features)
- 🔍 **TODO/FIXME Detection** - Find pending tasks
- 🔗 **Broken Import Detection** - Find missing imports
- 📄 **Empty File Detection** - Find unused files
- 🐛 **Code Smells** - Detect anti-patterns

### SONNAR AI (40+ Features)
- 🤖 **Error Detection** - Runtime and logic error detection
- 📈 **Performance Testing** - Stress and load testing
- 🔮 **AI Predictions** - Predict potential issues
- 🧠 **Behavioral Analysis** - Usage pattern analysis

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Framer Motion** - Animations
- **Zustand** - State management
- **Recharts** - Charts

### Backend
- **NestJS** - Framework
- **TypeScript**
- **TypeORM** - ORM
- **PostgreSQL** - Database
- **Redis** - Cache
- **Elasticsearch** - Search

### SONNAR SDK
- **TypeScript**
- **WebSocket** - Real-time communication
- **Performance API** - Browser performance

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL (if not using Docker)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/knoux/knoux-project-intelligence.git
cd knoux-project-intelligence
```

2. **Start with Docker Compose**
```bash
docker-compose up -d
```

3. **Or start manually**

Frontend:
```bash
npm install
npm run dev
```

Backend:
```bash
cd backend
npm install
npm run start:dev
```

4. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api

## 📁 Project Structure

```
knoux/
├── src/                          # Frontend source
│   ├── components/               # React components
│   │   ├── dashboard/            # Dashboard components
│   │   ├── analysis/             # Analysis components
│   │   ├── heatmap/              # HeatMap components
│   │   ├── scanner/              # Content scanner
│   │   ├── activation/           # License activation
│   │   └── upload/               # Upload components
│   ├── pages/                    # Page components
│   ├── store/                    # Zustand stores
│   ├── services/                 # API services
│   ├── types/                    # TypeScript types
│   └── assets/                   # Static assets
├── backend/                      # Backend source
│   ├── src/
│   │   ├── modules/              # NestJS modules
│   │   │   ├── auth/             # Authentication
│   │   │   ├── projects/         # Projects
│   │   │   ├── analysis/         # Analysis engines
│   │   │   ├── sonnar/           # SONNAR AI
│   │   │   ├── licenses/         # License management
│   │   │   ├── integrations/     # GitHub, WhatsApp
│   │   │   └── reports/          # Report generation
│   │   └── main.ts               # Entry point
├── sonnar-sdk/                   # SONNAR SDK
│   └── src/
│       ├── agent.ts              # Main agent
│       ├── api.ts                # API client
│       ├── websocket.ts          # WebSocket client
│       └── types.ts              # SDK types
├── docker-compose.yml            # Docker Compose config
└── README.md                     # This file
```

## 🔧 Configuration

### Environment Variables

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:3001/api
```

**Backend (.env)**
```env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=knoux
JWT_SECRET=your-secret-key
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

## 📊 Features Detail

### Project DNA Types
- 🧪 **Prototype** - Early stage project
- 🚀 **MVP** - Minimum Viable Product
- ✅ **Production** - Production-ready
- 📦 **Legacy** - Old codebase
- 🔬 **Experimental** - Using cutting-edge tech

### Score Calculation
- Code Quality: 30%
- Structure & Organization: 20%
- Documentation: 15%
- Tests: 15%
- Security: 10%
- Performance: 10%

### Heat Levels
- 🔴 **80°+** Critical - Immediate review needed
- 🟠 **60-79°** Hot - Attention required
- 🟡 **40-59°** Warm - Normal
- 🟢 **20-39°** Cool - Good
- 🔵 **<20°** Cold - Excellent

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 📞 Contact

- **WhatsApp**: +971 50 328 1920
- **Phone**: +971 50 328 1920
- **Email**: support@knoux.ai
- **Website**: https://knoux.ai

---

<p align="center">
  Made with ❤️ by KNOUX Team
</p>
