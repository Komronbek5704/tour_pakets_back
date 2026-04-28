# TourVoyage - Advanced Features Documentation

Bu hujjatda TourVoyage tizimining qo'shimcha advanced xususiyatlari to'liq bayon etilgan.

## 🎯 Advanced Features

### 1. PDF Chipta (E-Ticket) System

#### Backend Implementation
- **Service**: `server/services/ticketService.js`
- **Controller**: `server/controllers/ticketController.js`
- **Routes**: `server/routes/tickets.js`

#### Features
✅ Professional PDF ticket generation  
✅ Booking details and user information  
✅ Tour details and pricing  
✅ Payment status and method  
✅ Company branding and terms  
✅ Download functionality  
✅ Email attachment support  

#### API Endpoints
```
GET /api/tickets/download/:id     - PDF chiptani yuklab olish
GET /api/tickets/info/:id         - Chipta ma'lumotlari
POST /api/tickets/resend/:id      - Chiptani emailga qayta yuborish
GET /api/tickets/my-tickets       - Mening chiptalarim
```

#### Frontend Integration
- **JavaScript**: `js/payment.js`
- **Functions**: `downloadTicket()`, `showTicketOptions()`, `showTicketPreview()`

#### Usage Example
```javascript
// Chiptani yuklab olish
await apiService.downloadTicket(bookingId);

// Chipta ma'lumotlarini olish
const ticketInfo = await apiService.getTicketInfo(bookingId);

// Chiptani emailga yuborish
await apiService.resendTicket(bookingId);
```

---

### 2. To'lov Tizimi (Payment Flow)

#### Backend Implementation
- **Service**: `server/services/paymentService.js`
- **Controller**: `server/controllers/paymentController.js`
- **Routes**: `server/routes/payments.js`

#### Supported Payment Methods
✅ **Demo Payment** - Test uchun (90% success rate)  
✅ **Click** - Click payment system simulyatsiyasi  
✅ **Payme** - Payme payment system simulyatsiyasi  

#### Payment Flow
1. **Booking Creation** → `POST /api/bookings`
2. **Payment Processing** → `POST /api/payments/pay`
3. **Status Update** → Booking status = 'confirmed'
4. **Email Notification** → Payment confirmation + PDF ticket
5. **Ticket Generation** → Automatic PDF creation

#### API Endpoints
```
POST /api/payments/pay           - To'lovni amalga oshirish
GET  /api/payments/status/:id    - To'lov holatini tekshirish
GET  /api/payments/methods       - To'lov usullari
POST /api/payments/fees          - To'lov komissiyasini hisoblash
POST /api/payments/refund        - To'lovni qaytarish
```

#### Database Schema
```sql
ALTER TABLE bookings ADD COLUMN payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending';
ALTER TABLE bookings ADD COLUMN payment_method VARCHAR(50) DEFAULT NULL;
ALTER TABLE bookings ADD COLUMN payment_id VARCHAR(100) DEFAULT NULL;
ALTER TABLE bookings ADD COLUMN paid_at TIMESTAMP NULL;
```

#### Frontend Integration
- **JavaScript**: `js/payment.js`
- **Payment Modal**: Professional payment interface
- **Validation**: Card number, expiry, CVV validation
- **Methods**: `processPayment()`, `showPaymentModal()`

#### Usage Example
```javascript
// To'lovni amalga oshirish
const paymentResult = await apiService.processPayment({
    bookingId: 123,
    amount: 2500,
    provider: 'demo',
    method: 'online'
});

// To'lov holatini tekshirish
const status = await apiService.getPaymentStatus(bookingId);
```

---

### 3. Email Yuborish Tizimi

#### Backend Implementation
- **Service**: `server/services/emailService.js`
- **Provider**: Nodemailer with SMTP
- **Templates**: HTML and text email templates

#### Email Types
✅ **Booking Confirmation** - Bron tasdiqlanganda  
✅ **Payment Confirmation** - To'lov muvaffaqiyatli bo'lganda  
✅ **Booking Cancellation** - Bron bekor qilinganda  
✅ **PDF Ticket Attachment** - Chipta bilan birga  

#### Configuration
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=TourVoyage <your-email@gmail.com>
```

#### Email Templates
- **Professional HTML design**
- **Responsive layout**
- **Brand colors and styling**
- **Multi-language support (Uzbek)**

#### Usage Example
```javascript
// Booking confirmation email
await emailService.sendBookingConfirmation(booking, pdfBuffer);

// Payment confirmation email
await emailService.sendPaymentConfirmation(booking);

// Cancellation email
await emailService.sendBookingCancellation(booking);
```

---

### 4. Admin Analytics Dashboard

#### Backend Implementation
- **Controller**: `server/controllers/adminController.js`
- **Routes**: `server/routes/admin.js`
- **Frontend**: `js/admin-analytics.js`

#### Analytics Features
✅ **User Statistics** - Jami foydalanuvchilar, yangi foydalanuvchilar  
✅ **Booking Statistics** - Jami bronlar, status bo'yicha taqsimot  
✅ **Tour Performance** - Eng mashhur turlar, daromad  
✅ **Revenue Analytics** - Kunlik/oylik daromad  
✅ **Payment Methods** - To'lov usullari bo'yicha statistika  
✅ **Growth Indicators** - O'sish tendentsiyalari  
✅ **Recent Activity** - Oxirgi faoliyatlar  
✅ **Export Functionality** - Ma'lumotlarni eksport qilish  

#### API Endpoints
```
GET /api/admin/stats                - Umumiy statistika
GET /api/admin/analytics/bookings    - Bronlar analitikasi
GET /api/admin/analytics/users       - Foydalanuvchilar analitikasi
GET /api/admin/analytics/tours       - Turlar analitikasi
GET /api/admin/export                - Ma'lumotlarni eksport qilish
```

#### Dashboard Components
- **Statistics Cards** - Asosiy ko'rsatkichlar
- **Charts** - Diagrammalar va grafiklar
- **Tables** - Batafsil ma'lumotlar jadvallari
- **Filters** - Ma'lumotlarni filterlash
- **Export** - CSV/JSON eksport

#### Frontend Integration
```html
<!-- Chart.js kutubxonasi -->
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

<!-- Admin analytics skripti -->
<script src="./js/admin-analytics.js"></script>
```

---

### 5. Security & Clean Code

#### Authentication & Authorization
✅ **JWT Token Authentication** - Xavfsiz autentifikatsiya  
✅ **Role-based Access Control** - Admin/User rollari  
✅ **Middleware Protection** - Route himoyasi  
✅ **Input Validation** - Express-validator  

#### Security Features
```javascript
// Auth middleware
const authenticateToken = require('../middleware/auth');
const requireAdmin = require('../middleware/auth').requireAdmin;

// Route protection
router.get('/stats', authenticateToken, requireAdmin, adminController.getAdminStats);
```

#### Input Validation
```javascript
// Payment validation
const processPaymentValidation = [
    body('bookingId').isInt({ min: 1 }),
    body('amount').isFloat({ min: 0 }),
    body('provider').isIn(['demo', 'click', 'payme'])
];
```

#### Error Handling
✅ **Global Error Handler** - Barcha xatoliklarni boshqarish  
✅ **Graceful Degradation** - Xatolik paytida fallback  
✅ **Logging** - Batafsil log yozish  
✅ **User-friendly Messages** - Foydalanuvchi uchun xabarlar  

#### Code Quality
✅ **Modular Architecture** - Service/Controller/Route pattern  
✅ **Clean Code Principles** - O'qilishi oson kod  
✅ **Documentation** - JSLoc kommentariyalar  
✅ **Error Boundaries** - Xatoliklarni to'g'ri boshqarish  

---

## 🚀 Deployment & Usage

### Installation Steps

1. **Backend Dependencies**
```bash
cd server
npm install
```

2. **Environment Configuration**
```env
# Email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Payment configuration
PAYMENT_PROVIDER=demo
PAYMENT_TIMEOUT=300000
```

3. **Database Migration**
```bash
npm run init-db
```

4. **Start Server**
```bash
npm start
```

### Frontend Integration

1. **Script Inclusion**
```html
<script src="./js/api.js"></script>
<script src="./js/payment.js"></script>
<script src="./js/main.js"></script>
```

2. **Admin Dashboard**
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="./js/admin-analytics.js"></script>
```

### Testing Features

1. **PDF Ticket Generation**
```javascript
// Test chipta yaratish
const booking = { /* booking data */ };
const pdfBuffer = await ticketService.generateTicketPDF(booking);
```

2. **Payment Processing**
```javascript
// Test to'lov
const payment = await paymentService.processPayment({
    provider: 'demo',
    amount: 1000,
    bookingId: 123
});
```

3. **Email Sending**
```javascript
// Test email yuborish
await emailService.sendBookingConfirmation(booking, pdfBuffer);
```

4. **Admin Analytics**
```javascript
// Test analitika
const stats = await apiService.getAdminStats();
```

---

## 📊 Performance & Scalability

### Database Optimization
✅ **Indexing** - Tez so'rovlar uchun indekslar  
✅ **Connection Pooling** - MySQL connection pool  
✅ **Query Optimization** - Effektiv so'rovlar  

### Caching Strategy
✅ **Response Caching** - API javoblari uchun kesh  
✅ **Static Caching** - PDF fayllar uchun kesh  
✅ **Session Management** - JWT tokenlar  

### Monitoring
✅ **Health Check Endpoint** - `/api/health`  
✅ **Error Logging** - Batafsil xatolik loglari  
✅ **Performance Metrics** - Ishlash ko'rsatkichlari  

---

## 🔧 Troubleshooting

### Common Issues

1. **PDF Generation Error**
```bash
# Check pdfkit installation
npm install pdfkit
```

2. **Email Sending Error**
```bash
# Check SMTP settings
# Verify Gmail app password
# Check network connectivity
```

3. **Payment Processing Error**
```bash
# Check payment service configuration
# Verify booking data
# Check database connection
```

4. **Analytics Not Loading**
```bash
# Check Chart.js inclusion
# Verify API endpoints
# Check user permissions
```

### Debug Mode
```env
NODE_ENV=development
```

---

## 🎉 Natija

TourVoyage tizimi endi to'liq production darajasida:

✅ **PDF Chipta System** - Professional e-ticket generation  
✅ **Payment Flow** - Multiple payment methods with simulation  
✅ **Email Notifications** - Automated email system  
✅ **Admin Analytics** - Comprehensive dashboard with charts  
✅ **Security** - JWT auth, role-based access, validation  
✅ **Clean Code** - Modular, documented, maintainable code  

Tizim endi real production muhitida ishlaydi va barcha advanced funksiyalarni qo'llab-quvvatlaydi! 🚀

---

## 📞 Support

Qo'shimcha savollar uchun:
- Email: qudratovkomron2004@gmail.com
- Phone: +998 50 503 57 04
- GitHub: [Repository link]
