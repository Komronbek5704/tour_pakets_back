const moment = require('moment');

class PaymentService {
    constructor() {
        this.paymentProviders = {
            click: this.processClickPayment.bind(this),
            payme: this.processPaymePayment.bind(this),
            demo: this.processDemoPayment.bind(this)
        };
    }

    // Process payment based on provider
    async processPayment(paymentData) {
        const { provider = 'demo', bookingId, amount, method } = paymentData;
        
        if (!this.paymentProviders[provider]) {
            throw new Error(`Payment provider '${provider}' not supported`);
        }

        return await this.paymentProviders[provider](paymentData);
    }

    // Demo payment simulation
    async processDemoPayment(paymentData) {
        const { bookingId, amount, method } = paymentData;
        
        // Simulate payment processing delay
        await this.simulateDelay(2000, 4000);
        
        // Simulate random payment success/failure (90% success rate)
        const isSuccess = Math.random() < 0.9;
        
        if (!isSuccess) {
            throw new Error('Payment failed. Please try again.');
        }
        
        return {
            success: true,
            paymentId: `DEMO_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            transactionId: `TXN_${Date.now()}`,
            amount: amount,
            currency: 'USD',
            status: 'paid',
            paidAt: new Date(),
            method: method || 'demo',
            provider: 'demo'
        };
    }

    // Click payment simulation
    async processClickPayment(paymentData) {
        const { bookingId, amount, method } = paymentData;
        
        // Simulate Click API call
        await this.simulateDelay(1500, 3000);
        
        return {
            success: true,
            paymentId: `CLICK_${Date.now()}`,
            transactionId: `CLICK_TXN_${Date.now()}`,
            amount: amount,
            currency: 'UZS',
            status: 'paid',
            paidAt: new Date(),
            method: 'click',
            provider: 'click'
        };
    }

    // Payme payment simulation
    async processPaymePayment(paymentData) {
        const { bookingId, amount, method } = paymentData;
        
        // Simulate Payme API call
        await this.simulateDelay(2000, 3500);
        
        return {
            success: true,
            paymentId: `PAYME_${Date.now()}`,
            transactionId: `PAYME_TXN_${Date.now()}`,
            amount: amount,
            currency: 'UZS',
            status: 'paid',
            paidAt: new Date(),
            method: 'payme',
            provider: 'payme'
        };
    }

    // Simulate payment processing delay
    simulateDelay(min, max) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    // Generate payment URL for redirect-based payments
    generatePaymentUrl(provider, bookingId, amount) {
        const baseUrl = process.env.FRONTEND_URL || 'http://localhost:8000';
        
        switch (provider) {
            case 'click':
                return `https://my.click.uz/pay/${bookingId}?amount=${amount}&return_url=${baseUrl}/payment/return`;
            case 'payme':
                return `https://payme.uz/pay/${bookingId}?amount=${amount}&return_url=${baseUrl}/payment/return`;
            case 'demo':
                return `${baseUrl}/payment/demo?bookingId=${bookingId}&amount=${amount}`;
            default:
                throw new Error(`Payment provider '${provider}' not supported`);
        }
    }

    // Validate payment data
    validatePaymentData(paymentData) {
        const { bookingId, amount, provider, method } = paymentData;
        
        if (!bookingId) {
            throw new Error('Booking ID is required');
        }
        
        if (!amount || amount <= 0) {
            throw new Error('Valid amount is required');
        }
        
        if (!provider) {
            throw new Error('Payment provider is required');
        }
        
        if (!this.paymentProviders[provider]) {
            throw new Error(`Payment provider '${provider}' not supported`);
        }
        
        return true;
    }

    // Get payment status
    async getPaymentStatus(paymentId) {
        // In a real implementation, this would check with the payment provider
        // For demo purposes, we'll simulate status checking
        
        await this.simulateDelay(500, 1500);
        
        // Simulate different statuses
        const statuses = ['paid', 'pending', 'failed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        return {
            paymentId: paymentId,
            status: randomStatus,
            checkedAt: new Date()
        };
    }

    // Refund payment
    async refundPayment(paymentId, amount) {
        // Simulate refund processing
        await this.simulateDelay(2000, 4000);
        
        // Simulate refund success (80% success rate)
        const isSuccess = Math.random() < 0.8;
        
        if (!isSuccess) {
            throw new Error('Refund failed. Please contact support.');
        }
        
        return {
            success: true,
            refundId: `REFUND_${Date.now()}`,
            paymentId: paymentId,
            amount: amount,
            refundedAt: new Date(),
            status: 'refunded'
        };
    }

    // Get available payment methods
    getAvailablePaymentMethods() {
        return [
            {
                id: 'click',
                name: 'Click',
                description: 'Pay with Click payment system',
                icon: 'click-icon.png',
                currencies: ['UZS']
            },
            {
                id: 'payme',
                name: 'Payme',
                description: 'Pay with Payme payment system',
                icon: 'payme-icon.png',
                currencies: ['UZS']
            },
            {
                id: 'demo',
                name: 'Demo Payment',
                description: 'Test payment for development',
                icon: 'demo-icon.png',
                currencies: ['USD', 'UZS']
            }
        ];
    }

    // Calculate payment fees
    calculatePaymentFees(amount, provider) {
        const fees = {
            click: { percentage: 0.01, fixed: 100 }, // 1% + 100 UZS
            payme: { percentage: 0.008, fixed: 200 }, // 0.8% + 200 UZS
            demo: { percentage: 0, fixed: 0 } // No fees for demo
        };
        
        const feeConfig = fees[provider] || fees.demo;
        const percentageFee = amount * feeConfig.percentage;
        const totalFee = percentageFee + feeConfig.fixed;
        
        return {
            amount: amount,
            percentageFee: percentageFee,
            fixedFee: feeConfig.fixed,
            totalFee: totalFee,
            totalAmount: amount + totalFee
        };
    }
}

module.exports = new PaymentService();
