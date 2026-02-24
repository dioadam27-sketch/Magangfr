import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { Button } from './Button';
import { CameraModal } from './CameraModal';
import { getFaceDescriptor } from '../services/faceApiService';
import { getUserByNIM, registerUser, saveAdminSession } from '../services/storageService';
import { LayoutGrid, User, Hash, BookOpen, Camera, CheckCircle, AlertCircle, LogIn, UserPlus, Lock, Key } from 'lucide-react';

interface LoginFormProps {
  onLogin: (user: UserProfile | null, isAdmin: boolean) => void;
  isLoading?: boolean;
}

type AuthMode = 'LOGIN' | 'REGISTER' | 'ADMIN';

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin, isLoading }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const nimInputRef = useRef<HTMLInputElement>(null);
  const adminPassRef = useRef<HTMLInputElement>(null);
  
  // Form States
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  
  // UI States
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isProcessingFace, setIsProcessingFace] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localLoading, setLocalLoading] = useState(false);

  const loading = isLoading || localLoading;

  useEffect(() => {
    if (mode === 'LOGIN' && nimInputRef.current) {
      nimInputRef.current.focus();
    } else if (mode === 'ADMIN' && adminPassRef.current) {
      adminPassRef.current.focus();
    }
  }, [mode]);

  const resetForm = () => {
    setName('');
    setNim('');
    setProdi('');
    setAdminPass('');
    setReferenceImage(null);
    setFaceDescriptor(null);
    setError(null);
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    resetForm();
  };

  const handleCaptureReference = async (img: string) => {
    setIsProcessingFace(true);
    setError(null);
    try {
      const descriptor = await getFaceDescriptor(img);
      if (descriptor) {
        setFaceDescriptor(Array.from(descriptor));
        setReferenceImage(img);
        setIsCameraOpen(false);
      } else {
        setError("Wajah tidak terdeteksi! Pastikan wajah terlihat jelas.");
      }
    } catch (err) {
      console.error(err);
      setError("Gagal memproses wajah.");
    } finally {
      setIsProcessingFace(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name && nim && prodi && referenceImage && faceDescriptor) {
      setLocalLoading(true);
      setError(null);
      try {
        const user: UserProfile = {
          name: name.trim(),
          nim: nim.trim(),
          department: prodi,
          role: 'Mahasiswa Magang',
          avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=0F3B7F&color=FFC600`, // UNAIR Colors for avatar
          referenceImage: referenceImage,
          faceDescriptor: faceDescriptor 
        };
        await registerUser(user);
        onLogin(user, false);
      } catch (err: any) {
        setError(err.message || "Registrasi Gagal");
      } finally {
        setLocalLoading(false);
      }
    } else if (!referenceImage) {
      setError("Harap ambil foto wajah untuk registrasi presensi.");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nim) {
      setLocalLoading(true);
      setError(null);
      try {
        const cleanNim = nim.trim();
        const user = await getUserByNIM(cleanNim);
        onLogin(user, false);
      } catch (err: any) {
        setError(err.message || "Login Gagal. Pastikan NIM terdaftar.");
      } finally {
        setLocalLoading(false);
      }
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPass === '112233') {
      saveAdminSession();
      onLogin(null, true);
    } else {
      setError("Password Admin Salah!");
    }
  };

  // Shared class for high contrast inputs
  const inputClassName = "focus:ring-2 focus:ring-[#0F3B7F] focus:border-[#0F3B7F] block w-full pl-10 py-3 sm:text-sm border-gray-300 rounded-lg border bg-white text-gray-900 font-medium placeholder-gray-500 transition-all outline-none shadow-sm relative z-10";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorative Element Fixed */}
      <div className="absolute top-0 left-0 w-full h-2 bg-[#FFC600] z-20"></div>
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#0F3B7F] z-0 skew-y-3 origin-top-left transform -translate-y-24 shadow-2xl"></div>

      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-2xl border-t-4 border-[#FFC600] z-10 relative">
        <div className="text-center">
          <div className="mx-auto h-24 w-auto bg-white p-2 rounded-xl flex items-center justify-center shadow-md ring-4 ring-white mb-6">
             <img 
               src="https://pkkii.pendidikan.unair.ac.id/website/logo.jpeg" 
               alt="Logo Direktorat Pendidikan"
               className="h-full w-full object-contain"
             />
          </div>
          <h2 className="mt-4 text-3xl font-black text-[#0F3B7F] tracking-tight">
            {mode === 'ADMIN' ? 'Login Administrator' : 'Direktorat Pendidikan'}
          </h2>
          <p className="mt-2 text-sm text-gray-500 font-medium">
            {mode === 'ADMIN' ? 'Panel Kontrol Pusat' : 'Sistem Presensi dan Logbook Mahasiswa Magang'}
          </p>
        </div>

        {mode !== 'ADMIN' && (
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => handleModeChange('LOGIN')}
              className={`flex-1 flex items-center justify-center py-2 text-sm font-bold rounded-md transition-all duration-200 ${
                mode === 'LOGIN' ? 'bg-white text-[#0F3B7F] shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <LogIn className="w-4 h-4 mr-2" />
              Masuk
            </button>
            <button
              onClick={() => handleModeChange('REGISTER')}
              className={`flex-1 flex items-center justify-center py-2 text-sm font-bold rounded-md transition-all duration-200 ${
                mode === 'REGISTER' ? 'bg-white text-[#0F3B7F] shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Daftar
            </button>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-md animate-in fade-in slide-in-from-top-2">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        {mode === 'LOGIN' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
            <form className="mt-4 space-y-6" onSubmit={handleLoginSubmit}>
              <div>
                <label htmlFor="login-nim" className="block text-sm font-bold text-gray-700 mb-1">NIM</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                    <Hash className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    ref={nimInputRef}
                    id="login-nim"
                    name="nim"
                    type="text"
                    required
                    className={inputClassName}
                    placeholder="Masukkan NIM Anda"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    disabled={loading}
                    autoComplete="off"
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full py-3 text-base shadow-lg hover:shadow-xl transition-shadow"
                disabled={!nim || loading}
                isLoading={loading}
              >
                Masuk Sekarang
              </Button>
            </form>

            <div className="pt-4 border-t border-gray-100 text-center">
              <button 
                onClick={() => handleModeChange('ADMIN')}
                className="inline-flex items-center text-xs font-semibold text-[#0F3B7F] hover:text-[#0A2A5E] transition-colors hover:underline"
              >
                <Lock className="w-3.5 h-3.5 mr-1.5" />
                Masuk sebagai Administrator
              </button>
            </div>
          </div>
        )}

        {mode === 'REGISTER' && (
          <form className="mt-4 space-y-5 animate-in fade-in slide-in-from-right-4 duration-300" onSubmit={handleRegisterSubmit}>
            <div className="space-y-4">
               <div>
                  <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-1">Nama Lengkap</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      className={inputClassName}
                      placeholder="Contoh: Budi Santoso"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading}
                    />
                  </div>
               </div>

               <div>
                  <label htmlFor="nim" className="block text-sm font-bold text-gray-700 mb-1">NIM</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                      <Hash className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="nim"
                      name="nim"
                      type="text"
                      required
                      className={inputClassName}
                      placeholder="Nomor Induk Mahasiswa"
                      value={nim}
                      onChange={(e) => setNim(e.target.value)}
                      disabled={loading}
                    />
                  </div>
               </div>

               <div>
                  <label htmlFor="prodi" className="block text-sm font-bold text-gray-700 mb-1">Program Studi</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                      <BookOpen className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="prodi"
                      name="prodi"
                      type="text"
                      required
                      className={inputClassName}
                      placeholder="Contoh: Teknik Informatika"
                      value={prodi}
                      onChange={(e) => setProdi(e.target.value)}
                      disabled={loading}
                    />
                  </div>
               </div>

               <div className="pt-2">
                 <label className="block text-sm font-bold text-gray-700 mb-2">Registrasi Wajah</label>
                 {referenceImage && faceDescriptor ? (
                   <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span className="text-sm text-green-700 font-medium">Wajah Terdaftar</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => !loading && setIsCameraOpen(true)}
                        className="text-xs text-[#0F3B7F] font-bold hover:underline"
                        disabled={loading}
                      >
                        Ubah Foto
                      </button>
                   </div>
                 ) : (
                   <Button 
                     type="button" 
                     variant="secondary" 
                     className="w-full border-dashed border-2 border-[#0F3B7F]/20 bg-blue-50 hover:bg-blue-100 py-3 text-[#0F3B7F]"
                     onClick={() => setIsCameraOpen(true)}
                     disabled={loading}
                   >
                     <Camera className="w-5 h-5 mr-2" />
                     Ambil Foto Wajah
                   </Button>
                 )}
               </div>
            </div>

            <Button 
              type="submit" 
              className="w-full py-3 text-base shadow-lg"
              disabled={!faceDescriptor || loading}
              isLoading={loading}
            >
              Daftar & Masuk
            </Button>
          </form>
        )}

        {mode === 'ADMIN' && (
          <form className="mt-8 space-y-6 animate-in fade-in zoom-in-95" onSubmit={handleAdminSubmit}>
            <div>
              <label htmlFor="admin-pass" className="block text-sm font-bold text-gray-700 mb-1">Password Admin</label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-20">
                  <Key className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  ref={adminPassRef}
                  id="admin-pass"
                  type="password"
                  required
                  className={inputClassName}
                  placeholder="Masukkan Password Admin"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <Button type="submit" className="w-full py-3 text-base shadow-lg bg-[#0F3B7F] hover:bg-[#0A2A5E]">
                Login Admin
              </Button>
              <button 
                type="button" 
                onClick={() => handleModeChange('LOGIN')}
                className="text-sm text-gray-500 hover:text-[#0F3B7F] underline font-medium"
              >
                Kembali ke Login Mahasiswa
              </button>
            </div>
          </form>
        )}

        <CameraModal
          isOpen={isCameraOpen}
          onClose={() => !isProcessingFace && setIsCameraOpen(false)}
          onCapture={handleCaptureReference}
          isLoading={isProcessingFace}
          title="Foto Referensi Wajah"
        />
      </div>
    </div>
  );
};