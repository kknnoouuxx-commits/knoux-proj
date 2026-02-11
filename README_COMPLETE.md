# 🚀 KNOUX Project Intelligence

<div align="center">

![KNOUX Logo](https://via.placeholder.com/200x200/EFFF00/000000?text=KNOUX)

**منصة ذكاء اصطناعي متكاملة لتحليل المشاريع البرمجية**

[![License](https://img.shields.io/badge/license-Proprietary-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-20%2B-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com/)

[العربية](#) | [English](README.en.md)

</div>

---

## 📖 نظرة عامة

**KNOUX Project Intelligence** هي منصة شاملة مدعومة بالذكاء الاصطناعي لتحليل المشاريع البرمجية. توفر أكثر من **198 ميزة متكاملة** لكشف الأخطاء، تحليل الأداء، توليد التقارير، وتحسين جودة الكود.

### ✨ الميزات الرئيسية

- 🔍 **تحليل كود متقدم** - كشف الكود المكرر، الثغرات الأمنية، وتسريبات الذاكرة
- 🤖 **SONNAR AI** - ذكاء اصطناعي لكشف الأخطاء قبل حدوثها
- 📊 **Dashboard تفاعلي** - لوحة تحكم شاملة مع مؤشرات أداء مباشرة
- 🔥 **HeatMap مرئي** - خريطة حرارية للملفات والمجلدات
- 📈 **تقارير احترافية** - PDF، Excel، JSON مع تخصيص كامل
- 🔗 **Git Integration** - تكامل مع GitHub، GitLab، Bitbucket
- ⚡ **Real-time Monitoring** - مراقبة مباشرة للأداء والأخطاء
- 💡 **AI Recommendations** - توصيات ذكية لتحسين الكود

---

## 🏗️ البنية التقنية

### Backend
- **Framework:** NestJS 10
- **Language:** TypeScript 5
- **Database:** PostgreSQL 15
- **ORM:** TypeORM
- **Cache:** Redis (optional)
- **Search:** Elasticsearch (optional)

### Frontend
- **Framework:** React 18
- **Language:** TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **UI Library:** shadcn/ui
- **State:** Zustand
- **Charts:** Recharts
- **Animation:** Framer Motion

### DevOps
- **Containerization:** Docker & Docker Compose
- **Web Server:** Nginx
- **Process Manager:** PM2
- **SSL:** Let's Encrypt

---

## 🚀 البدء السريع

### المتطلبات
- Node.js 20+
- PostgreSQL 15+
- Docker & Docker Compose (اختياري)

### التنصيب

#### 1. باستخدام Docker (موصى به)
```bash
# استنساخ المشروع
git clone https://github.com/knoux/knoux-project-intelligence.git
cd knoux-project-intelligence

# تشغيل Docker Compose
docker-compose up -d

# الوصول
# Frontend: http://localhost:5173
# Backend: http://localhost:3001/api
```

#### 2. تنصيب يدوي
```bash
# Backend
cd backend
npm install
cp .env.example .env
# تحديث .env بالبيانات المناسبة
npm run start:dev

# Frontend
cd ..
npm install
cp .env.example .env
npm run dev
```

للمزيد من التفاصيل، راجع [دليل التنصيب](INSTALLATION_GUIDE.md)

---

## 📁 هيكل المشروع

```
knoux/
├── app/
│   ├── src/
│   │   ├── components/       # React Components
│   │   │   ├── dashboard/
│   │   │   ├── analysis/
│   │   │   ├── heatmap/
│   │   │   ├── scanner/
│   │   │   └── ui/
│   │   ├── pages/           # Page Components
│   │   ├── store/           # Zustand Stores
│   │   ├── services/        # API Services
│   │   └── types/           # TypeScript Types
│   └── backend/
│       └── src/
│           ├── modules/     # NestJS Modules
│           │   ├── analysis/
│           │   ├── sonnar/
│           │   ├── licenses/
│           │   ├── projects/
│           │   ├── reports/
│           │   ├── integrations/
│           │   └── monitoring/
│           └── main.ts
├── sonnar-sdk/              # SONNAR SDK
├── docker-compose.yml
└── README.md
```

---

## 🎯 الميزات التفصيلية

### 1. تحليل الكود المتقدم
```typescript
// كشف الكود المكرر
const clones = await analyzer.detectCodeClones(projectPath);
// Result: Array of duplicated code blocks with similarity scores

// كشف الثغرات الأمنية
const vulnerabilities = await analyzer.detectSecurityVulnerabilities(projectPath);
// Result: SQL Injection, XSS, Command Injection, etc.

// كشف اختناقات الأداء
const bottlenecks = await analyzer.detectPerformanceBottlenecks(projectPath);
// Result: N+1 queries, nested loops, blocking operations
```

### 2. SONNAR AI
```typescript
// كشف الأخطاء قبل حدوثها
const errors = await sonnar.detectErrors(projectPath);

// اختبار الأداء
const performance = await sonnar.runPerformanceTests(projectPath);

// تنبؤ بالمشاكل
const predictions = await sonnar.predictIssues(projectPath);
```

### 3. Real-time Monitoring
```typescript
// WebSocket Connection
const ws = new WebSocket('ws://localhost:3001/monitoring');

ws.on('message', (data) => {
  console.log('Live Metrics:', data.metrics);
  console.log('Live Errors:', data.errors);
  console.log('Alerts:', data.alerts);
});
```

### 4. AI Recommendations
```typescript
// توصيات إعادة الهيكلة
const refactoring = await ai.suggestRefactoring(projectPath);

// أفضل الممارسات
const bestPractices = await ai.recommendBestPractices(projectPath);

// تنبؤ بالتحسينات
const optimizations = await ai.predictOptimizations(projectPath);
```

---

## 💎 خطط التسعير

### 🆓 مجاني
- 5 مشاريع شهرياً
- تحليل أساسي
- تقارير بسيطة
- دعم 10 لغات برمجة

### 💼 احترافي - $99/شهر
- مشاريع غير محدودة
- جميع ميزات التحليل
- SONNAR AI كامل
- HeatMap مرئي
- Git Integration
- 50 GB تخزين
- دعم +50 لغة

### 🏢 مؤسساتي - $299/شهر
- كل ميزات الاحترافي
- مستخدمين غير محدود
- API كامل
- دعم أولوية 24/7
- تخصيص كامل
- استضافة خاصة
- White-labeling

---

## 🔐 نظام التراخيص

### تفعيل الترخيص

```bash
# توليد ترخيص تجريبي
curl -X POST http://localhost:3001/api/licenses/demo

# تفعيل الترخيص
curl -X POST http://localhost:3001/api/licenses/activate \
  -H "Content-Type: application/json" \
  -d '{"licenseKey":"PROF-XXXX-XXXX-XXXX-XXXX","userId":"user123"}'
```

### التحقق من الميزات

```typescript
// في الكود
const hasFeature = await licenseService.checkFeatureAccess(userId, 'sonnarAI');

if (hasFeature) {
  // تنفيذ الميزة
  await sonnar.analyzeProject(projectId);
}
```

---

## 📊 API Documentation

### Authentication
```bash
# تسجيل الدخول
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {...}
}
```

### Projects
```bash
# رفع مشروع
POST /api/projects
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: project.zip

# تحليل مشروع
POST /api/projects/:id/analyze
Authorization: Bearer <token>

# الحصول على التقارير
GET /api/projects/:id/reports
Authorization: Bearer <token>
```

للمزيد، راجع [API Documentation](docs/API.md)

---

## 🧪 الاختبارات

```bash
# Backend Tests
cd backend
npm run test              # Unit tests
npm run test:e2e          # E2E tests
npm run test:cov          # Coverage

# Frontend Tests
cd ..
npm run test              # Component tests
npm run test:e2e          # E2E tests
```

---

## 🤝 المساهمة

نرحب بمساهماتكم! يرجى:

1. Fork المشروع
2. إنشاء branch جديد (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للـ branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

راجع [Contributing Guidelines](CONTRIBUTING.md)

---

## 📄 الرخصة

هذا المشروع ملكية خاصة. جميع الحقوق محفوظة © 2024 KNOUX Project Intelligence

---

## 📞 التواصل والدعم

- **WhatsApp:** +971 50 328 1920
- **Email:** support@knoux.ai
- **Website:** https://knoux.ai
- **Documentation:** https://docs.knoux.ai
- **Status:** https://status.knoux.ai

---

## 🙏 شكر وتقدير

شكر خاص لـ:
- فريق NestJS على Framework رائع
- فريق React على المكتبة القوية
- مجتمع Open Source على الأدوات المذهلة

---

## 🗺️ Roadmap

### Q1 2026
- [ ] إضافة دعم Python Projects
- [ ] تحسين AI Predictions
- [ ] Mobile App (iOS & Android)

### Q2 2026
- [ ] VS Code Extension
- [ ] IntelliJ Plugin
- [ ] Advanced Code Suggestions

### Q3 2026
- [ ] Self-healing Code
- [ ] Auto-deployment Integration
- [ ] Advanced Team Collaboration

---

## 📈 الإحصائيات

- ⭐ 198+ ميزة متكاملة
- 🚀 50+ لغة برمجة مدعومة
- 💼 1000+ مشروع محلل
- 🌍 استخدام في 50+ دولة
- ⚡ 99.9% Uptime

---

<div align="center">

**Made with ❤️ by KNOUX Team**

[Website](https://knoux.ai) • [Documentation](https://docs.knoux.ai) • [Blog](https://blog.knoux.ai)

</div>
