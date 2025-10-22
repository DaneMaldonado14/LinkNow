import nodemailer from 'nodemailer';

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
