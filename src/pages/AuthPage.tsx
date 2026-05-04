import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, LogIn, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const AuthPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<any>(null);
  const { loginAsStudent } = useAuth();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const configDoc = await getDoc(doc(db, 'configs', 'general'));
        if (configDoc.exists()) {
          setConfig(configDoc.data());
        } else {
          // Fallback if config not initialized
          setConfig({
            announcementTitle: 'Sistem Informasi Kelulusan',
            statusActive: true,
            countdownDate: ''
          });
        }
      } catch (err: any) {
        console.error("Firebase AuthPage Error:", err);
        if (err.message?.includes('Quota exceeded')) {
          toast.error("Kuota harian database habis. Silakan coba lagi besok.");
        } else {
          toast.error("Gagal terhubung ke database. Cek koneksi internet Anda.");
        }
      }
    };
    fetchConfig();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const nisnInput = loginEmail.trim();
      
      const gradDoc = await getDoc(doc(db, 'graduations', nisnInput));
      if (!gradDoc.exists()) {
        toast.error("Data NISN tidak ditemukan.");
        setLoading(false);
        return;
      }

      const studentData = gradDoc.data();
      loginAsStudent(nisnInput, studentData);
      toast.success("Berhasil masuk!");
    } catch (error: any) {
      console.error(error);
      toast.error("Masuk gagal: Data tidak dapat diakses.");
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Animated Background Decorations */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
          x: [0, 50, 0],
          y: [0, -50, 0]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-20 -left-20 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, -90, 0],
          x: [0, -50, 0],
          y: [0, 50, 0]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-20 -right-20 w-80 h-80 bg-yellow-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
      />
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md relative z-10"
      >
        <motion.div variants={itemVariants} className="text-center mb-10 flex flex-col items-center">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="bg-white p-3 rounded-full shadow-lg mb-4 border-2 border-yellow-400 overflow-hidden w-24 h-24 flex items-center justify-center"
          >
            {config?.logoUrl ? (
              <img src={config.logoUrl} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <GraduationCap className="w-12 h-12 text-blue-600" />
            )}
          </motion.div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            {config?.appName || "HASIL KELULUSAN"}
          </h1>
          <p className="text-slate-500 mt-1 font-bold text-[10px] uppercase tracking-[0.3em] leading-relaxed">
            Sistem Informasi Kelulusan Digital
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="card-sleek overflow-hidden border-0 shadow-2xl shadow-blue-100/50 rounded-[2.5rem]">
            <CardHeader className="pb-4 text-center pt-10">
              <CardTitle className="text-2xl font-black text-slate-800 uppercase tracking-tight">Cek Status Siswa</CardTitle>
              <CardDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mt-1">
                Silahkan masukkan NISN Anda
              </CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-10">
              <form onSubmit={handleLogin} className="space-y-6">
                <motion.div variants={itemVariants} className="space-y-3">
                  <Label htmlFor="nisn" className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Nomor NISN Siswa</Label>
                  <div className="relative group">
                    <Input 
                      id="nisn" 
                      placeholder="Masukkan 10 Digit NISN" 
                      className="bg-slate-50 border-slate-200 rounded-2xl h-14 px-6 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 font-bold transition-all placeholder:text-slate-300" 
                      value={loginEmail} 
                      onChange={e => setLoginEmail(e.target.value)} 
                      required 
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors">
                      <LogIn className="w-5 h-5" />
                    </div>
                  </div>
                </motion.div>
                
                <motion.div variants={itemVariants} className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 rounded-3xl border border-blue-100 flex gap-4 text-[11px] leading-relaxed text-blue-800 font-bold shadow-sm">
                  <div className="bg-blue-600 text-white rounded-xl p-2 flex-shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <p>Hanya gunakan NISN resmi yang terdaftar di sekolah untuk melihat hasil ujian akhir Anda.</p>
                </motion.div>

                <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-8 rounded-2xl shadow-xl shadow-blue-200 transition-all gap-3 h-auto text-xs uppercase tracking-widest" 
                    disabled={loading}
                  >
                    {loading ? (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <LogIn className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <LogIn className="w-5 h-5" />
                    )}
                    {loading ? "MENCARI DATA..." : "LIHAT HASIL KELULUSAN"}
                  </Button>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVariants} className="text-center text-slate-400 text-[10px] mt-10 font-bold uppercase tracking-widest">
          &copy; {new Date().getFullYear()} {config?.appName || "SMA SWASTA BUDI AGUNG MEDAN"}.
          <div className="mt-1 opacity-50">DIGITAL GRADUATION SYSTEM V2.0</div>
        </motion.div>
      </motion.div>
    </div>
  );
};

