# TourVoyage - Turizm Bronlash Tizimi

To'liq full-stack turizm agentligi bron qilish tizimi. Node.js + Express + MySQL backend zamonaviy frontend bilan.

## 🚀 Xususiyatlar

- **Foydalanuvchilar uchun:**
  - Ro'yxatdan o'tish va tizimga kirish
  - Tur paketlarini ko'rish
  - Onlayn bron qilish
  - Shaxsiy kabinet
  - Profil boshqaruvi

- **Admin uchun:**
  - Xavfsiz admin panel
  - Foydalanuvchilar boshqaruvi
  - Tur paketlarini boshqarish (qo'shish, tahrirlash, o'chirish)
  - Bronlarni boshqarish (tasdiqlash, bekor qilish)
  - Statistika va hisobotlar

## 🛠 Texnologiyalar

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **cors** - Cross-origin resource sharing
- **helmet** - Security headers
- **morgan** - HTTP request logger

### Frontend
- **HTML5, CSS3, JavaScript (ES6+)**
- **Bootstrap 5** - UI framework
- **Font Awesome** - Icons
- **Vanilla JavaScript** - No additional frameworks

## 📋 Talablar

- Node.js 16+ 
- MySQL 8.0+
- NPM yoki Yarn

## 🚀 O'rnatish

### 1. Repositoryni klonlash
```bash
git clone <repository-url>
cd tour-voyage-main
```

### 2. Backend sozlash

```bash
# server papkasiga o'tish
cd server

# Paketlarni o'rnatish
npm install

# Atrof-muhit sozlash
cp .env.example .env
```

### 3. Database sozlash

1. MySQL serverni ishga tushiring
2. `.env` faylida database ma'lumotlarini sozlang:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=tourvoyage
```

3. Databaseni ishga tushiring:
```bash
# Database yaratish va test ma'lumotlarni qo'shish
npm run init-db
```

Yoki qo'lda:
```bash
mysql -u root -p < server/database.sql
```

### 4. Serverni ishga tushirish

```bash
# Development rejim
npm run dev

# Production rejim
npm start
```

Server `http://localhost:3000` da ishga tushadi.

### 5. Frontendni ochish

`index.html` faylini brauzerda oching yoki:
```bash
# Agar sizda live server bo'lsa
npx live-server
```

## 🔐 Test Foydalanuvchilar

### Admin
- **Username:** `admin`
- **Password:** `123456`

### Oddiy foydalanuvchilar
- **Username:** `ali_karimov`
- **Password:** `123456`

- **Username:** `fotima_ahmedova` 
- **Password:** `123456`

- **Username:** `jahongir_usmanov`
- **Password:** `123456`

## 📡 API Endpointlar

### Auth
- `POST /api/auth/login` - Tizimga kirish
- `POST /api/auth/register` - Ro'yxatdan o'tish
- `GET /api/auth/me` - Joriy foydalanuvchi ma'lumotlari

### Tours (Umumiy)
- `GET /api/tours` - Barcha turlar
- `GET /api/tours/:id` - Tur ma'lumotlari

### Tours (Admin)
- `POST /api/tours` - Yangi tur qo'shish
- `PUT /api/tours/:id` - Tahrirlash
- `DELETE /api/tours/:id` - O'chirish

### Bookings
- `GET /api/bookings` - Bronlar (Admin: barchasi, User: o'zining bronlari)
- `POST /api/bookings` - Yangi bron qilish
- `PUT /api/bookings/:id/status` - Bron holatini o'zgartirish (Admin)
- `DELETE /api/bookings/:id` - Bronni o'chirish

### Users (Admin)
- `GET /api/users` - Barcha foydalanuvchilar
- `GET /api/users/stats` - Foydalanuvchilar statistikasi
- `PUT /api/users/:id` - Foydalanuvchini tahrirlash
- `DELETE /api/users/:id` - Foydalanuvchini o'chirish

## 🗄️ Database Tuzilishi

### users
- `id` (INT, PK, AUTO_INCREMENT)
- `name` (VARCHAR)
- `phone` (VARCHAR)
- `username` (VARCHAR, UNIQUE)
- `password` (hashed)
- `role` (ENUM: 'user', 'admin')
- `created_at`

### tours
- `id` (INT, PK, AUTO_INCREMENT)
- `title` (VARCHAR)
- `description` (TEXT)
- `price` (DECIMAL)
- `available_slots` (INT)
- `created_at`

### bookings
- `id` (INT, PK, AUTO_INCREMENT)
- `user_id` (FK -> users)
- `tour_id` (FK -> tours)
- `booking_date` (DATE)
- `status` (ENUM: 'pending', 'confirmed', 'cancelled')
- `created_at`

## 🔒 Xavfsizlik

- JWT tokenlar orqali autentifikatsiya
- Parollar bcrypt bilan hash qilinadi
- Role-based access control (RBAC)
- CORS sozlash
- Helmet security headers
- Input validation

## 📁 Proyekt tuzilishi

```
tour-voyage-main/
├── server/                 # Backend kod
│   ├── config/            # Database konfiguratsiyasi
│   ├── controllers/       # Controllerlar
│   ├── middleware/        # Middlewarelar
│   ├── models/           # Modellar (agar kerak bo'lsa)
│   ├── routes/           # API marshrutlar
│   ├── scripts/          # Skriptlar
│   ├── index.js          # Asosiy server fayli
│   ├── package.json      # Paketlar
│   └── .env              # Atrof-muhit o'zgaruvchilari
├── js/                   # Frontend JavaScript
│   ├── api.js           # API service
│   ├── main.js          # Asosiy frontend logika
│   └── admin-dashboard.js # Admin panel logikasi
├── css/                  # CSS fayllar
├── index.html           # Asosiy sahifa
├── admin-login.html     # Admin login sahifasi
├── admin-dashboard.html # Admin panel
└── README.md            # Hujjatlar
```

## 🐞 Debugging

### Umumiy muammolar

1. **Database ulanish xatosi:**
   - MySQL server ishlayotganligini tekshiring
   - `.env` fayldagi ma'lumotlarni tekshiring
   - Database yaratilganligini tekshiring

2. **Port band xatosi:**
   - 3000-port band bo'lsa, boshqa port ishlating:
   ```bash
   PORT=3001 npm start
   ```

3. **CORS xatosi:**
   - Frontend va backend bir xil domailda ishlashi kerak
   - Yoki backendda CORS to'g'ri sozlangan

### Loglar

Backend loglarini ko'rish uchun:
```bash
npm run dev
```

Browser konsolida frontend xatoliklarini tekshiring.

## 🤝 Hamkorlik

1. Proyektni forking qiling
2. O'z branch'ingizni yarating (`git checkout -b feature/amazing-feature`)
3. O'zgarishlarni qo'shing (`git commit -m 'Add some amazing feature'`)
4. Branch'ga push qiling (`git push origin feature/amazing-feature`)
5. Pull Request yarating

## 📄 Litsenziya

Bu proyekt MIT litsenziyasi ostida tarqatiladi.

## 📞 Aloqa

Savollaringiz bo'lsa, iltimos, muallif bilan bog'laning:
- Email: qudratovkomron2004@gmail.com
- Phone: +998 50 503 57 04

---

**TourVoyage** - Sayohatingiz boshlanishi! 🌍✈️
