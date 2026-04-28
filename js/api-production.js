// ==================== PRODUCTION API SERVICE ====================
// This file is for Railway deployment
// Replace api.js with this file when deploying to production

class ApiService {
    constructor() {
        // Auto-detect environment and set appropriate base URL
        this.baseURL = this.getBaseURL();
        this.token = localStorage.getItem('tourvoyage_token');
    }

    // Get base URL based on environment
    getBaseURL() {
        // Check if we're in production (Railway)
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            // Replace with your Railway URL
            return 'https://your-app-name.up.railway.app/api';
        }
        
        // Development environment
        return 'http://localhost:3000/api';
    }

    // Request helper with retry logic for production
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

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            
            // In production, show user-friendly error messages
            if (window.location.hostname !== 'localhost') {
                if (error.message.includes('Failed to fetch')) {
                    throw new Error('Server is temporarily unavailable. Please try again later.');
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

    // Get current base URL (useful for debugging)
    getBaseURLInfo() {
        return {
            baseURL: this.baseURL,
            hostname: window.location.hostname,
            isProduction: window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
        };
    }
}

// Export singleton instance
const apiService = new ApiService();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = apiService;
}
