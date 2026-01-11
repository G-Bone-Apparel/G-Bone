import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const testEmail = async () => {
  console.log('🔧 Testing email to: bscs22f23@namal.edu.pk');
  console.log('📧 Using:', process.env.EMAIL_USER);

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  try {
    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'bscs22f23@namal.edu.pk',
      subject: '🚀 Quick Email Test - Namal University',
      html: `
        <h2>Quick Test Email</h2>
        <p>This is a test from your e-commerce backend!</p>
        <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        <p>If you see this, email is working! ✅</p>
      `
    });

    console.log('✅ Email sent successfully!');
    console.log('📨 Message ID:', result.messageId);
    console.log('📍 Response:', result.response);
    
  } catch (error) {
    console.error('❌ Failed to send email:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Check .env file has EMAIL_USER and EMAIL_PASS');
    console.log('2. Ensure Gmail App Password is correct');
    console.log('3. Verify 2FA is enabled on Gmail');
  }
};

testEmail();