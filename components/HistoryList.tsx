import React, { useRef } from 'react';
import { AttendanceRecord, AttendanceType } from '../types';
import { Calendar, ClipboardCheck, FileDown, Pencil, UploadCloud } from 'lucide-react';

interface HistoryListProps {
  records: AttendanceRecord[];
  onExport?: () => void;
  onEdit?: (record: AttendanceRecord) => void;
  onUpload?: (file: File, recordId: string) => void;
}

interface GroupedDay {
  dateDisplay: string;
  dateKey: string;
  clockIn?: AttendanceRecord;
  clockOut?: AttendanceRecord;
  tasks?: string;
  workFileLink?: string;
}

export const HistoryList: React.FC<HistoryListProps> = ({ records, onExport, onEdit, onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedRecordIdRef = useRef<string | null>(null);

  if (records.length === 0) {
    return null;
  }

  const handleUploadClick = (recordId: string) => {
    selectedRecordIdRef.current = recordId;
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset input
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && selectedRecordIdRef.current && onUpload) {
      onUpload(e.target.files[0], selectedRecordIdRef.current);
    }
  };

  const groupRecordsByDate = (data: AttendanceRecord[]): GroupedDay[] => {
    const groups: Record<string, GroupedDay> = {};

    data.forEach(record => {
      const date = new Date(record.timestamp);
      const dateKey = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
      const dateDisplay = date.toLocaleDateString('id-ID', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric',
        timeZone: 'Asia/Jakarta' 
      });

      if (!groups[dateKey]) {
        groups[dateKey] = { dateKey, dateDisplay };
      }

      if (record.type === AttendanceType.CLOCK_IN) {
        if (!groups[dateKey].clockIn || record.timestamp > groups[dateKey].clockIn!.timestamp) {
          groups[dateKey].clockIn = record;
        }
      } else {
        if (!groups[dateKey].clockOut || record.timestamp > groups[dateKey].clockOut!.timestamp) {
          groups[dateKey].clockOut = record;
          if (record.tasks) groups[dateKey].tasks = record.tasks;
          if (record.workFileLink) groups[dateKey].workFileLink = record.workFileLink;
        }
      }
    });

    return Object.values(groups).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  };

  const groupedDays = groupRecordsByDate(records);

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit',
      timeZone: 'Asia/Jakarta' 
    }) + ' WIB';
  };

  const isLate = (timestamp: number) => {
    const timeStr = new Date(timestamp).toLocaleTimeString('en-GB', { 
      timeZone: 'Asia/Jakarta', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours > 9 || (hours === 9 && minutes > 0);
  };

  return (
    <div className="space-y-6 mt-12 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-2 gap-4">
        <h3 className="text-xl font-bold text-[#0F3B7F] flex items-center tracking-tight">
          <Calendar className="w-5 h-5 mr-3 text-[#FFC600]" />
          Riwayat Presensi
        </h3>
        
        {onExport && (
          <button 
            onClick={onExport}
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-200 shadow-sm text-xs font-bold rounded-xl text-[#0F3B7F] bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0F3B7F] transition-all hover:shadow-md active:scale-95"
          >
            <FileDown className="w-4 h-4 mr-2" />
            Unduh Laporan PDF
          </button>
        )}
      </div>

      <div className="bg-[#FAF9F6] rounded-[24px] shadow-sm border border-[#E5E7EB]/50 overflow-hidden">
        {/* Desktop/Tablet Table Header */}
        <div className="hidden md:grid grid-cols-12 bg-white/50 border-b border-[#E5E7EB]/30 py-4 px-6 gap-4">
          <div className="col-span-3 text-[11px] font-black text-[#9CA3AF] uppercase tracking-[0.15em]">Tanggal</div>
          <div className="col-span-2 text-[11px] font-black text-[#059669] uppercase tracking-[0.15em] text-center">Masuk</div>
          <div className="col-span-2 text-[11px] font-black text-[#0F3B7F] uppercase tracking-[0.15em] text-center">Pulang</div>
          <div className="col-span-5 text-[11px] font-black text-[#D97706] uppercase tracking-[0.15em] text-right">Pekerjaan</div>
        </div>

        {/* List Content */}
        <div className="divide-y divide-[#E5E7EB]/20 bg-white/40">
          {groupedDays.map((day) => (
            <div key={day.dateKey} className="hover:bg-white transition-all duration-300">
              
              {/* Desktop Row */}
              <div className="hidden md:grid grid-cols-12 py-5 px-6 items-center gap-4">
                <div className="col-span-3">
                  <p className="text-sm font-bold text-[#374151]">{day.dateDisplay}</p>
                </div>
                
                <div className="col-span-2 text-center">
                  {day.clockIn ? (
                    <div className="flex flex-col items-center group/time relative">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-black text-[#1F2937] tracking-tight">{formatTime(day.clockIn.timestamp)}</span>
                        {onEdit && (
                          <button 
                            onClick={() => onEdit(day.clockIn!)} 
                            className="text-gray-300 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="Edit Waktu Masuk"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      {isLate(day.clockIn.timestamp) && (
                        <span className="text-[9px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full mt-1">
                          Terlambat
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-300 italic">--:--</span>
                  )}
                </div>

                <div className="col-span-2 text-center">
                  {day.clockOut ? (
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-sm font-black text-[#1F2937] tracking-tight">{formatTime(day.clockOut.timestamp)}</span>
                      {onEdit && (
                        <button 
                          onClick={() => onEdit(day.clockOut!)} 
                          className="text-gray-300 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors"
                          title="Edit Waktu Pulang"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-200 italic">--:--</span>
                  )}
                </div>

                <div className="col-span-5 text-right">
                  {day.tasks ? (
                    <div className="group relative inline-block text-right w-full">
                      <p className="text-xs text-[#6B7280] line-clamp-1 italic truncate">{day.tasks}</p>
                      {/* Tooltip on hover */}
                      <div className="invisible group-hover:visible absolute right-0 bottom-full mb-2 z-20 bg-[#0F3B7F] text-white text-[11px] p-3 rounded-xl shadow-2xl w-64 text-left leading-relaxed">
                        {day.tasks}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#D1D5DB] italic">Tidak ada laporan</span>
                  )}
                  {day.workFileLink && (
                    <div className="mt-1 flex items-center justify-end gap-2">
                      <a 
                        href={day.workFileLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[10px] font-bold text-blue-600 hover:underline flex items-center"
                      >
                        <ClipboardCheck className="w-3 h-3 mr-1" /> Lihat Berkas
                      </a>
                      {onUpload && day.clockOut && (
                        <button 
                          onClick={() => handleUploadClick(day.clockOut!.id)}
                          className="text-[10px] font-bold text-gray-400 hover:text-blue-600 flex items-center"
                          title="Ganti Berkas"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                  {!day.workFileLink && day.clockOut && onUpload && (
                    <div className="mt-1 flex justify-end">
                      <button 
                        onClick={() => handleUploadClick(day.clockOut!.id)}
                        className="text-[10px] font-bold text-gray-400 hover:text-blue-600 flex items-center"
                      >
                        <UploadCloud className="w-3 h-3 mr-1" /> Upload Berkas
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Card Row */}
              <div className="md:hidden p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2 mb-2">
                   <p className="text-sm font-black text-[#0F3B7F]">
                     {day.dateDisplay}
                   </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-green-50 rounded-xl p-3 border border-green-100 relative overflow-hidden">
                    <p className="text-[9px] font-black text-green-700 uppercase tracking-widest mb-1 flex justify-between">
                      Masuk
                      {onEdit && day.clockIn && (
                        <button onClick={() => onEdit(day.clockIn!)} className="text-green-700 hover:bg-green-200 rounded p-0.5"><Pencil className="w-3 h-3"/></button>
                      )}
                    </p>
                    <p className="text-lg font-black text-[#1F2937]">{day.clockIn ? formatTime(day.clockIn.timestamp).split(' ')[0] : '--:--'}</p>
                    {day.clockIn && isLate(day.clockIn.timestamp) && (
                      <div className="absolute top-0 right-0 bg-red-100 text-red-600 text-[8px] font-bold px-1.5 py-0.5 rounded-bl-lg">
                        Late
                      </div>
                    )}
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                    <p className="text-[9px] font-black text-[#0F3B7F] uppercase tracking-widest mb-1 flex justify-between">
                      Pulang
                      {onEdit && day.clockOut && (
                        <button onClick={() => onEdit(day.clockOut!)} className="text-[#0F3B7F] hover:bg-blue-200 rounded p-0.5"><Pencil className="w-3 h-3"/></button>
                      )}
                    </p>
                    <p className="text-lg font-black text-[#1F2937]">{day.clockOut ? formatTime(day.clockOut.timestamp).split(' ')[0] : '--:--'}</p>
                  </div>
                </div>

                {day.tasks && (
                  <div className="bg-orange-50/50 rounded-xl p-3 border border-orange-100/50 mt-2">
                    <p className="text-[9px] font-black text-orange-700 uppercase tracking-widest mb-1 flex items-center">
                      <ClipboardCheck className="w-3 h-3 mr-1" /> Logbook
                    </p>
                    <p className="text-xs text-gray-600 whitespace-pre-line leading-relaxed font-medium">{day.tasks}</p>
                    {day.workFileLink && (
                      <div className="flex items-center justify-between mt-2">
                        <a 
                          href={day.workFileLink} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[10px] font-bold text-blue-600 hover:underline flex items-center"
                        >
                          <FileDown className="w-3 h-3 mr-1" /> Lihat Berkas
                        </a>
                        {onUpload && day.clockOut && (
                          <button 
                            onClick={() => handleUploadClick(day.clockOut!.id)}
                            className="text-[10px] font-bold text-gray-400 hover:text-blue-600 flex items-center"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                    {!day.workFileLink && day.clockOut && onUpload && (
                      <div className="mt-2">
                        <button 
                          onClick={() => handleUploadClick(day.clockOut!.id)}
                          className="text-[10px] font-bold text-gray-500 hover:text-blue-600 flex items-center border border-dashed border-gray-300 rounded px-2 py-1 w-full justify-center"
                        >
                          <UploadCloud className="w-3 h-3 mr-1" /> Upload Berkas
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange} 
      />

      <p className="text-center text-[11px] text-[#9CA3AF] font-bold italic py-2">
        * Laporan pekerjaan dikirimkan otomatis saat menekan tombol Clock Out.
      </p>
    </div>
  );
};