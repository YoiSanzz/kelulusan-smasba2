import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminUploader } from '@/components/AdminUploader';
import { StudentManager } from '@/components/StudentManager';
import { AdminSettings } from '@/components/AdminSettings';
import { useAuth } from '@/lib/AuthContext';
import { LayoutDashboard, Users, FileUp, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('upload');

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar for Desktop */}
      <aside className="w-72 bg-white border-r hidden md:flex flex-col sticky top-0 h-screen shadow-sm">
        <div className="p-8 border-b flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-100">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <span className="font-black text-slate-800 tracking-tight text-xl">ADMIN PANEL</span>
        </div>
        
        <div className="flex-1 p-6 space-y-4">
          <div className="mb-6 px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Administrator</p>
            <p className="text-sm font-bold text-slate-700 truncate">{user?.email}</p>
          </div>
          
          <div className="text-[10px] font-black text-slate-400 px-4 py-2 uppercase tracking-[0.2em] mb-2">Main Controls</div>
          <SidebarLink 
            icon={<FileUp className="w-4 h-4" />} 
            label="Unggah Data" 
            active={activeTab === 'upload'} 
            onClick={() => setActiveTab('upload')}
          />
          <SidebarLink 
            icon={<Users className="w-4 h-4" />} 
            label="Daftar Siswa" 
            active={activeTab === 'students'} 
            onClick={() => setActiveTab('students')}
          />
          <SidebarLink 
            icon={<Settings className="w-4 h-4" />} 
            label="Pengaturan Web" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')}
          />
        </div>

        <div className="p-6 border-t">
          <Button variant="ghost" onClick={() => logout()} className="w-full justify-start text-red-500 hover:bg-red-50 hover:text-red-600 font-bold rounded-xl h-12">
            <LogOut className="w-4 h-4 mr-2" />
            KELUAR SISTEM
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 lg:p-14">
        <header className="mb-10 flex justify-between items-center md:hidden">
           <h1 className="text-2xl font-black text-slate-800 tracking-tight">ADMIN PANEL</h1>
           <Button variant="outline" size="icon" onClick={() => logout()} className="rounded-xl h-11 w-11"><LogOut className="w-4 h-4" /></Button>
        </header>

        <div className="mb-10 hidden md:block">
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">Dashboard Kontrol</h1>
          <p className="text-slate-500 font-medium mt-1">Kelola data kelulusan dan validasi siswa SMA Budi Agung.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-slate-200/50 backdrop-blur-sm p-1.5 rounded-2xl md:w-fit grid grid-cols-3 border border-slate-200">
            <TabsTrigger value="upload" className="gap-2 font-black text-xs uppercase tracking-wider px-8 py-3 rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-100 transition-all">
              <FileUp className="w-4 h-4" /> 
              <span className="hidden lg:inline">Unggah Data</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2 font-black text-xs uppercase tracking-wider px-8 py-3 rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-100 transition-all">
              <Users className="w-4 h-4" /> 
              <span className="hidden lg:inline">Siswa</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2 font-black text-xs uppercase tracking-wider px-8 py-3 rounded-xl data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-100 transition-all">
              <Settings className="w-4 h-4" /> 
              <span className="hidden lg:inline">Pengaturan</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AdminUploader />
          </TabsContent>

          <TabsContent value="students" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StudentManager />
          </TabsContent>

          <TabsContent value="settings" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

const SidebarLink: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${active ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
  >
    {icon}
    {label}
  </div>
);
