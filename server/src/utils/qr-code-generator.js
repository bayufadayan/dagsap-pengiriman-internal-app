import QRCode from 'qrcode';
import fs from 'fs/promises';
import path from 'path';

export default async function generateAndSaveQRCode(code) {
  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const fileName = `qrcode-${code}.png`;
    const filePath = path.join(uploadDir, fileName);

    await QRCode.toFile(filePath, code, {
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      width: 300,
      errorCorrectionLevel: 'H',
    });

    return `${process.env.APP_URL}/uploads/${fileName}`;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Gagal membuat gambar QR Code', { cause: error });
  }
}
