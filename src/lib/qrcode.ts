import QRCode from 'qrcode';

// Generate QR code data URL
export async function generateQRCode(
  reportId: string,
  baseUrl: string = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
): Promise<string> {
  const reportUrl = `${baseUrl}/reports/view/${reportId}`;
  
  try {
    // Generate QR code as data URL (base64 image)
    const dataUrl = await QRCode.toDataURL(reportUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H', // High error correction for better scanning
    });
    
    return dataUrl;
  } catch (error) {
    console.error('QR code generation error:', error);
    throw error;
  }
}

// Generate QR code for PDF embedding (smaller size)
export async function generatePDFQRCode(
  reportId: string,
  baseUrl: string = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
): Promise<string> {
  const reportUrl = `${baseUrl}/reports/view/${reportId}`;
  
  try {
    // Generate smaller QR code for PDF
    const dataUrl = await QRCode.toDataURL(reportUrl, {
      width: 100,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    });
    
    return dataUrl;
  } catch (error) {
    console.error('PDF QR code generation error:', error);
    throw error;
  }
}

// Generate QR code URL (plain text for testing)
export function getReportViewUrl(
  reportId: string,
  baseUrl: string = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
): string {
  return `${baseUrl}/reports/view/${reportId}`;
}
