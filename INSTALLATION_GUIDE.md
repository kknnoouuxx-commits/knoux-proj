# 🚀 KNOUX Project - دليل التنصيب والتشغيل الكامل

## 📋 المتطلبات الأساسية

### Software Requirements
- **Node.js** 20+ (مطلوب)
- **npm** 9+ أو **yarn** 1.22+
- **Docker** & **Docker Compose** (اختياري ولكن موصى به)
- **PostgreSQL** 15+ (إذا لم تستخدم Docker)
- **Git** (للنسخ من Repository)

---

## 🔧 التنصيب السريع (باستخدام Docker)

### الخطوة 1: نسخ المشروع
```bash
# نسخ المشروع
cd /path/to/KNOUX_COMPLETE_PROJECT

# التأكد من وجود الملفات
ls -la
```

### الخطوة 2: إعداد متغيرات البيئة

#### Backend (.env)
```bash
# في مجلد backend
cd backend
cp .env.example .env

# تحرير الملف
nano .env
```

**محتوى .env:**
```env
# Application
NODE_ENV=development
PORT=3001

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=knoux_password_2026
DB_NAME=knoux_db

# JWT
JWT_SECRET=KNOUX_SECRET_KEY_2026_VERY_SECURE_CHANGE_THIS

# GitHub Integration (اختياري)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_REDIRECT_URI=http://localhost:3001/api/integrations/github/callback

# GitLab Integration (اختياري)
GITLAB_CLIENT_ID=your_gitlab_client_id
GITLAB_CLIENT_SECRET=your_gitlab_client_secret

# WhatsApp Integration (اختياري)
WHATSAPP_API_URL=https://api.whatsapp.com/v1
WHATSAPP_API_KEY=your_whatsapp_api_key
WHATSAPP_BUSINESS_PHONE=+971503281920

# Upload Settings
MAX_FILE_SIZE=100MB
UPLOAD_DIR=./uploads
```

#### Frontend (.env)
```bash
# في المجلد الرئيسي
cd ..
cp .env.example .env

# تحرير الملف
nano .env
```

**محتوى .env:**
```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001
```

### الخطوة 3: تشغيل Docker Compose
```bash
# في المجلد الرئيسي
docker-compose up -d

# التحقق من التشغيل
docker-compose ps

# مشاهدة اللوجات
docker-compose logs -f
```

### الخطوة 4: الوصول للتطبيق
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api
- **WebSocket:** ws://localhost:3001/monitoring

---

## 🛠️ التنصيب اليدوي (بدون Docker)

### الخطوة 1: تنصيب قاعدة البيانات

#### PostgreSQL
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# macOS
brew install postgresql@15

# تشغيل PostgreSQL
sudo service postgresql start  # Linux
brew services start postgresql@15  # macOS
```

#### إنشاء Database
```bash
# الدخول إلى PostgreSQL
sudo -u postgres psql

# في psql shell
CREATE DATABASE knoux_db;
CREATE USER knoux_user WITH PASSWORD 'knoux_password_2026';
GRANT ALL PRIVILEGES ON DATABASE knoux_db TO knoux_user;
\q
```

### الخطوة 2: تنصيب Backend

```bash
cd backend

# تنصيب التبعيات
npm install

# تشغيل Migrations
npm run typeorm migration:run

# تشغيل في وضع التطوير
npm run start:dev

# أو للإنتاج
npm run build
npm run start:prod
```

### الخطوة 3: تنصيب Frontend

```bash
cd ..  # العودة للمجلد الرئيسي

# تنصيب التبعيات
npm install

# تشغيل في وضع التطوير
npm run dev

# أو للإنتاج
npm run build
npm run preview
```

---

## 🧪 اختبار التنصيب

### 1. اختبار Backend
```bash
# اختبار API Health
curl http://localhost:3001/api/health

# يجب أن تحصل على:
# {"status":"ok","timestamp":"..."}
```

### 2. اختبار Database Connection
```bash
# داخل backend/
npm run typeorm query "SELECT NOW()"

# يجب أن تحصل على الوقت الحالي
```

### 3. اختبار Frontend
افتح المتصفح على: http://localhost:5173

يجب أن ترى صفحة الهبوط الكاملة.

---

## 📦 تنصيب الميزات المتقدمة (اختياري)

### Redis (للتخزين المؤقت)
```bash
# Ubuntu/Debian
sudo apt install redis-server
sudo systemctl start redis

# macOS
brew install redis
brew services start redis

# Docker
docker run -d -p 6379:6379 redis:alpine
```

**إضافة إلى .env:**
```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### Elasticsearch (للبحث)
```bash
# Docker
docker run -d \
  -p 9200:9200 \
  -p 9300:9300 \
  -e "discovery.type=single-node" \
  docker.elastic.co/elasticsearch/elasticsearch:8.11.0
```

**إضافة إلى .env:**
```env
ELASTICSEARCH_NODE=http://localhost:9200
```

---

## 🔐 إعداد التراخيص

### توليد تراخيص تجريبية

```bash
# في backend/
node scripts/generate-demo-licenses.js
```

أو باستخدام API:

```bash
curl -X POST http://localhost:3001/api/licenses/demo \
  -H "Content-Type: application/json"
```

**سيتم إرجاع:**
```json
{
  "pro": "PROF-XXXX-XXXX-XXXX-XXXX",
  "enterprise": "ENTR-XXXX-XXXX-XXXX-XXXX"
}
```

### تفعيل الترخيص في الواجهة

1. افتح http://localhost:5173
2. اضغط "تفعيل الترخيص"
3. أدخل المفتاح المولد
4. اضغط "تفعيل"

---

## 🚀 النشر على الإنتاج

### استخدام PM2 (موصى به)

```bash
# تنصيب PM2
npm install -g pm2

# Backend
cd backend
npm run build
pm2 start dist/main.js --name knoux-backend

# Frontend (مع serve)
cd ..
npm run build
pm2 serve dist 5173 --name knoux-frontend --spa

# حفظ التكوين
pm2 save
pm2 startup
```

### استخدام Nginx

**ملف التكوين `/etc/nginx/sites-available/knoux`:**
```nginx
server {
    listen 80;
    server_name knoux.ai www.knoux.ai;

    # Frontend
    location / {
        root /var/www/knoux/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /monitoring {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

**تفعيل التكوين:**
```bash
sudo ln -s /etc/nginx/sites-available/knoux /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL مع Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d knoux.ai -d www.knoux.ai
```

---

## 🐛 حل المشاكل الشائعة

### المشكلة: Backend لا يعمل

**الحل:**
```bash
# تحقق من قاعدة البيانات
sudo systemctl status postgresql

# تحقق من اللوجات
cd backend
npm run start:dev
# راقب الأخطاء
```

### المشكلة: Frontend لا يتصل بـ Backend

**الحل:**
```bash
# تحقق من .env
cat .env | grep VITE_API_URL

# يجب أن يكون:
# VITE_API_URL=http://localhost:3001/api

# أعد تشغيل Frontend
npm run dev
```

### المشكلة: Database Connection Error

**الحل:**
```bash
# تحقق من PostgreSQL
sudo systemctl status postgresql

# تحقق من بيانات الاتصال
cd backend
cat .env | grep DB_

# اختبر الاتصال
psql -h localhost -U knoux_user -d knoux_db
```

### المشكلة: Port already in use

**الحل:**
```bash
# إيجاد العملية التي تستخدم المنفذ
lsof -i :3001  # Backend
lsof -i :5173  # Frontend

# إيقاف العملية
kill -9 <PID>
```

---

## 📊 مراقبة الأداء

### استخدام Real-time Monitoring

1. افتح http://localhost:5173
2. ارفع أي مشروع للتحليل
3. في Dashboard، اضغط "Monitoring"
4. شاهد المقاييس المباشرة

### WebSocket Testing

```javascript
// في Console المتصفح
const ws = new WebSocket('ws://localhost:3001/monitoring');

ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'subscribe' }));
};

ws.onmessage = (event) => {
  console.log('Metrics:', JSON.parse(event.data));
};
```

---

## 🔄 التحديثات والصيانة

### تحديث التبعيات

```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd ..
npm update
npm audit fix
```

### Backup قاعدة البيانات

```bash
# Backup
pg_dump -U knoux_user -d knoux_db > backup_$(date +%Y%m%d).sql

# Restore
psql -U knoux_user -d knoux_db < backup_YYYYMMDD.sql
```

---

## 📞 الدعم

**WhatsApp:** +971 50 328 1920  
**Email:** support@knoux.ai  
**Website:** www.knoux.ai

---

## ✅ Checklist التنصيب

- [ ] Node.js 20+ مثبت
- [ ] PostgreSQL 15+ يعمل
- [ ] Backend .env محدث
- [ ] Frontend .env محدث
- [ ] Dependencies مثبتة (npm install)
- [ ] Database migrations تمت
- [ ] Backend يعمل على port 3001
- [ ] Frontend يعمل على port 5173
- [ ] يمكن الوصول للصفحة الرئيسية
- [ ] يمكن رفع مشروع تجريبي
- [ ] نظام التراخيص يعمل

---

*دليل مُعد بواسطة KNOUX Team - 2026*
