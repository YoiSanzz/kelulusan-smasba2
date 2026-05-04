import React, { useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, LogIn, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const AdminLoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { loginAsAdmin } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Static credentials as requested
    if (username === 'ihsan123' && password === 'ihsan123') {
      setTimeout(() => {
        loginAsAdmin(username);
        toast.success("Selamat datang, Admin!");
        setLoading(false);
      }, 800);
    } else {
      toast.error("Username atau Password Admin salah!");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 selection:bg-blue-500/30">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-4 rotate-3">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight uppercase">Admin Panel</h1>
          <div className="h-1 w-12 bg-blue-500 mt-2 rounded-full"></div>
        </div>

        <Card className="bg-slate-800 border-slate-700 shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="pb-4 border-b border-slate-700/50">
            <CardTitle className="text-lg font-bold text-white">Administrator Login</CardTitle>
            <CardDescription className="text-slate-400 text-xs mt-1">
              Please enter your administrative credentials
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Username</Label>
                <Input 
                  id="username" 
                  placeholder="Admin Username" 
                  className="bg-slate-900 border-slate-700 text-white rounded-xl h-12 px-4 focus:ring-blue-500 font-medium placeholder:text-slate-600" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="bg-slate-900 border-slate-700 text-white rounded-xl h-12 px-4 focus:ring-blue-500 placeholder:text-slate-600" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20 flex gap-3 text-[10px] leading-relaxed text-blue-300 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-blue-400" />
                <p>Akses ini diamankan dengan validasi manual. Data disimpan di Firebase Firestore.</p>
              </div>

              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-xl shadow-lg transition-all active:scale-[0.98] h-12 mt-2" disabled={loading}>
                <LogIn className="w-4 h-4 mr-2" />
                {loading ? "AUTHENTICATING..." : "LOGIN AS ADMIN"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="mt-8 text-center flex flex-col gap-4">
            <a href="/" className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-400 transition-colors">
                &larr; Back to Student Portal
            </a>
            <p className="text-slate-600 text-[9px] font-medium uppercase tracking-[0.2em]">
              &copy; 2024 SMA SWASTA BUDI AGUNG MEDAN
            </p>
        </div>
      </motion.div>
    </div>
  );
};
