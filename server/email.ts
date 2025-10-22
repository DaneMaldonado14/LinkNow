import nodemailer from 'nodemailer';

export async function sendSupportEmail(data: {
  userEmail: string;
  category: string;
  subject: string;
  message: string;
}) {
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

    await transporter.sendMail({
      from: `"LinkNow Support" <${process.env.ZOHO_EMAIL}>`,
      to: 'support@linknowapp.com',
      subject: `[Support] ${data.category}: ${data.subject}`,
      html: emailHtml,
      replyTo: data.userEmail,
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending support email:', error);
    throw error;
  }
}
