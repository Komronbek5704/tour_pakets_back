// ==================== PAYMENT SYSTEM ====================

// Show payment modal
async function showPaymentModal(booking, tour) {
    return new Promise((resolve) => {
        // Modal HTML
        const modalHTML = `
            <div class="modal fade" id="paymentModal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="fas fa-credit-card me-2"></i>To'lov</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="booking-summary mb-4">
                                <h6 class="text-muted mb-3">Bron ma'lumotlari</h6>
                                <div class="row">
                                    <div class="col-6">
                                        <p class="mb-1"><strong>Tur:</strong></p>
                                        <p class="mb-1"><strong>Bron raqami:</strong></p>
                                        <p class="mb-1"><strong>Sana:</strong></p>
                                    </div>
                                    <div class="col-6 text-end">
                                        <p class="mb-1">${tour.title || tour.name}</p>
                                        <p class="mb-1">TV-${booking.id.toString().padStart(6, '0')}</p>
                                        <p class="mb-1">${new Date().toLocaleDateString('uz-UZ')}</p>
                                    </div>
                                </div>
                                <div class="border-top pt-2 mt-2">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <h5 class="mb-0">Jami summa:</h5>
                                        <h4 class="text-primary mb-0">$${tour.price}</h4>
                                    </div>
                                </div>
                            </div>

                            <div class="payment-methods mb-4">
                                <h6 class="text-muted mb-3">To'lov usulini tanlang</h6>
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="radio" name="paymentMethod" id="demoPayment" checked>
                                    <label class="form-check-label" for="demoPayment">
                                        <i class="fas fa-laptop-code me-2"></i>Test to'lov (Demo)
                                    </label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="radio" name="paymentMethod" id="clickPayment">
                                    <label class="form-check-label" for="clickPayment">
                                        <i class="fas fa-wallet me-2"></i>Click
                                    </label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input" type="radio" name="paymentMethod" id="paymePayment">
                                    <label class="form-check-label" for="paymePayment">
                                        <i class="fas fa-mobile-alt me-2"></i>Payme
                                    </label>
                                </div>
                            </div>

                            <div class="card-details" id="cardDetails" style="display: none;">
                                <h6 class="text-muted mb-3">Karta ma'lumotlari</h6>
                                <div class="mb-3">
                                    <label class="form-label">Karta raqami</label>
                                    <input type="text" class="form-control" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                                </div>
                                <div class="row">
                                    <div class="col-6 mb-3">
                                        <label class="form-label">Amal qilish muddati</label>
                                        <input type="text" class="form-control" id="expiryDate" placeholder="MM/YY" maxlength="5">
                                    </div>
                                    <div class="col-6 mb-3">
                                        <label class="form-label">CVV</label>
                                        <input type="text" class="form-control" id="cvv" placeholder="123" maxlength="3">
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Karta egasi</label>
                                    <input type="text" class="form-control" id="cardHolder" placeholder="John Doe">
                                </div>
                            </div>

                            <div class="alert alert-info">
                                <i class="fas fa-info-circle me-2"></i>
                                <strong>Eslatma:</strong> Test to'lov demo maqsadida ishlatiladi. Haqiqy to'lovlar uchun admin bilan bog'laning.
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Bekor qilish</button>
                            <button type="button" class="btn btn-primary" id="confirmPayment">
                                <i class="fas fa-lock me-2"></i>To'lash ($${tour.price})
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Modalni qo'shish
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHTML;
        document.body.appendChild(modalContainer);

        // Modalni ochish
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        paymentModal.show();

        // Formatlash funksiyalari
        const formatCardNumber = (e) => {
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            let matches = value.match(/\d{4,16}/g);
            let match = matches && matches[0] || '';
            let parts = [];
            
            for (let i = 0, len = match.length; i < len; i += 4) {
                parts.push(match.substring(i, i + 4));
            }
            
            if (parts.length) {
                e.target.value = parts.join(' ');
            } else {
                e.target.value = value;
            }
        };

        const formatExpiryDate = (e) => {
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        };

        const formatCVV = (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/gi, '');
        };

        // Event listenerlar
        document.getElementById('cardNumber').addEventListener('input', formatCardNumber);
        document.getElementById('expiryDate').addEventListener('input', formatExpiryDate);
        document.getElementById('cvv').addEventListener('input', formatCVV);

        // To'lov usullarini almashtirish
        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', function() {
                const cardDetails = document.getElementById('cardDetails');
                if (this.id === 'clickPayment' || this.id === 'paymePayment') {
                    cardDetails.style.display = 'block';
                } else {
                    cardDetails.style.display = 'none';
                }
            });
        });

        // To'lovni tasdiqlash
        document.getElementById('confirmPayment').addEventListener('click', async function() {
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').id.replace('Payment', '');
            
            // Validatsiya
            if (!validatePaymentForm(paymentMethod)) {
                return;
            }
            
            // To'lov jarayoni
            const btn = this;
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>To\'lov amalga oshirilmoqda...';
            
            try {
                // To'lovni amalga oshirish
                const paymentResult = await processPayment({
                    bookingId: booking.id,
                    amount: tour.price,
                    provider: paymentMethod,
                    method: 'online'
                });
                
                if (paymentResult.success) {
                    // To'lov muvaffaqiyatli
                    showToast('To\'lov muvaffaqiyatli amalga oshirildi!', 'success');
                    paymentModal.hide();
                    
                    // Chiptani yuklash imkoniyati
                    setTimeout(() => {
                        showTicketOptions(booking.id, tour.title || tour.name);
                    }, 500);
                    
                    resolve(true);
                } else {
                    // To'lov amalga oshirilmadi
                    showToast('To\'lov amalga oshirilmadi: ' + (paymentResult.error || 'Noma\'lum xatolik'), 'error');
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fas fa-lock me-2"></i>To\'lash ($' + tour.price + ')';
                }
            } catch (error) {
                console.error('Payment error:', error);
                showToast('Xatolik yuz berdi: ' + error.message, 'error');
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-lock me-2"></i>To\'lash ($' + tour.price + ')';
            }
        });
        
        // Modal yopilganda tozalash
        document.getElementById('paymentModal').addEventListener('hidden.bs.modal', function() {
            modalContainer.remove();
            resolve(false);
        });
    });
}

// Validatsiya funksiyasi
function validatePaymentForm(paymentMethod) {
    if (paymentMethod === 'click' || paymentMethod === 'payme') {
        const cardNumber = document.getElementById('cardNumber').value;
        const expiryDate = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;
        const cardHolder = document.getElementById('cardHolder').value;
        
        // Karta raqami validatsiya
        if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
            showToast('Iltimos, to\'g\'ri karta raqamini kiriting (16 ta raqam)', 'warning');
            return false;
        }
        
        // Amal qilish muddati validatsiya
        if (!expiryDate || !/^\d{2}\/\d{2}$/.test(expiryDate)) {
            showToast('Iltimos, to\'g\'ri amal qilish muddatini kiriting (MM/YY)', 'warning');
            return false;
        }
        
        // CVV validatsiya
        if (!cvv || cvv.length !== 3) {
            showToast('Iltimos, to\'g\'ri CVV kodini kiriting (3 ta raqam)', 'warning');
            return false;
        }
        
        // Karta egasi validatsiya
        if (!cardHolder || cardHolder.trim().length < 3) {
            showToast('Iltimos, karta egasining to\'liq ismini kiriting', 'warning');
            return false;
        }
    }
    
    return true;
}

// To'lov tizimi funksiyasi
async function processPayment(paymentData) {
    try {
        const response = await apiService.processPayment(paymentData);
        return response;
    } catch (error) {
        console.error('Payment processing error:', error);
        throw error;
    }
}

// Chipta variantlarini ko'rsatish
function showTicketOptions(bookingId, tourName) {
    const modalHTML = `
        <div class="modal fade" id="ticketOptionsModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-success text-white">
                        <h5 class="modal-title"><i class="fas fa-ticket-alt me-2"></i>Chiptangiz tayyor!</h5>
                    </div>
                    <div class="modal-body text-center">
                        <div class="mb-4">
                            <i class="fas fa-check-circle fa-4x text-success mb-3"></i>
                            <h4>To'lov muvaffaqiyatli amalga oshirildi!</h4>
                            <p class="text-muted">Sizning chiptangiz tayyor. Quyidagi variantlardan birini tanlang:</p>
                        </div>
                        
                        <div class="d-grid gap-2">
                            <button type="button" class="btn btn-primary" id="downloadTicket">
                                <i class="fas fa-download me-2"></i>Chiptani yuklab olish
                            </button>
                            <button type="button" class="btn btn-info" id="emailTicket">
                                <i class="fas fa-envelope me-2"></i>Email orqali yuborish
                            </button>
                            <button type="button" class="btn btn-secondary" id="viewTicket">
                                <i class="fas fa-eye me-2"></i>Chiptani ko'rish
                            </button>
                        </div>
                        
                        <div class="mt-3">
                            <small class="text-muted">
                                Bron raqami: TV-${bookingId.toString().padStart(6, '0')}<br>
                                Tur: ${tourName}
                            </small>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Yopish</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    const ticketModal = new bootstrap.Modal(document.getElementById('ticketOptionsModal'));
    ticketModal.show();

    // Event listenerlar
    document.getElementById('downloadTicket').addEventListener('click', async function() {
        try {
            await apiService.downloadTicket(bookingId);
            showToast('Chipta muvaffaqiyatli yuklandi!', 'success');
            ticketModal.hide();
        } catch (error) {
            showToast('Chiptani yuklashda xatolik: ' + error.message, 'error');
        }
    });

    document.getElementById('emailTicket').addEventListener('click', async function() {
        try {
            const response = await apiService.resendTicket(bookingId);
            if (response.success) {
                showToast('Chipta emailga yuborildi!', 'success');
                ticketModal.hide();
            }
        } catch (error) {
            showToast('Chiptani emailga yuborishda xatolik: ' + error.message, 'error');
        }
    });

    document.getElementById('viewTicket').addEventListener('click', async function() {
        try {
            const response = await apiService.getTicketInfo(bookingId);
            if (response.success) {
                showTicketPreview(response.data.booking);
                ticketModal.hide();
            }
        } catch (error) {
            showToast('Chipta ma\'lumotlarini olishda xatolik: ' + error.message, 'error');
        }
    });

    // Modal yopilganda tozalash
    document.getElementById('ticketOptionsModal').addEventListener('hidden.bs.modal', function() {
        modalContainer.remove();
    });
}

// Chipta oldindan ko'rish
function showTicketPreview(booking) {
    const modalHTML = `
        <div class="modal fade" id="ticketPreviewModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title"><i class="fas fa-ticket-alt me-2"></i>Chipta ma'lumotlari</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="ticket-preview">
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <h6>Bron ma'lumotlari</h6>
                                    <table class="table table-sm">
                                        <tr>
                                            <td><strong>Bron raqami:</strong></td>
                                            <td>${booking.booking_id}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Tur:</strong></td>
                                            <td>${booking.tour_title}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Sana:</strong></td>
                                            <td>${new Date(booking.booking_date).toLocaleDateString('uz-UZ')}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Narx:</strong></td>
                                            <td>$${booking.tour_price}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Holat:</strong></td>
                                            <td><span class="badge bg-success">${booking.status.toUpperCase()}</span></td>
                                        </tr>
                                    </table>
                                </div>
                                <div class="col-md-6">
                                    <h6>Mijoz ma'lumotlari</h6>
                                    <table class="table table-sm">
                                        <tr>
                                            <td><strong>Ism:</strong></td>
                                            <td>${booking.user_name}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Email:</strong></td>
                                            <td>${booking.user_email}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Telefon:</strong></td>
                                            <td>${booking.user_phone}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>To'lov holati:</strong></td>
                                            <td><span class="badge bg-success">${booking.payment_status.toUpperCase()}</span></td>
                                        </tr>
                                    </table>
                                </div>
                            </div>
                            
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle me-2"></i>
                                Bu chipta ma'lumotlari faqat ko'rish uchun. Asl chiptani yuklab olish uchun "Chiptani yuklab olish" tugmasini bosing.
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Yopish</button>
                        <button type="button" class="btn btn-primary" id="downloadFromPreview">
                            <i class="fas fa-download me-2"></i>Chiptani yuklab olish
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    const previewModal = new bootstrap.Modal(document.getElementById('ticketPreviewModal'));
    previewModal.show();

    // Download button
    document.getElementById('downloadFromPreview').addEventListener('click', async function() {
        try {
            const bookingId = booking.booking_id.replace('TV-', '');
            await apiService.downloadTicket(parseInt(bookingId));
            showToast('Chipta muvaffaqiyatli yuklandi!', 'success');
            previewModal.hide();
        } catch (error) {
            showToast('Chiptani yuklashda xatolik: ' + error.message, 'error');
        }
    });

    // Modal yopilganda tozalash
    document.getElementById('ticketPreviewModal').addEventListener('hidden.bs.modal', function() {
        modalContainer.remove();
    });
}

// Export functions
window.showPaymentModal = showPaymentModal;
window.processPayment = processPayment;
window.showTicketOptions = showTicketOptions;
window.showTicketPreview = showTicketPreview;
