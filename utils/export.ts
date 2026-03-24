/**
 * Utility functions for exporting data
 * Supports PDF export and Web Share API
 */

/**
 * Export data to PDF using browser print functionality
 * Creates a printable HTML document with the provided data
 */
export function exportToPDF(
  data: any[],
  title: string,
  columns: { key: string; label: string }[]
): void {
  // Create HTML content for the PDF
  const tableRows = data.map((item) =>
    columns
      .map((col) => `<td style="padding: 8px; border: 1px solid #ddd;">${item[col.key] || '-'}</td>`)
      .join('')
  ).join('')

  const tableHeaders = columns
    .map((col) => `<th style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; font-weight: bold;">${col.label}</th>`)
    .join('')

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #333; margin-bottom: 10px; }
        .date { color: #666; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 8px; border: 1px solid #ddd; text-align: left; }
        th { background: #f5f5f5; }
        .footer { margin-top: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <p class="date">Dicetak pada: ${new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}</p>
      <table>
        <thead>
          <tr>${tableHeaders}</tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
      <div class="footer">
        Kirim Cepat - Aplikasi Pengiriman
      </div>
      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `

  // Create and open print window
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()
  }
}

/**
 * Export delivery history to PDF
 */
export function exportDeliveryHistory(jobs: any[]): void {
  const columns = [
    { key: 'trackingCode', label: 'No. Resi' },
    { key: 'senderName', label: 'Pengirim' },
    { key: 'receiverName', label: 'Penerima' },
    { key: 'destinationAddress', label: 'Alamat Tujuan' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Tanggal' },
  ]

  const formattedData = jobs.map((job) => ({
    trackingCode: job.trackingCode,
    senderName: job.senderName,
    receiverName: job.receiverName,
    destinationAddress: job.destinationAddress,
    status: job.status === 'TERKIRIM' ? 'Berhasil' : 'Gagal',
    createdAt: new Date(job.createdAt).toLocaleDateString('id-ID'),
  }))

  exportToPDF(formattedData, 'Riwayat Pengiriman', columns)
}

/**
 * Check if Web Share API is available
 */
export function isWebShareSupported(): boolean {
  return typeof navigator !== 'undefined' && 'share' in navigator
}

/**
 * Share content using Web Share API if available
 * Falls back to clipboard copy if not supported
 */
export async function shareContent(
  title: string,
  text: string,
  url?: string
): Promise<boolean> {
  // Check if Web Share API is supported
  if (isWebShareSupported()) {
    try {
      await navigator.share({
        title,
        text,
        url: url || window.location.href,
      })
      return true
    } catch (error) {
      // User cancelled or error occurred
      console.log('Share cancelled or failed:', error)
      return false
    }
  }

  // Fallback: Copy to clipboard
  return copyToClipboard(`${title}\n${text}${url ? `\n${url}` : ''}`)
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    return false
  }
}

/**
 * Share delivery history as text
 */
export async function shareDeliveryHistory(jobs: any[]): Promise<boolean> {
  const summary = jobs
    .slice(0, 5)
    .map((job, index) => `${index + 1}. ${job.trackingCode} - ${job.receiverName} (${job.status === 'TERKIRIM' ? 'Berhasil' : 'Gagal'})`)
    .join('\n')

  const text = `Riwayat Pengiriman Kirim Cepat

Total: ${jobs.length} pengiriman

${summary}

${jobs.length > 5 ? `...dan ${jobs.length - 5} pengiriman lainnya` : ''}

Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`

  return shareContent('Riwayat Pengiriman Kirim Cepat', text)
}

/**
 * Generate shareable text for a single delivery
 */
export function generateDeliveryShareText(job: any): string {
  return `Pengiriman ${job.trackingCode}

Dari: ${job.senderName}
Ke: ${job.receiverName}
Alamat: ${job.destinationAddress}
Status: ${job.status === 'TERKIRIM' ? 'Berhasil' : job.status === 'GAGAL' ? 'Gagal' : job.status}

Lacak: ${window.location.origin}/track/${job.trackingCode}

#KirimCepat`
}
