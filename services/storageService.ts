import { AttendanceRecord, AttendanceType, UserProfile } from "../types";

const API_URL = 'https://pkkii.pendidikan.unair.ac.id/magang/index.php'; 

const USER_KEY = 'dirpen_user_session';
const ADMIN_KEY = 'dirpen_admin_session';

// --- USER SESSION ---

export const saveUserSession = (user: UserProfile): void => {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error("Failed to save session", e);
  }
};

export const getUserSession = (): UserProfile | null => {
  try {
    const data = localStorage.getItem(USER_KEY);
    if (!data) return null;
    
    const parsed = JSON.parse(data);
    // Basic validation to ensure it's a valid user object
    if (parsed && typeof parsed === 'object' && parsed.nim && parsed.name) {
      return parsed as UserProfile;
    }
    // If invalid data, clear it
    localStorage.removeItem(USER_KEY);
    return null;
  } catch (error) {
    console.error("Session Parse Error", error);
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

export const logoutUser = (): void => {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ADMIN_KEY);
};

// --- ADMIN SESSION ---

export const saveAdminSession = (): void => {
  localStorage.setItem(ADMIN_KEY, 'true');
};

export const isAdminSession = (): boolean => {
  return localStorage.getItem(ADMIN_KEY) === 'true';
};

// --- API CALLS ---

export const getUserByNIM = async (nim: string): Promise<UserProfile> => {
  try {
    const response = await fetch(`${API_URL}?action=get_user&nim=${nim}&_t=${Date.now()}`, {
      cache: 'no-store'
    });
    const result = await response.json();

    if (response.ok && result.success && result.user) {
      const user = result.user as UserProfile;
      saveUserSession(user);
      return user;
    } else {
      throw new Error(result.message || "NIM tidak ditemukan. Silakan daftar baru.");
    }
  } catch (error) {
    console.error("API Get User Error:", error);
    throw error;
  }
};

export const registerUser = async (user: UserProfile): Promise<UserProfile> => {
  try {
    // OPTIMISASI: Hapus referenceImage dari payload yang dikirim ke server.
    // Server tidak menyimpan gambar ini (Privacy Mode), jadi mengirimnya hanya
    // membebani bandwidth dan menyebabkan error "Payload Too Large".
    const { referenceImage, ...payload } = user;

    const response = await fetch(`${API_URL}?action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
       const text = await response.text();
       throw new Error(`Register failed (${response.status}): ${text.substring(0, 50)}...`);
    }
    
    const result = await response.json();
    if (result.success) {
      // Simpan Full User (termasuk foto) ke Local Storage agar profil terlihat lengkap
      saveUserSession(user);
      return user;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error("API Register Error:", error);
    throw error;
  }
};

export const loginOrRegisterUser = registerUser;

export const submitAttendance = async (record: AttendanceRecord, userNim: string): Promise<boolean> => {
  try {
    const payload = {
      ...record,
      nim: userNim
    };

    const response = await fetch(`${API_URL}?action=attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error('Failed to submit attendance');
    return true;
  } catch (error) {
    console.error("API Attendance Error:", error);
    throw error;
  }
};

export const updateAttendance = async (id: string, data: { timestamp?: number, type?: AttendanceType, tasks?: string, workFileLink?: string }): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}?action=update_attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    });
    
    if (!response.ok) throw new Error('Failed to update record');
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error("API Update Error:", error);
    throw error;
  }
};

export const fetchHistory = async (nim: string): Promise<AttendanceRecord[]> => {
  try {
    const response = await fetch(`${API_URL}?action=history&nim=${nim}&_t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to fetch history');
    const data = await response.json();
    
    // Validate that data is an array
    if (Array.isArray(data)) {
      return data;
    } else {
      console.warn("API returned non-array for history:", data);
      return [];
    }
  } catch (error) {
    console.error("API History Error:", error);
    return [];
  }
};

export const fetchAllHistory = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${API_URL}?action=admin_all_history&_t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to fetch admin history');
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("API Admin History Error:", error);
    return [];
  }
};

export const deleteAttendance = async (id: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}?action=delete_attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    
    if (!response.ok) throw new Error('Failed to delete record');
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error("API Delete Error:", error);
    throw error;
  }
};

export const getLastAction = (records: AttendanceRecord[]): AttendanceRecord | null => {
  return Array.isArray(records) && records.length > 0 ? records[0] : null;
};