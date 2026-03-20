import nodemailer from 'nodemailer';

/**
 * Create email transporter
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT === '465',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

/**
 * Send email
 */
const sendEmail = async (options) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

/**
 * Send contact form notification to admin
 */
const sendContactNotification = async (contactData) => {
  const subject = `New Contact Form Submission: ${contactData.subject}`;
  const html = `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${contactData.name}</p>
    <p><strong>Email:</strong> ${contactData.email}</p>
    <p><strong>Phone:</strong> ${contactData.phone || 'Not provided'}</p>
    <p><strong>Subject:</strong> ${contactData.subject}</p>
    <p><strong>Message:</strong></p>
    <p>${contactData.message}</p>
  `;

  return sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject,
    html
  });
};

/**
 * Send lead notification to admin
 */
const sendLeadNotification = async (leadData) => {
  const subject = `New Lead: ${leadData.name}`;
  const html = `
    <h2>New Lead Submission</h2>
    <p><strong>Name:</strong> ${leadData.name}</p>
    <p><strong>Email:</strong> ${leadData.email}</p>
    <p><strong>Phone:</strong> ${leadData.phone || 'Not provided'}</p>
    <p><strong>Company:</strong> ${leadData.company || 'Not provided'}</p>
    <p><strong>Interest:</strong> ${leadData.interest || 'Not specified'}</p>
    <p><strong>Message:</strong></p>
    <p>${leadData.message || 'No message'}</p>
  `;

  return sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject,
    html
  });
};

export { sendEmail, sendContactNotification, sendLeadNotification };