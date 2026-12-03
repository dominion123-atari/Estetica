const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    },
    tls: {
        minVersion: 'TLSv1.2'
    }
});

async function sendPasswordResetOtp(email, otp) {
    return transporter.sendMail({
        from: `"Estetica" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your Estetica Password Reset OTP',
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Password Reset</h2>
                <p>You requested to reset your Estetica account password.</p>
                <p>Your verification code is:</p>

                <h1 style="letter-spacing: 8px;">${otp}</h1>

                <p>This code expires in 10 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            </div>
        `
    });
}

async function verifyEmailConnection() {
    return transporter.verify();
}

async function sendContactMessage({ name, email, phone, subject, message }) {
    const safeSubject = subject.replace(/[\r\n]/g, ' ').trim();

    return transporter.sendMail({
        from: `"Estetica Contact Form" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER,
        replyTo: email,
        subject: `Contact Form: ${safeSubject}`,
        text: `
New message from the Estetica website.

Name: ${name}
Email: ${email}
Phone: ${phone || 'Not provided'}
Subject: ${safeSubject}

Message:
${message}
        `
    });
}

module.exports = { 
    sendPasswordResetOtp, 
    verifyEmailConnection,
    sendContactMessage
 };