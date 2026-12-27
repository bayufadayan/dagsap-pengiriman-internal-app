import nodemailer from 'nodemailer';

/**
 * Utility untuk mengirim email menggunakan Nodemailer.
 *
 * @param {Object} options - Objek konfigurasi pengiriman email.
 * @param {string} options.email - Alamat email penerima.
 * @param {string} options.subject - Subjek/judul email.
 * @param {string} options.message - Format isi email dalam bentuk HTML.
 * @returns {Promise<void>}
 */
export const sendMail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_EMAIL}>`,
    to: options.email,
    ...(options.cc?.length && { cc: options.cc }),
    subject: options.subject,
    html: options.message,
  };

  return transporter.sendMail(mailOptions);
};
