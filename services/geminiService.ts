import { AttendanceType } from "../types";

/**
 * PRIVACY UPDATE:
 * External AI Analysis (Google Gemini) has been disabled to ensure
 * user photos do not leave the local environment/server.
 * 
 * This function now returns a standard system message.
 */
export const analyzeAttendanceImage = async (base64Image: string, type: AttendanceType): Promise<string> => {
  // Mock delay to simulate processing
  await new Promise(resolve => setTimeout(resolve, 500));

  if (type === AttendanceType.CLOCK_IN) {
    return "Presensi Masuk Berhasil. Selamat Bekerja!";
  } else {
    return "Presensi Pulang Berhasil. Hati-hati di jalan!";
  }
};