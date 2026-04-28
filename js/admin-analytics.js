// ==================== ADMIN ANALYTICS DASHBOARD ====================

class AdminAnalytics {
    constructor() {
        this.currentData = null;
        this.charts = {};
    }

    // Initialize analytics dashboard
    async init() {
        try {
            console.log('🔄 Loading admin analytics...');
            
            // Load analytics data
            await this.loadAnalyticsData();
            
            // Initialize charts
            this.initCharts();
            
            // Setup event listeners
            this.setupEventListeners();
            
            console.log('✅ Admin analytics initialized');
            
        } catch (error) {
            console.error('❌ Failed to initialize admin analytics:', error);
            this.showError('Analitika yuklashda xatolik yuz berdi');
        }
    }

    // Load analytics data
    async loadAnalyticsData() {
        try {
            const response = await apiService.getAdminStats();
            
            if (response.success) {
                this.currentData = response.data.stats;
                this.updateDashboard();
            } else {
                throw new Error(response.message);
            }
        } catch (error) {
            console.error('Load analytics error:', error);
            throw error;
        }
    }

    // Update dashboard with data
    updateDashboard() {
        if (!this.currentData) return;

        const { stats } = this.currentData;

        // Update user statistics
        this.updateUserStats(stats.users);
        
        // Update booking statistics
        this.updateBookingStats(stats.bookings);
        
        // Update tour statistics
        this.updateTourStats(stats.tours);
        
        // Update revenue statistics
        this.updateRevenueStats(stats.revenue);
        
        // Update popular tours
        this.updatePopularTours(stats.popular_tours);
        
        // Update recent activity
        this.updateRecentActivity(stats.recent_activity);
        
        // Update growth indicators
        this.updateGrowthIndicators(stats.growth);
    }

    // Update user statistics
    updateUserStats(userStats) {
        const elements = {
            'totalUsers': userStats.total_users || 0,
            'adminUsers': userStats.admin_users || 0,
            'regularUsers': userStats.regular_users || 0,
            'newUsers30Days': userStats.new_users_30_days || 0,
            'newUsers7Days': userStats.new_users_7_days || 0
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });
    }

    // Update booking statistics
    updateBookingStats(bookingStats) {
        const elements = {
            'totalBookings': bookingStats.total_bookings || 0,
            'pendingBookings': bookingStats.pending_bookings || 0,
            'confirmedBookings': bookingStats.confirmed_bookings || 0,
            'cancelledBookings': bookingStats.cancelled_bookings || 0,
            'paidBookings': bookingStats.paid_bookings || 0,
            'unpaidBookings': bookingStats.unpaid_bookings || 0,
            'bookings30Days': bookingStats.bookings_30_days || 0,
            'bookings7Days': bookingStats.bookings_7_days || 0
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });

        // Update booking status chart
        this.updateBookingStatusChart(bookingStats);
    }

    // Update tour statistics
    updateTourStats(tourStats) {
        const elements = {
            'totalTours': tourStats.total_tours || 0,
            'totalSlots': tourStats.total_available_slots || 0,
            'averagePrice': tourStats.average_price ? '$' + tourStats.average_price.toFixed(2) : '$0',
            'minPrice': tourStats.min_price ? '$' + tourStats.min_price : '$0',
            'maxPrice': tourStats.max_price ? '$' + tourStats.max_price : '$0'
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });
    }

    // Update revenue statistics
    updateRevenueStats(revenueStats) {
        const elements = {
            'totalRevenue': revenueStats.total_revenue ? '$' + revenueStats.total_revenue.toFixed(2) : '$0',
            'revenue30Days': revenueStats.revenue_30_days ? '$' + revenueStats.revenue_30_days.toFixed(2) : '$0',
            'revenue7Days': revenueStats.revenue_7_days ? '$' + revenueStats.revenue_7_days.toFixed(2) : '$0',
            'averageBookingValue': revenueStats.average_booking_value ? '$' + revenueStats.average_booking_value.toFixed(2) : '$0'
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });
    }

    // Update popular tours
    updatePopularTours(popularTours) {
        const container = document.getElementById('popularToursList');
        if (!container) return;

        if (!popularTours || popularTours.length === 0) {
            container.innerHTML = '<p class="text-muted">Ma\'lumot yo\'q</p>';
            return;
        }

        const html = popularTours.map((tour, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${tour.title}</td>
                <td>$${tour.price}</td>
                <td>${tour.booking_count}</td>
                <td>${tour.paid_bookings}</td>
                <td>$${tour.revenue ? tour.revenue.toFixed(2) : '0'}</td>
            </tr>
        `).join('');

        container.innerHTML = html;
    }

    // Update recent activity
    updateRecentActivity(recentActivity) {
        const container = document.getElementById('recentActivityList');
        if (!container) return;

        if (!recentActivity || recentActivity.length === 0) {
            container.innerHTML = '<p class="text-muted">Faoliyat yo\'q</p>';
            return;
        }

        const html = recentActivity.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas fa-${activity.type === 'booking' ? 'suitcase' : 'user'}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">
                        ${activity.user_name} - ${activity.tour_title}
                    </div>
                    <div class="activity-meta">
                        <span class="badge bg-${getStatusColor(activity.status)}">${activity.status}</span>
                        <span class="badge bg-${getPaymentStatusColor(activity.payment_status)}">${activity.payment_status}</span>
                        <small class="text-muted ms-2">${formatDate(activity.created_at)}</small>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    // Update growth indicators
    updateGrowthIndicators(growth) {
        const bookingGrowthEl = document.getElementById('bookingGrowth');
        const userGrowthEl = document.getElementById('userGrowth');

        if (bookingGrowthEl && growth.bookings_growth !== undefined) {
            const growthValue = parseFloat(growth.bookings_growth);
            bookingGrowthEl.innerHTML = `
                <span class="text-${growthValue >= 0 ? 'success' : 'danger'}">
                    <i class="fas fa-arrow-${growthValue >= 0 ? 'up' : 'down'}"></i>
                    ${Math.abs(growthValue)}%
                </span>
            `;
        }

        if (userGrowthEl && growth.users_growth !== undefined) {
            const growthValue = parseFloat(growth.users_growth);
            userGrowthEl.innerHTML = `
                <span class="text-${growthValue >= 0 ? 'success' : 'danger'}">
                    <i class="fas fa-arrow-${growthValue >= 0 ? 'up' : 'down'}"></i>
                    ${Math.abs(growthValue)}%
                </span>
            `;
        }
    }

    // Initialize charts
    initCharts() {
        if (!this.currentData) return;

        // Booking status chart
        this.initBookingStatusChart();
        
        // Revenue chart
        this.initRevenueChart();
        
        // Daily bookings chart
        this.initDailyBookingsChart();
    }

    // Initialize booking status chart
    initBookingStatusChart() {
        const ctx = document.getElementById('bookingStatusChart');
        if (!ctx) return;

        const bookingStats = this.currentData.stats.bookings;
        
        if (this.charts.bookingStatus) {
            this.charts.bookingStatus.destroy();
        }

        this.charts.bookingStatus = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Tasdiqlangan', 'Kutilmoqda', 'Bekor qilingan'],
                datasets: [{
                    data: [
                        bookingStats.confirmed_bookings || 0,
                        bookingStats.pending_bookings || 0,
                        bookingStats.cancelled_bookings || 0
                    ],
                    backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Initialize revenue chart
    initRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        const monthlyData = this.currentData.stats.monthly_bookings || [];
        
        if (this.charts.revenue) {
            this.charts.revenue.destroy();
        }

        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: monthlyData.slice(0, 6).reverse().map(item => formatMonth(item.month)),
                datasets: [{
                    label: 'Daromad',
                    data: monthlyData.slice(0, 6).reverse().map(item => item.revenue || 0),
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    }

    // Initialize daily bookings chart
    initDailyBookingsChart() {
        const ctx = document.getElementById('dailyBookingsChart');
        if (!ctx) return;

        const dailyData = this.currentData.stats.daily_bookings || [];
        
        if (this.charts.dailyBookings) {
            this.charts.dailyBookings.destroy();
        }

        this.charts.dailyBookings = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: dailyData.slice(0, 7).reverse().map(item => formatDate(item.date)),
                datasets: [{
                    label: 'Bronlar',
                    data: dailyData.slice(0, 7).reverse().map(item => item.bookings || 0),
                    backgroundColor: '#17a2b8',
                    borderColor: '#17a2b8',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    // Setup event listeners
    setupEventListeners() {
        // Refresh button
        const refreshBtn = document.getElementById('refreshAnalytics');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.refreshAnalytics();
            });
        }

        // Export buttons
        const exportBookingsBtn = document.getElementById('exportBookings');
        if (exportBookingsBtn) {
            exportBookingsBtn.addEventListener('click', () => {
                this.exportData('bookings');
            });
        }

        const exportUsersBtn = document.getElementById('exportUsers');
        if (exportUsersBtn) {
            exportUsersBtn.addEventListener('click', () => {
                this.exportData('users');
            });
        }

        const exportToursBtn = document.getElementById('exportTours');
        if (exportToursBtn) {
            exportToursBtn.addEventListener('click', () => {
                this.exportData('tours');
            });
        }

        // Filter controls
        const periodFilter = document.getElementById('periodFilter');
        if (periodFilter) {
            periodFilter.addEventListener('change', (e) => {
                this.filterData(e.target.value);
            });
        }
    }

    // Refresh analytics
    async refreshAnalytics() {
        try {
            const refreshBtn = document.getElementById('refreshAnalytics');
            if (refreshBtn) {
                refreshBtn.disabled = true;
                refreshBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Yangilanmoqda...';
            }

            await this.loadAnalyticsData();
            
            if (refreshBtn) {
                refreshBtn.disabled = false;
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Yangilash';
            }

            this.showSuccess('Analitika ma\'lumotlari yangilandi');
            
        } catch (error) {
            console.error('Refresh analytics error:', error);
            this.showError('Analitikani yangilashda xatolik yuz berdi');
            
            const refreshBtn = document.getElementById('refreshAnalytics');
            if (refreshBtn) {
                refreshBtn.disabled = false;
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Yangilash';
            }
        }
    }

    // Export data
    async exportData(type) {
        try {
            const response = await apiService.exportAnalytics(type, 'json');
            
            if (response.success) {
                // Create download link
                const dataStr = JSON.stringify(response.data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                
                const url = window.URL.createObjectURL(dataBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);

                this.showSuccess(`${type} ma\'lumotlari muvaffaqiyatli eksport qilindi`);
            }
        } catch (error) {
            console.error('Export data error:', error);
            this.showError('Ma\'lumotlarni eksport qilishda xatolik yuz berdi');
        }
    }

    // Filter data
    async filterData(period) {
        try {
            const response = await apiService.getBookingAnalytics({ period });
            
            if (response.success) {
                // Update filtered data display
                this.updateFilteredAnalytics(response.data);
                this.showSuccess('Ma\'lumotlar filterlandi');
            }
        } catch (error) {
            console.error('Filter data error:', error);
            this.showError('Ma\'lumotlarni filterlashda xatolik yuz berdi');
        }
    }

    // Update filtered analytics
    updateFilteredAnalytics(data) {
        // Update analytics with filtered data
        // This would update the dashboard with filtered results
        console.log('Filtered data:', data);
    }

    // Show success message
    showSuccess(message) {
        this.showToast(message, 'success');
    }

    // Show error message
    showError(message) {
        this.showToast(message, 'error');
    }

    // Show toast notification
    showToast(message, type = 'info') {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'primary'} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;

        // Add to container
        const toastContainer = document.getElementById('toastContainer');
        if (toastContainer) {
            toastContainer.appendChild(toast);
            
            // Show toast
            const bsToast = new bootstrap.Toast(toast);
            bsToast.show();
            
            // Remove after hidden
            toast.addEventListener('hidden.bs.toast', () => {
                toast.remove();
            });
        }
    }
}

// Helper functions
function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'confirmed': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function getPaymentStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'paid': 'success',
        'failed': 'danger',
        'refunded': 'info'
    };
    return colors[status] || 'secondary';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', { 
        day: 'numeric', 
        month: 'short' 
    });
}

function formatMonth(monthString) {
    const [year, month] = monthString.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('uz-UZ', { 
        month: 'short', 
        year: 'numeric' 
    });
}

// Initialize analytics when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check if we're on admin dashboard page
    if (window.location.pathname.includes('admin-dashboard')) {
        const analytics = new AdminAnalytics();
        
        // Initialize after a short delay to ensure all scripts are loaded
        setTimeout(() => {
            analytics.init();
        }, 1000);
    }
});

// Export for use in other scripts
window.AdminAnalytics = AdminAnalytics;
