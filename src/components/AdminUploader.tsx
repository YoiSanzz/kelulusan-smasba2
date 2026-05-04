import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import * as XLSX from 'xlsx';
import { Upload, Download, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { writeBatch, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const AdminUploader: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setIsSuccess(false);
      setProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Silahkan pilih file terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    setIsSuccess(false);
    setProgress(5);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("Gagal membaca file.");
        
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(sheet);

        if (json.length === 0) {
          toast.error("File excel kosong atau tidak valid.");
          setIsLoading(false);
          return;
        }

        setProgress(20);

        const items = json.map((row: any) => ({
          nisn: String(row['NISN'] || '').trim(),
          name: row['NAMA SISWA'] || 'SISWA TANPA NAMA',
          status: (row['STATUS KELULUSAN'] || row['KETERANGAN'] || 'LULUS').toUpperCase(),
          driveLink: row['LINK SURAT KELULUSAN'] || '',
          birthDate: row['TANGGAL LAHIR'] || '',
          parentName: row['NAMA ORANG TUA'] || '',
          note: row['CATATAN'] || '',
          updatedAt: new Date().toISOString()
        })).filter(item => item.nisn !== '');

        // Firestore Batch Write
        const batchSize = 500;
        for (let i = 0; i < items.length; i += batchSize) {
          const batch = writeBatch(db);
          const chunk = items.slice(i, i + batchSize);
          
          chunk.forEach(item => {
            const gradRef = doc(db, 'graduations', item.nisn);
            batch.set(gradRef, item);
          });

          await batch.commit();
          const currentProgress = Math.min(20 + Math.floor(((i + chunk.length) / items.length) * 80), 100);
          setProgress(currentProgress);
        }

        toast.success(`Berhasil mengunggah ${items.length} data siswa!`);
        setIsSuccess(true);
        setFile(null);
      } catch (error: any) {
        console.error(error);
        toast.error("Gagal memproses file: " + error.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
      toast.error("Gagal membaca file dari penyimpanan.");
      setIsLoading(false);
    };
    reader.readAsArrayBuffer(file);
  };

  const downloadTemplate = () => {
    const data = [
      ['NAMA SISWA', 'NISN', 'TANGGAL LAHIR', 'NAMA ORANG TUA', 'STATUS KELULUSAN', 'LINK SURAT KELULUSAN'],
      ['BUDI SANTOSO', '1234567890', 'MEDAN, 01 JANUARI 2005', 'SANTOSO BUKANNYA', 'LULUS', 'https://drive.google.com/file/d/1...'],
      ['SITI AMINAH', '0987654321', 'MEDAN, 15 MEI 2005', 'AMIRUDDIN', 'TIDAK LULUS', ''],
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Template_Kelulusan.xlsx');
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm overflow-hidden border border-slate-200">
      <div className="p-8 md:p-12">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-blue-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Upload className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">UNGGAH DATA KELULUSAN</h2>
          <p className="text-slate-500 font-medium mt-2 mb-10">Unggah file Excel berisi data NISN, Nama, dan Status Kelulusan.</p>

          <div className="space-y-6 text-left">
            <div className={`relative border-2 border-dashed rounded-[2rem] p-10 transition-all ${file ? 'border-blue-400 bg-blue-50/30' : 'border-slate-200 hover:border-blue-400 bg-slate-50/50'}`}>
              <Input 
                type="file" 
                accept=".xlsx, .xls" 
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isLoading}
              />
              <div className="flex flex-col items-center justify-center text-center">
                {file ? (
                  <>
                    <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
                    <span className="text-sm font-black text-slate-700 truncate max-w-xs">{file.name}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">File Terpilih</span>
                  </>
                ) : (
                  <>
                    <Download className="w-12 h-12 text-slate-300 mb-3" />
                    <span className="text-sm font-bold text-slate-400">Klik atau seret file ke sini</span>
                    <span className="text-[10px] uppercase font-black text-slate-300 mt-2 tracking-widest">Format: .XLSX / .XLS</span>
                  </>
                )}
              </div>
            </div>

            {isLoading && (
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-blue-600">
                  <span>Memproses Data...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-300 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.3)]" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {file && !isLoading && (
              <Button 
                onClick={handleUpload}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black h-16 rounded-2xl shadow-xl shadow-blue-100 uppercase tracking-widest text-sm transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                PROSES UNGGAH DATA (OKE)
                <CheckCircle className="w-5 h-5" />
              </Button>
            )}

            {isSuccess && (
              <div className="bg-green-50 border border-green-100 p-4 rounded-2xl flex items-center gap-3 text-green-700">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-xs font-bold">Data berhasil diunggah! Siswa sekarang dapat melihat hasil kelulusan.</p>
              </div>
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3 text-left">
              <AlertCircle className="w-10 h-10 text-orange-400" />
              <div>
                <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest">Penting</p>
                <p className="text-xs font-bold text-slate-600 max-w-xs">Pastikan kolom Excel berisi NISN, NAMA SISWA, TANGGAL LAHIR, dan NAMA ORANG TUA.</p>
              </div>
            </div>
            <Button variant="outline" onClick={downloadTemplate} className="rounded-xl border-slate-200 font-bold text-slate-600 h-11 px-6">
              UNDUH TEMPLATE
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
