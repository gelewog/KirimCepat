import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'

export interface DeliveryExport {
  'Kode Tracking': string
  'Tanggal': string
  'Nama Pengirim': string
  'Alamat Pengirim': string
  'Nama Penerima': string
  'Alamat Penerima': string
  'No. Telepon Penerima': string
  'Nama Kurir': string
  'Jenis Kendaraan': string
  'Plat Nomor': string
  'Nama Barang': string
  'Berat (kg)': number | string
  'Status': string
  'Biaya': number
}

export function exportToExcel(data: DeliveryExport[], filename: string = 'laporan.xlsx') {
  const worksheet = XLSX.utils.json_to_sheet(data)
  
  // Set column widths
  const columnWidths = [
    { wch: 20 }, // Kode Tracking
    { wch: 12 }, // Tanggal
    { wch: 25 }, // Nama Pengirim
    { wch: 35 }, // Alamat Pengirim
    { wch: 25 }, // Nama Penerima
    { wch: 35 }, // Alamat Penerima
    { wch: 18 }, // No. Telepon
    { wch: 20 }, // Nama Kurir
    { wch: 15 }, // Jenis Kendaraan
    { wch: 12 }, // Plat Nomor
    { wch: 20 }, // Nama Barang
    { wch: 10 }, // Berat
    { wch: 15 }, // Status
    { wch: 12 }, // Biaya
  ]
  worksheet['!cols'] = columnWidths
  
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Pengiriman')
  
  XLSX.writeFile(workbook, filename)
}

export function exportToPDF(data: DeliveryExport[], filename: string = 'laporan.pdf') {
  const doc = new jsPDF()
  
  // Title
  doc.setFontSize(18)
  doc.text('Laporan Pengiriman', 14, 22)
  
  // Date
  doc.setFontSize(10)
  doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 30)
  
  // Table headers
  const headers = [
    'Kode Tracking',
    'Tanggal',
    'Pengirim',
    'Penerima',
    'Kurir',
    'Status',
    'Biaya'
  ]
  
  // Table data
  const tableData = data.slice(0, 30).map(row => [
    row['Kode Tracking'],
    row['Tanggal'],
    row['Nama Pengirim'].substring(0, 15),
    row['Nama Penerima'].substring(0, 15),
    row['Nama Kurir'].substring(0, 15),
    row['Status'],
    `Rp ${row['Biaya'].toLocaleString('id-ID')}`
  ])
  
  // Using autoTable plugin
  ;(doc as any).autoTable({
    head: [headers],
    body: tableData,
    startY: 35,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [41, 128, 185],
    },
  })
  
  // Add summary if there's more data
  if (data.length > 30) {
    const finalY = (doc as any).lastAutoTable.finalY || 35
    doc.text(`... dan ${data.length - 30} data lainnya`, 14, finalY + 10)
  }
  
  doc.save(filename)
}

export function generateReportFilename(prefix: string, extension: string): string {
  const date = new Date().toISOString().split('T')[0]
  return `${prefix}_${date}.${extension}`
}
