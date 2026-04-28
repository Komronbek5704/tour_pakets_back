# Railway Deployment Guide - TourVoyage

Bu qo'llanmada TourVoyage turizm tizimini Railway platformasiga deploy qilish to'liq bayon etilgan.

## 🚀 Railwayga Deploy Qilish - Step-by-Step

### 1. Tayyorgarlik

#### 1.1. GitHub Repository
```bash
# Agar hali bo'lmasa, GitHub'ga push qiling
git add .
git commit -m "Ready for Railway deployment"
git push origin main
```

#### 1.2. Railway Account
- [Railway](https://railway.app) saytiga kiring
- GitHub account bilan ulaning
- Yangi project yarating

### 2. Backend Deployment (Railway)

#### 2.1. Yangi Service Yaratish
1. Railway dashboardda **"New Project"** → **"Deploy from GitHub repo"**
2. O'z repositoryingizni tanlang
3. **"Node"** template tanlang
4. Root directory: `server`
5. Start command: `npm start`

#### 2.2. MySQL Database Qo'shish
1. Project ichida **"+ New Service"** → **"MySQL"**
2. Database yaratilgandan so'ng, uning ma'lumotlarini oling:
   - **Database URL**
   - **User** (root)
   - **Password**
   - **Port** (3306)

#### 2.3. Environment Variables Sozlash
Backend service uchun environment variables qo'shing:

```bash
# Server Configuration
NODE_ENV=production
PORT=3000

# Database Configuration (Railway avtomatik qo'shadi)
# DB_HOST=railway-prod-xxxx.railway.app
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_NAME=railway
# DB_SSL=true

# JWT Configuration
JWT_SECRET=super_secret_jwt_key_for_tourvoyage_railway_deployment_make_it_long_and_secure
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=https://your-frontend-domain.vercel.app
```

#### 2.4. Build Settings
- **Node Version**: 18+
- **Install Command**: `npm install`
- **Start Command**: `npm start`

### 3. Frontend Deployment (Vercel/Netlify)

#### 3.1. Vercel Deployment
1. [Vercel](https://vercel.com) ga kiring
2. GitHub repository import qiling
3. Build settings:
   - **Framework Preset**: Other
   - **Build Command**: (bo'sh qoldiring)
   - **Output Directory**: `/`
   - **Install Command**: (bo'sh qoldiring)

#### 3.2. API URL Yangilash
Frontend fayllarida API URL ni yangilang:

**index.html** va **admin-login.html**:
```html
<meta name="api-url" content="https://your-railway-app.up.railway.app/api">
```

**js/api.js** faylida:
```javascript
const railwayURLs = [
    'https://your-railway-app.up.railway.app/api',
];
```

### 4. Test ma'lumotlari

Server birinchi marta ishga tushganda, avtomatik ravishda:
- Database jadvallari yaratiladi
- Test ma'lumotlar qo'shiladi:
  - Admin: `admin` / `123456`
  - 3 ta oddiy user
  - 8 ta tur paketi

### 5. CORS Sozlash

Railway backendda CORS sozlangan, ammo frontend domainingizni qo'shing:

```javascript
// server/index.js da
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:8000',
    'https://your-frontend-domain.vercel.app',
    'https://your-frontend-domain.netlify.app',
];
```

### 6. Health Check

API ishlashini tekshirish:
```bash
curl https://your-railway-app.up.railway.app/api/health
```

Javob:
```json
{
    "status": "OK",
    "message": "TourVoyage API is running",
    "environment": "production",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 123.456
}
```

## 🔧 Troubleshooting

### 1. Database Connection Error
**Xato:** `ECONNREFUSED`
**Yechim:**
- Railway MySQL service ishlayotganini tekshiring
- Environment variables to'g'ri ekanligini tekshiring
- SSL connection yoqilganligini tekshiring

### 2. CORS Error
**Xato:** `CORS policy violation`
**Yechim:**
- Frontend URL ni environment variables qo'shing
- Railway backend loglarida CORS xatolarini tekshiring

### 3. Build Error
**Xato:** `Module not found`
**Yechim:**
- `package.json` to'g'ri ekanligini tekshiring
- Node version mosligini tekshiring

### 4. API Not Working
**Xato:** `Failed to fetch`
**Yechim:**
- Railway service ishlayotganini tekshiring
- API URL to'g'ri ekanligini tekshiring
- Frontend meta taglarini yangilang

## 📋 Deployment Checklist

### Backend (Railway)
- [ ] GitHub repository tayyor
- [ ] Railway project yaratilgan
- [ ] Node service deploy qilingan
- [ ] MySQL database qo'shilgan
- [ ] Environment variables sozlangan
- [ ] Database connection ishlaydi
- [ ] API endpoints ishlaydi
- [ ] Health check ishlaydi

### Frontend (Vercel/Netlify)
- [ ] Repository import qilingan
- [ ] Build settings sozlangan
- [ ] API URL yangilangan
- [ ] CORS sozlangan
- [ ] Productionda ishlaydi

### Testing
- [ ] User registration/login ishlaydi
- [ ] Tour display ishlaydi
- [ ] Booking system ishlaydi
- [ ] Admin panel ishlaydi
- [ ] Mobile responsive ishlaydi

## 🌐 Production URLs

Backend deploy bo'lgandan so'ng:
- **API URL**: `https://your-app-name.up.railway.app`
- **Health Check**: `https://your-app-name.up.railway.app/api/health`
- **Frontend**: `https://your-frontend-domain.vercel.app`

## 🔒 Security Recommendations

1. **Environment Variables**:
   - Hech qachay .env faylini GitHub'ga push qilmang
   - Railway environment variables ishlating

2. **JWT Secret**:
   - Juda uzun va noyob secret ishlating
   - Production uchun alohida secret yarating

3. **Database**:
   - Railway avtomatik SSL qo'llaydi
   - Passwordlarni kuchli qiling

4. **CORS**:
   - Faqat o'z frontend domainingizga ruxsat bering
   - Development uchun localhost qo'shing

## 📊 Monitoring

Railway dashboardda:
- **Logs**: Real-time loglarni kuzating
- **Metrics**: Performance metrics
- **Build**: Build status
- **Environment**: Environment variables

## 🔄 CI/CD

Har bir push dan so'ng avtomatik deploy:
```yaml
# railway.toml (optional)
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm start"
restartPolicyType = "on_failure"
restartPolicyMaxRetries = 10
```

## 💡 Tips

1. **Local Testing**:
   ```bash
   # Localda test qilish uchun
   cd server
   npm install
   npm run dev
   ```

2. **Database Backup**:
   - Railway avtomatik backup qiladi
   - Manual export/import qilish mumkin

3. **Scaling**:
   - Railway avtomatik scaling qiladi
   - Traffic oshganda avtomatik resource qo'shiladi

---

## 🎉 Natija

Muvaffaqiyatli deploymentdan so'ng:
- ✅ Backend Railway'da ishlaydi
- ✅ MySQL Railway'ada ishlaydi  
- ✅ Frontend API bilan bog'langan
- ✅ To'liq ishlaydigan bron tizimi
- ✅ Admin panel ishlaydi
- ✅ Mobile responsive

Endi sizning TourVoyage tizimingiz productionda to'liq ishlaydi! 🚀

---

**Qo'shimcha savollar uchun:**
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs
- Support: qudratovkomron2004@gmail.com
