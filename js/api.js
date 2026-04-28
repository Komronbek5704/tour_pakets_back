// ==================== API SERVICE ====================
class ApiService {
    constructor() {
        // Auto-detect environment and set appropriate base URL
        this.baseURL = this.getBaseURL();
        this.token = localStorage.getItem('tourvoyage_token');
        
        // Log current configuration for debugging
        console.log('🔗 API Service initialized:', {
            baseURL: this.baseURL,
            environment: this.getEnvironment()
        });
    }

    // Get base URL based on environment
    getBaseURL() {
        const hostname = window.location.hostname;
        
        // Production environment (Railway, Vercel, Netlify, etc.)
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
            // Try to get the API URL from environment variable or use default
            const productionAPIURL = this.getProductionAPIURL();
            if (productionAPIURL) {
                return productionAPIURL;
            }
            
            // Fallback: assume API is on the same domain with /api path
            return `${window.location.origin}/api`;
        }
        
        // Development environment
        return 'http://localhost:3000/api';
    }

    // Get production API URL (configure this based on your deployment)
    getProductionAPIURL() {
        // Method 1: Check for global variable set in HTML
        if (window.RAILWAY_API_URL) {
            return window.RAILWAY_API_URL;
        }
        
        // Method 2: Check for meta tag
        const metaTag = document.querySelector('meta[name="api-url"]');
        if (metaTag) {
            return metaTag.content;
        }
        
        // Method 3: Use hardcoded Railway URL (replace with your actual Railway URL)
        const railwayURLs = [
            'https://tourvoyage-api.up.railway.app/api',
            'https://your-app-name.up.railway.app/api',
            // Add your Railway URLs here
        ];
        
        // Try to detect which Railway URL is working
        return railwayURLs[0]; // Default to first URL
    }

    // Get current environment
    getEnvironment() {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'development';
        }
        return 'production';
    }

    // Request helper with retry logic and better error handling
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        // Add authorization header if token exists
        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }

        // Add timeout for production
        if (this.getEnvironment() === 'production') {
            config.signal = AbortSignal.timeout(30000); // 30 second timeout
        }

        try {
            console.log(`🌐 API Request: ${config.method || 'GET'} ${url}`);
            
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            console.log(`✅ API Response: ${config.method || 'GET'} ${url}`, data);
            return data;
            
        } catch (error) {
            console.error(`❌ API Error: ${config.method || 'GET'} ${url}`, error);
            
            // Enhanced error handling for production
            if (this.getEnvironment() === 'production') {
                if (error.name === 'AbortError') {
                    throw new Error('Request timeout. Please try again.');
                }
                
                if (error.message.includes('Failed to fetch')) {
                    throw new Error('Unable to connect to server. Please check your internet connection.');
                }
                
                if (error.message.includes('CORS')) {
                    throw new Error('Network error. Please try again later.');
                }
            }
            
            throw error;
        }
    }

    // Auth methods
    async login(username, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (data.success) {
            this.token = data.data.token;
            localStorage.setItem('tourvoyage_token', this.token);
            localStorage.setItem('tourvoyage_user', JSON.stringify(data.data.user));
        }

        return data;
    }

    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        if (data.success) {
            this.token = data.data.token;
            localStorage.setItem('tourvoyage_token', this.token);
            localStorage.setItem('tourvoyage_user', JSON.stringify(data.data.user));
        }

        return data;
    }

    async getCurrentUser() {
        return await this.request('/auth/me');
    }

    logout() {
        this.token = null;
        localStorage.removeItem('tourvoyage_token');
        localStorage.removeItem('tourvoyage_user');
    }

    // Tour methods
    async getTours() {
        return await this.request('/tours');
    }

    async getTour(id) {
        return await this.request(`/tours/${id}`);
    }

    async createTour(tourData) {
        return await this.request('/tours', {
            method: 'POST',
            body: JSON.stringify(tourData)
        });
    }

    async updateTour(id, tourData) {
        return await this.request(`/tours/${id}`, {
            method: 'PUT',
            body: JSON.stringify(tourData)
        });
    }

    async deleteTour(id) {
        return await this.request(`/tours/${id}`, {
            method: 'DELETE'
        });
    }

    // Booking methods
    async getBookings() {
        return await this.request('/bookings');
    }

    async getBooking(id) {
        return await this.request(`/bookings/${id}`);
    }

    async createBooking(bookingData) {
        return await this.request('/bookings', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async updateBookingStatus(id, status) {
        return await this.request(`/bookings/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }

    async deleteBooking(id) {
        return await this.request(`/bookings/${id}`, {
            method: 'DELETE'
        });
    }

    // User methods (admin only)
    async getUsers() {
        return await this.request('/users');
    }

    async getUser(id) {
        return await this.request(`/users/${id}`);
    }

    async updateUser(id, userData) {
        return await this.request(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    async deleteUser(id) {
        return await this.request(`/users/${id}`, {
            method: 'DELETE'
        });
    }

    // Stats methods (admin only)
    async getUserStats() {
        return await this.request('/users/stats');
    }

    async getBookingStats() {
        return await this.request('/bookings/stats');
    }

    // Health check
    async healthCheck() {
        return await this.request('/health');
    }

    // Payment methods
    async getPaymentMethods() {
        return await this.request('/payments/methods');
    }

    async processPayment(paymentData) {
        return await this.request('/payments/pay', {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }

    async getPaymentStatus(bookingId) {
        return await this.request(`/payments/status/${bookingId}`);
    }

    async calculateFees(amount, provider) {
        return await this.request('/payments/fees', {
            method: 'POST',
            body: JSON.stringify({ amount, provider })
        });
    }

    async refundPayment(bookingId, amount) {
        return await this.request('/payments/refund', {
            method: 'POST',
            body: JSON.stringify({ bookingId, amount })
        });
    }

    // Ticket methods
    async downloadTicket(bookingId) {
        const url = `${this.baseURL}/tickets/download/${bookingId}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { Authorization: `Bearer ${this.token}` })
            }
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to download ticket');
            }

            const blob = await response.blob();
            const filename = response.headers.get('content-disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'ticket.pdf';
            
            // Create download link
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(downloadUrl);

            return { success: true, filename };
        } catch (error) {
            console.error('Download ticket error:', error);
            throw error;
        }
    }

    async getTicketInfo(bookingId) {
        return await this.request(`/tickets/info/${bookingId}`);
    }

    async resendTicket(bookingId) {
        return await this.request(`/tickets/resend/${bookingId}`, {
            method: 'POST'
        });
    }

    async getMyTickets() {
        return await this.request('/tickets/my-tickets');
    }

    // Admin analytics methods
    async getAdminStats() {
        return await this.request('/admin/stats');
    }

    async getBookingAnalytics(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `/admin/analytics/bookings?${queryString}` : '/admin/analytics/bookings';
        return await this.request(url);
    }

    async getUserAnalytics() {
        return await this.request('/admin/analytics/users');
    }

    async getTourPerformance() {
        return await this.request('/admin/analytics/tours');
    }

    async exportAnalytics(type = 'bookings', format = 'json') {
        const queryString = new URLSearchParams({ type, format }).toString();
        return await this.request(`/admin/export?${queryString}`);
    }
}

// Export singleton instance
const apiService = new ApiService();
