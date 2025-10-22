import nodemailer from 'nodemailer';

export async function sendSchoolVerificationEmail(data: {
  email: string;
  code: string;
  schoolName: string;
}) {
  console.log('📧 Sending school verification email...');
  console.log('Using Zoho email:', process.env.ZOHO_EMAIL);
  console.log('Target email:', data.email);

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.zoho.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.ZOHO_EMAIL,
        pass: process.env.ZOHO_PASSWORD,
      },
    });

    console.log('✅ Transporter created. Testing connection...');
    
    // Verify connection
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully!');

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #00bcd4;">Verify Your Student Email</h2>
        <p>Hello from LinkNow!</p>
        <p>You're verifying your student email for <strong>${data.schoolName}</strong>.</p>
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="margin: 0; color: #666;">Your verification code is:</p>
          <h1 style="margin: 10px 0; color: #00bcd4; font-size: 36px; letter-spacing: 5px;">${data.code}</h1>
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p style="color: #999; font-size: 12px; margin-top: 30px;">
          If you didn't request this verification, you can safely ignore this email.
        </p>
      </div>
    `;

    console.log('📤 Sending email...');
    const info = await transporter.sendMail({
      from: `"LinkNow" <${process.env.ZOHO_EMAIL}>`,
      to: data.email,
      subject: 'Verify Your Student Email - LinkNow',
      html: emailHtml,
    });

    console.log('✅ School verification email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    
    return { success: true };
  } catch (error: any) {
    console.error('❌ ERROR sending school verification email:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    throw error;
  }
}

export async function sendSupportEmail(data: {
  userEmail: string;
  category: string;
  subject: string;
  message: string;
}) {
  console.log('📧 Starting to send support email...');
  console.log('Using Zoho email:', process.env.ZOHO_EMAIL);
  console.log('Target email: support@linknowapp.com');

  try {
    // Create transporter using Zoho SMTP
    const transporter = nodemailer.createTransport({
      host: 'smtp.zoho.com',
      port: 587,
      secure: false, // Use TLS
      auth: {
        user: process.env.ZOHO_EMAIL,
        pass: process.env.ZOHO_PASSWORD,
      },
    });

    console.log('✅ Transporter created. Testing connection...');
    
    // Verify connection
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully!');

    const emailHtml = `
      <h2>Support Request from LinkNow</h2>
      <p><strong>From:</strong> ${data.userEmail}</p>
      <p><strong>Category:</strong> ${data.category}</p>
      <p><strong>Subject:</strong> ${data.subject}</p>
      <hr />
      <h3>Message:</h3>
      <p>${data.message.replace(/\n/g, '<br>')}</p>
      <hr />
      <p style="color: #666; font-size: 12px;">This is a support request from the LinkNow application.</p>
    `;

    console.log('📤 Sending email...');
    const info = await transporter.sendMail({
      from: `"LinkNow Support" <${process.env.ZOHO_EMAIL}>`,
      to: 'support@linknowapp.com',
      subject: `[Support] ${data.category}: ${data.subject}`,
      html: emailHtml,
      replyTo: data.userEmail,
    });

    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);

    return { success: true };
  } catch (error: any) {
    console.error('❌ ERROR sending support email:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    throw error;
  }
}
