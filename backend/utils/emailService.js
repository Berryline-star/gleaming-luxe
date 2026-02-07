const nodemailer = require('nodemailer');

const sendBookingNotification = async (booking) => {
    // Skip email if credentials not configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || 
        process.env.EMAIL_USER === 'your-email@gmail.com') {
        console.log('⚠️  Email not configured - skipping notification');
        return { success: false, message: 'Email not configured' };
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_TO || process.env.EMAIL_USER,
            subject: `🔔 New Booking - ${booking.name}`,
            html: `
                <h2>New Booking Received</h2>
                <p><strong>Reference:</strong> ${booking.referenceNumber}</p>
                <p><strong>Name:</strong> ${booking.name}</p>
                <p><strong>Phone:</strong> ${booking.phone}</p>
                <p><strong>Email:</strong> ${booking.email || 'Not provided'}</p>
                <p><strong>Service:</strong> ${booking.service}</p>
                <p><strong>Date:</strong> ${new Date(booking.date).toLocaleDateString()}</p>
                <p><strong>Amount:</strong> KES ${booking.amount}</p>
                <p><strong>Message:</strong> ${booking.message || 'None'}</p>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully');
        return { success: true };
    } catch (error) {
        console.error('❌ Email error:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = { sendBookingNotification };