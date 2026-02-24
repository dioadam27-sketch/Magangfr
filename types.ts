export enum AttendanceType {
  CLOCK_IN = 'CLOCK_IN',
  CLOCK_OUT = 'CLOCK_OUT'
}

export interface AttendanceRecord {
  id: string;
  timestamp: number;
  type: AttendanceType;
  imageUrl: string;
  aiComment?: string;
  tasks?: string; // Kolom baru untuk daftar pekerjaan
  workFileLink?: string; // Kolom baru untuk link file pekerjaan
  location?: string;
}

export interface UserProfile {
  name: string;
  nim: string;
  role: string;
  department: string;
  avatarUrl: string;
  referenceImage?: string; 
  faceDescriptor?: number[]; 
}

export interface DailyStats {
  totalHours: number;
  status: 'PRESENT' | 'ABSENT' | 'CHECKED_OUT';
  lastActionTime: number | null;
}