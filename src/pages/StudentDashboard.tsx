import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Countdown } from '@/components/Countdown';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { LogOut, GraduationCap, Download, User, AlertTriangle, CheckCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'sonner';

export const Dashboard: React.FC = () => {
  const { user, studentData, role, logout } = useAuth();
  const [graduData, setGraduData] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch config
        const configDoc = await getDoc(doc(db, 'configs', 'general'));
        if (configDoc.exists()) {
          const conf = configDoc.data();
          setConfig(conf);
          
          if (conf.countdownDate) {
            const now = new Date().getTime();
            const target = new Date(conf.countdownDate).getTime();
            setIsTimeUp(now >= target);
          } else {
            setIsTimeUp(true);
          }
        } else {
          // Fallback if config not initialized
          setConfig({
            appName: 'SMA Swasta Budi Agung Medan',
            announcementTitle: 'PENGUMUMAN KELULUSAN',
            statusActive: true
          });
          setIsTimeUp(true);
        }

        // Fetch graduation data from Firestore
        const nisn = role === 'student' ? studentData?.nisn : null;
        if (nisn) {
          const gradDoc = await getDoc(doc(db, 'graduations', nisn));
          if (gradDoc.exists()) {
            setGraduData(gradDoc.data());
          }
        }
      } catch (e: any) {
        console.error("Dashboard Fetch Error:", e);
        if (e.message?.includes('Quota exceeded')) {
          toast.error("Batas kuota database tercapai. Beberapa data mungkin tidak muncul.");
        }
      } finally {
        setIsFetching(false);
      }
    };
    fetchData();
  }, [user, studentData, role]);

  if (isFetching) return <div className="h-screen flex items-center justify-center font-bold text-blue-600">MEMUAT...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b px-4 py-3 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          {config?.logoUrl ? (
            <img src={config.logoUrl} alt="Logo" className="h-10 object-contain" />
          ) : (
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
          )}
          <span className="font-bold text-gray-800 hidden md:block">{config?.appName || "SMA Swasta Budi Agung Medan"}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end mr-2">
            <span className="text-sm font-bold text-gray-700">{studentData?.displayName || user?.displayName}</span>
            <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{role}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => logout()} className="text-red-500 hover:bg-red-50">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8 max-w-5xl">
        {/* Countdown Section */}
        {!isTimeUp && config?.countdownDate && (
          <div className="mb-12">
            <motion.div 
               initial={{ y: -20, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               className="bg-hero-gradient rounded-[2rem] p-8 md:p-12 text-white shadow-2xl shadow-blue-200 relative overflow-hidden"
            >
              <div className="absolute -right-16 -bottom-16 opacity-10">
                <GraduationCap className="w-64 h-64" />
              </div>
              <div className="relative z-10 text-center md:text-left max-w-2xl">
                <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight leading-tight">PENGUMUMAN KELULUSAN</h2>
                <p className="text-blue-100 mb-10 font-medium text-sm md:text-lg opacity-90 leading-relaxed">
                  Selamat berjuang para siswa kelas XII. Silahkan pantau hitung mundur di bawah untuk mengakses status kelulusan Anda.
                </p>
                <div className="flex justify-center md:justify-start">
                  <Countdown targetDate={config.countdownDate} onComplete={() => setIsTimeUp(true)} />
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Results Section */}
        {isTimeUp ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-8"
          >
            {config?.customMessage && (
              <div className="bg-blue-50 border-2 border-blue-100 p-8 rounded-[2rem] text-center shadow-lg shadow-blue-50/50">
                <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600 shadow-sm">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-2">Informasi Penting</h4>
                <div className="text-blue-900 font-bold text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                  {config.customMessage}
                </div>
              </div>
            )}

            {graduData ? (
              <Card className={`border-0 overflow-hidden shadow-2xl rounded-[2rem] ${graduData.status === 'LULUS' ? 'shadow-green-100' : 'shadow-red-100'}`}>
                <div className={`${graduData.status === 'LULUS' ? 'bg-green-600' : 'bg-red-600'} text-white p-8 text-center`}>
                  <h2 className="text-4xl font-black uppercase tracking-tighter mb-1">HASIL KELULUSAN</h2>
                  <p className="opacity-80 font-bold text-sm tracking-widest uppercase">{config?.appName || "SMA SWASTA BUDI AGUNG MEDAN"}</p>
                </div>
                <CardContent className="p-8 md:p-12 space-y-10">
                  {/* Message Section */}
                  {(graduData.status === 'LULUS' && config?.successMessage) && (
                    <div className="bg-green-50 border-2 border-green-100 p-8 rounded-3xl text-green-900 text-sm md:text-base font-bold flex items-start gap-4">
                      <div className="bg-green-600 text-white rounded-xl p-2 mt-0.5 shadow-lg shadow-green-200">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black uppercase text-green-500 tracking-widest mb-1">Informasi Kelulusan</p>
                        <p className="leading-relaxed whitespace-pre-wrap">{config.successMessage}</p>
                      </div>
                    </div>
                  )}

                  {graduData.note && (
                    <div className="bg-slate-50 border-2 border-slate-200 p-8 rounded-3xl text-slate-800 text-sm md:text-base font-bold flex items-start gap-4">
                      <div className="bg-slate-800 text-white rounded-xl p-2 mt-0.5 shadow-lg shadow-slate-200">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Catatan Personal Siswa</p>
                        <p className="leading-relaxed italic whitespace-pre-wrap">"{graduData.note}"</p>
                      </div>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                      <div className="space-y-1">
                        <Label className="text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">Nama Lengkap Siswa</Label>
                        <p className="text-2xl font-black text-slate-800">{graduData.name}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">Nomor NISN</Label>
                          <p className="text-lg font-bold text-slate-700 font-mono tracking-tighter">{graduData.nisn}</p>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">Tgl Lahir</Label>
                          <p className="text-lg font-bold text-slate-700">{graduData.birthDate}</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">Nama Orang Tua / Wali</Label>
                        <p className="text-lg font-bold text-slate-700 uppercase">{graduData.parentName || '-'}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                      <span className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Keputusan Akhir:</span>
                      <div className={`text-6xl font-black mb-6 tracking-tighter ${graduData.status === 'LULUS' ? 'text-green-600' : 'text-red-600'}`}>
                        {graduData.status}
                      </div>
                      
                      {graduData.driveLink && (
                        <a 
                          href={graduData.driveLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={cn(
                            buttonVariants({ variant: "default" }),
                            "w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-7 rounded-xl shadow-xl shadow-blue-100 transition-all active:scale-[0.98] gap-3 flex items-center justify-center h-auto"
                          )}
                        >
                          <Download className="w-5 h-5" />
                          UNDUH SURAT KELULUSAN
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-24 bg-white rounded-[2rem] shadow-sm border-2 border-dashed border-slate-200">
                <div className="w-20 h-20 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-6 text-yellow-500">
                  <AlertTriangle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Data Belum Tersedia</h3>
                <p className="text-slate-500 mt-2 font-medium max-w-sm mx-auto">
                  Data kelulusan untuk NISN Anda belum diunggah oleh pihak sekolah ke dalam sistem. Silahkan hubungi admin.
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="text-center py-20 px-8 bg-white/50 rounded-[2rem] border-2 border-dashed border-slate-200">
            <div className="bg-white p-5 rounded-3xl w-24 h-24 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-100 text-blue-600">
              <GraduationCap className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">STATUS MASIH DIKUNCI</h3>
            <p className="text-slate-500 mt-3 max-w-md mx-auto font-medium leading-relaxed">
              Hasil kelulusan akan ditampilkan secara otomatis tepat setelah waktu hitung mundur di atas berakhir. Tetap semangat!
            </p>
          </div>
        )}
      </main>
      
      <footer className="mt-auto py-8 text-center text-gray-400 text-sm border-t bg-white">
        &copy; 2024 {config?.appName || "SMA Swasta Budi Agung Medan"}. All rights reserved.
      </footer>
    </div>
  );
};
