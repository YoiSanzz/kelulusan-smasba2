import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserCog, Trash2, RefreshCcw, FileText, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { collection, getDocs, updateDoc, doc, query, orderBy, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';

export const StudentManager: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingNote, setEditingNote] = useState<{ nisn: string, note: string } | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<{ nisn: string, name: string } | null>(null);

  const [isAddingManual, setIsAddingManual] = useState(false);
  const [newStudent, setNewStudent] = useState({
    nisn: '',
    name: '',
    status: 'LULUS',
    driveLink: '',
    birthDate: '',
    parentName: '',
    note: ''
  });

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.nisn || !newStudent.name) {
      toast.error("NISN dan Nama wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const gradRef = doc(db, 'graduations', newStudent.nisn);
      await setDoc(gradRef, {
        ...newStudent,
        status: newStudent.status.toUpperCase(),
        updatedAt: new Date().toISOString()
      });
      
      toast.success(`Berhasil menambahkan siswa: ${newStudent.name}`);
      setIsAddingManual(false);
      setNewStudent({
        nisn: '',
        name: '',
        status: 'LULUS',
        driveLink: '',
        birthDate: '',
        parentName: '',
        note: ''
      });
      fetchStudents();
    } catch (error: any) {
      toast.error("Gagal menambah data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'graduations'), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setStudents(data);
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Gagal mengambil data siswa.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleUpdateNote = async () => {
    if (!editingNote) return;
    try {
      const gradRef = doc(db, 'graduations', editingNote.nisn);
      await updateDoc(gradRef, { 
        note: editingNote.note,
        updatedAt: new Date().toISOString()
      });
      toast.success("Keterangan siswa diperbarui.");
      setEditingNote(null);
      fetchStudents();
    } catch (error) {
      toast.error("Gagal memperbarui keterangan.");
    }
  };

  const handleDelete = async (nisn: string) => {
    if (!deletingStudent) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'graduations', nisn));
      toast.success(`Data siswa ${deletingStudent.name} berhasil dihapus.`);
      setDeletingStudent(null);
      fetchStudents();
    } catch (error) {
      toast.error("Gagal menghapus data. Periksa koneksi atau izin database.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (nisn: string, currentStatus: string) => {
    const newStatus = currentStatus === 'LULUS' ? 'TIDAK LULUS' : 'LULUS';
    try {
      const gradRef = doc(db, 'graduations', nisn);
      await updateDoc(gradRef, { 
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      fetchStudents();
      toast.success(`Status ${nisn} diubah menjadi ${newStatus}`);
    } catch (error) {
      toast.error("Gagal memperbarui status.");
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase tracking-wider text-sm">
          <UserCog className="w-5 h-5 text-blue-600" />
          Manajemen Data Siswa
        </h3>
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsAddingManual(true)}
            className="rounded-lg font-black bg-blue-600 hover:bg-blue-700 text-white text-[10px] tracking-widest uppercase h-9 px-4 shadow-lg shadow-blue-100"
          >
            <UserPlus className="w-3.5 h-3.5 mr-2" />
            Tambah Siswa
          </Button>
          <Button variant="outline" size="sm" onClick={fetchStudents} className="rounded-lg font-bold border-slate-200 text-[10px] tracking-widest uppercase h-9">REFRESH DATA</Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-slate-100 hover:bg-transparent">
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Nama Lengkap</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">NISN</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12 text-center">Status</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12">Keterangan</TableHead>
              <TableHead className="font-black text-slate-400 text-[10px] uppercase tracking-widest px-6 h-12 text-right">Manajemen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-400 font-medium italic">
                  {loading ? "MENYINGKRONKAN DATA..." : "BELUM ADA DATA SISWA TERSEDIA."}
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-800 text-sm tracking-tight">{student.name || '-'}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">{student.parentName || 'DATA ORANG TUA KOSONG'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-slate-500 px-6 py-4 text-xs font-bold">{student.nisn || '-'}</TableCell>
                  <TableCell className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleToggleStatus(student.nisn, student.status)}
                      className={`group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider transition-all active:scale-90 ${
                        student.status === 'LULUS' 
                          ? 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200' 
                          : 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                      }`}
                      title="Klik untuk ubah status"
                    >
                      {student.status || 'TIDAK ADA STATUS'}
                      <RefreshCcw className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </TableCell>
                  <TableCell className="px-6 py-4 max-w-[200px]">
                    <p className="text-[11px] text-slate-500 truncate font-medium">
                      {student.note || <span className="text-slate-300 italic">Tidak ada catatan khusus</span>}
                    </p>
                  </TableCell>
                  <TableCell className="text-right px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingNote({ nisn: student.nisn, note: student.note || '' })}
                        className="h-9 w-9 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 border-slate-200 rounded-xl"
                        title="Edit Catatan Personal"
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeletingStudent({ nisn: student.nisn, name: student.name })}
                        className="h-9 w-9 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 border-slate-200 rounded-xl"
                        title="Hapus Data Siswa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal Input Manual */}
      {isAddingManual && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Input Data Siswa Manual</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Tambahkan entitas siswa ke database</p>
              </div>
              <button 
                onClick={() => setIsAddingManual(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddManual} className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Nomor NISN (ID Utama)</label>
                  <input 
                    type="text"
                    required
                    value={newStudent.nisn}
                    onChange={e => setNewStudent({...newStudent, nisn: e.target.value})}
                    placeholder="Contoh: 0012345678"
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Nama Lengkap Siswa</label>
                  <input 
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                    placeholder="Nama sesuai ijazah"
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Status Kelulusan</label>
                  <select 
                    value={newStudent.status}
                    onChange={e => setNewStudent({...newStudent, status: e.target.value})}
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none"
                  >
                    <option value="LULUS">LULUS</option>
                    <option value="TIDAK LULUS">TIDAK LULUS</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Tanggal Lahir</label>
                  <input 
                    type="text"
                    value={newStudent.birthDate}
                    onChange={e => setNewStudent({...newStudent, birthDate: e.target.value})}
                    placeholder="Contoh: Medan, 12 Mei 2006"
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Nama Orang Tua / Wali</label>
                  <input 
                    type="text"
                    value={newStudent.parentName}
                    onChange={e => setNewStudent({...newStudent, parentName: e.target.value})}
                    placeholder="Nama Orang Tua"
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Link Surat (Google Drive)</label>
                  <input 
                    type="url"
                    value={newStudent.driveLink}
                    onChange={e => setNewStudent({...newStudent, driveLink: e.target.value})}
                    placeholder="https://drive.google.com/..."
                    className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200 px-4 font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>
              </div>
              
              <div className="mt-6 space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Catatan Tambahan / Nilai</label>
                <textarea 
                  value={newStudent.note}
                  onChange={e => setNewStudent({...newStudent, note: e.target.value})}
                  placeholder="Opsional: Misal info pengambilan ijazah..."
                  className="w-full h-24 rounded-xl bg-slate-50 border border-slate-200 p-4 font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none"
                />
              </div>

              <div className="mt-8 flex gap-3">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddingManual(false)}
                  className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs border-slate-200"
                >
                  Batal
                </Button>
                <Button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs bg-slate-900 hover:bg-black text-white shadow-xl"
                >
                  {loading ? "Menyimpan..." : "Simpan Data Siswa"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal Deletion Confirmation */}
      {deletingStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl overflow-hidden text-center"
          >
            <div className="p-10">
              <div className="w-20 h-20 bg-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-10 h-10 text-red-600" />
              </div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Hapus Data?</h3>
              <p className="text-xs font-medium text-slate-500 leading-relaxed">
                Anda akan menghapus data <span className="font-bold text-slate-900">{deletingStudent.name}</span> ({deletingStudent.nisn}) secara permanen. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="p-8 bg-slate-50 flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setDeletingStudent(null)}
                className="flex-1 rounded-xl h-14 font-bold uppercase tracking-widest text-[10px] border-slate-200"
              >
                Batal
              </Button>
              <Button 
                onClick={() => handleDelete(deletingStudent.nisn)}
                disabled={loading}
                className="flex-1 rounded-xl h-14 font-black uppercase tracking-widest text-[10px] bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-100"
              >
                {loading ? "MENGHAPUS..." : "YA, HAPUS"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal Edit Note */}
      {editingNote && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Edit Keterangan Personal</h3>
              <p className="text-xs font-medium text-slate-500">NISN: {editingNote.nisn}</p>
            </div>
            <div className="p-8">
              <textarea
                value={editingNote.note}
                onChange={(e) => setEditingNote({ ...editingNote, note: e.target.value })}
                className="w-full rounded-2xl bg-slate-50 border-slate-200 p-4 font-medium text-sm focus:ring-2 focus:ring-blue-500 min-h-[150px]"
                placeholder="Misal: Harap hubungi Tata Usaha untuk info lebih lanjut..."
              />
            </div>
            <div className="p-8 bg-slate-50 flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => setEditingNote(null)}
                className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-[10px]"
              >
                Batal
              </Button>
              <Button 
                onClick={handleUpdateNote}
                className="flex-1 rounded-xl h-12 font-black uppercase tracking-widest text-[10px] bg-blue-600 hover:bg-blue-700"
              >
                Simpan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
