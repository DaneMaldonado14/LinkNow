import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {apiKey: connectionSettings.settings.api_key, fromEmail: connectionSettings.settings.from_email};
}

async function getUncachableResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail: fromEmail
  };
}

export async function sendSupportEmail(data: {
  userEmail: string;
  category: string;
  subject: string;
  message: string;
}) {
  try {
    const { client, fromEmail } = await getUncachableResendClient();
    
    // Use Resend's verified email or the configured fromEmail
    // For production, verify your domain at https://resend.com/domains
    const senderEmail = fromEmail || 'onboarding@resend.dev';
    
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

    // TODO: Change this to support@linknowapp.com once domain is verified in Resend
    // For now, this sends to the Resend test email. To test with your own email,
    // replace 'delivered@resend.dev' with your email address
    const recipientEmail = process.env.SUPPORT_EMAIL || 'delivered@resend.dev';
    
    const result = await client.emails.send({
      from: `LinkNow Support <${senderEmail}>`,
      to: recipientEmail,
      subject: `[Support] ${data.category}: ${data.subject}`,
      html: emailHtml,
      replyTo: data.userEmail,
    });

    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending support email:', error);
    throw error;
  }
}
