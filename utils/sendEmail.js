import Brevo from '@getbrevo/brevo';

export const sendEmail = async (to, subject, text, html) => {
  try { 
    const brevo = new Brevo.TransactionalEmailsApi();
    brevo.setApiKey(Brevo.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);

    const sendSmtpEmail = {
      sender: { email: process.env.SENDER_EMAIL, name: process.env.SENDER_NAME },
      to: [{ email: to }],
      subject: subject,
      textContent: text,
      htmlContent: html,
    };

    const response = await brevo.sendTransacEmail(sendSmtpEmail);
   
    return response;
  } catch (error) {
    console.error("❌ Email send error:", error.response?.body || error);
    throw new Error("Failed to send email");
  }
};
