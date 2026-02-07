const axios = require('axios');
const moment = require('moment');

class MPesaService {
    constructor() {
        this.consumerKey = process.env.MPESA_CONSUMER_KEY;
        this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
        this.shortcode = process.env.MPESA_SHORTCODE;
        this.passkey = process.env.MPESA_PASSKEY;
        this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
        
        this.baseURL = this.environment === 'sandbox' 
            ? 'https://sandbox.safaricom.co.ke'
            : 'https://api.safaricom.co.ke';
    }

    async getAccessToken() {
        try {
            const auth = Buffer.from(
                `${this.consumerKey}:${this.consumerSecret}`
            ).toString('base64');

            const response = await axios.get(
                `${this.baseURL}/oauth/v1/generate?grant_type=client_credentials`,
                {
                    headers: {
                        Authorization: `Basic ${auth}`
                    }
                }
            );

            return response.data.access_token;
        } catch (error) {
            console.error('❌ M-Pesa Token Error:', error.response?.data || error.message);
            throw new Error('Failed to get M-Pesa access token');
        }
    }

    generatePassword() {
        const timestamp = moment().format('YYYYMMDDHHmmss');
        const password = Buffer.from(
            `${this.shortcode}${this.passkey}${timestamp}`
        ).toString('base64');
        
        return { password, timestamp };
    }

    formatPhoneNumber(phone) {
        phone = phone.replace(/\s+/g, '').replace(/[^0-9]/g, '');
        
        if (phone.startsWith('0')) {
            return '254' + phone.substring(1);
        }
        
        if (phone.startsWith('+254')) {
            return phone.substring(1);
        }
        
        if (phone.startsWith('254')) {
            return phone;
        }
        
        return '254' + phone;
    }

    async initiateSTKPush(phone, amount, accountReference, description) {
        try {
            const token = await this.getAccessToken();
            const { password, timestamp } = this.generatePassword();
            const formattedPhone = this.formatPhoneNumber(phone);

            const payload = {
                BusinessShortCode: this.shortcode,
                Password: password,
                Timestamp: timestamp,
                TransactionType: 'CustomerPayBillOnline',
                Amount: Math.ceil(amount),
                PartyA: formattedPhone,
                PartyB: this.shortcode,
                PhoneNumber: formattedPhone,
                CallBackURL: process.env.MPESA_CALLBACK_URL,
                AccountReference: accountReference,
                TransactionDesc: description
            };

            console.log('📱 Initiating M-Pesa STK Push:', {
                phone: formattedPhone,
                amount: payload.Amount,
                reference: accountReference
            });

            const response = await axios.post(
                `${this.baseURL}/mpesa/stkpush/v1/processrequest`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('✅ M-Pesa Response:', response.data);

            return {
                success: true,
                checkoutRequestId: response.data.CheckoutRequestID,
                merchantRequestId: response.data.MerchantRequestID,
                responseCode: response.data.ResponseCode,
                responseDescription: response.data.ResponseDescription,
                customerMessage: response.data.CustomerMessage
            };

        } catch (error) {
            console.error('❌ M-Pesa STK Push Error:', error.response?.data || error.message);
            
            return {
                success: false,
                error: error.response?.data?.errorMessage || error.message,
                errorCode: error.response?.data?.errorCode
            };
        }
    }
}

module.exports = new MPesaService();