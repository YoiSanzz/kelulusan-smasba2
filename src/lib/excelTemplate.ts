import * as XLSX from 'xlsx';

export function generateTemplate() {
  const data = [
    ['NAMA SISWA', 'NISN', 'TANGGAL LAHIR (DD/MM/YYYY)', 'STATUS KELULUSAN', 'LINK SURAT KELULUSAN'],
    ['BUDI SANTOSO', '1234567890', '15/05/2008', 'LULUS', 'https://drive.google.com/file/d/1...'],
    ['SITI AMINAH', '0987654321', '22/10/2008', 'LULUS', 'https://drive.google.com/file/d/2...'],
    ['JOKO TINGKIR', '1122334455', '01/01/2008', 'TIDAK LULUS', 'https://drive.google.com/file/d/3...']
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template Kelulusan');
  
  // Write the file
  XLSX.writeFile(wb, 'Template_Kelulusan_SMA_Budi_Agung.xlsx');
}
