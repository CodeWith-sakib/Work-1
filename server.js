const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - CORS Configuration
const corsOptions = {
    origin: "http://localhost:5500",
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configure email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'prajapatiaman1405@gmail.com',
        pass: process.env.EMAIL_PASSWORD // Use app-specific password for Gmail
    }
});

// Test email connection
transporter.verify((error, success) => {
    if (error) {
        console.log('Email configuration error:', error);
    } else {
        console.log('Email service is ready to send emails');
    }
});

// POST route for sending emails
app.post('/api/send-email', async (req, res) => {
    try {
        const { name, email, projectType, message } = req.body;

        // Validate input
        if (!name || !email || !projectType || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Email to admin (Aman)
        const adminMailOptions = {
            from: process.env.EMAIL_USER,
            to: 'prajapatiaman1405@gmail.com',
            subject: `New Project Inquiry from ${name}`,
            html: `
                <h2>New Project Inquiry</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Project Type:</strong> ${projectType}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, '<br>')}</p>
                <hr/>
                <p style="color: #888; font-size: 12px;">This email was sent from your portfolio contact form.</p>
            `
        };

        // Email to client (confirmation)
        const clientMailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Thank you for contacting me - Aman Prajapati',
            html: `
                <h2>Thank You for Reaching Out!</h2>
                <p>Hi ${name},</p>
                <p>I've received your message and appreciate your interest in working together. I'll review your project details and get back to you as soon as possible.</p>
                <p><strong>Your Project Type:</strong> ${projectType}</p>
                <p>In the meantime, feel free to reach out via:</p>
                <ul>
                    <li>Email: prajapatiaman1405@gmail.com</li>
                    <li>Phone: +91 95548 08467</li>
                    <li>WhatsApp: <a href="https://wa.me/919554808467">Message on WhatsApp</a></li>
                </ul>
                <p>Best regards,<br><strong>Aman Prajapati</strong><br>Professional Video Editor</p>
            `
        };

        // Send both emails
        await transporter.sendMail(adminMailOptions);
        await transporter.sendMail(clientMailOptions);

        return res.status(200).json({
            success: true,
            message: 'Emails sent successfully!'
        });

    } catch (error) {
        console.error('Email sending error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error sending email. Please try again later.',
            error: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
