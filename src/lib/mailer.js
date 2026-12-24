import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.EMAIL_HOST;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;

  if (!host || !user || !pass || host === 'smtp.example.com') {
    return null; }

  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: Number(process.env.EMAIL_PORT) === 465,
    requireTLS: Number(process.env.EMAIL_PORT || 587) !== 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass }, });
  return transporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const from = process.env.EMAIL_FROM || 'GrowPartner <noreply@growpartner.com>';
  const transport = getTransporter();

  if (!transport) {
    return { delivered: false, preview: true }; }

  const info = await transport.sendMail({ from, to, subject, html, text });
  return { delivered: true, messageId: info.messageId };
}
