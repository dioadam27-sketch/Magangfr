// Deklarasi global karena face-api.js dimuat via script tag
declare global {
  interface Window {
    faceapi: any;
  }
}

// JANGAN ambil window.faceapi di top-level untuk menghindari crash jika script belum load
// const faceapi = window.faceapi; <--- INI PENYEBAB CRASH

const MODEL_URL = 'https://cdn.jsdelivr.net/gh/cgarciagl/face-api.js@0.22.2/weights';

// Helper aman untuk mengambil instance faceapi
const getFaceApi = () => {
  if (typeof window !== 'undefined' && window.faceapi) {
    return window.faceapi;
  }
  throw new Error("Library Face-API belum dimuat. Periksa koneksi internet atau script tag di index.html");
};

export const loadModels = async (): Promise<void> => {
  const faceapi = getFaceApi();
  try {
    console.log("Loading Face API Models...");
    await Promise.all([
      faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
    ]);
    console.log("Models Loaded Successfully");
  } catch (error) {
    console.error("Failed to load models:", error);
    throw new Error("Gagal memuat model AI wajah. Pastikan koneksi internet stabil.");
  }
};

// Helper untuk mengubah base64 menjadi HTMLImageElement
const imageFromBase64 = async (base64: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
};

export const getFaceDescriptor = async (imageSrc: string): Promise<Float32Array | null> => {
  const faceapi = getFaceApi();
  const img = await imageFromBase64(imageSrc);
  
  // Deteksi wajah tunggal dengan landmarks dan descriptor
  const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
  
  if (!detection) {
    return null;
  }
  
  return detection.descriptor;
};

export const compareFacesLocal = async (
  referenceDescriptor: number[] | Float32Array, 
  liveImageSrc: string
): Promise<{ match: boolean; score: number; reason: string }> => {
  const faceapi = getFaceApi();
  
  // KONVERSI PENTING:
  // Data dari Database (JSON) biasanya berbentuk Array biasa (number[]).
  // face-api.js euclideanDistance lebih optimal/mengharapkan Float32Array.
  // Kita konversi manual untuk memastikan kompatibilitas data lintas device.
  const refTensor = referenceDescriptor instanceof Float32Array 
    ? referenceDescriptor 
    : new Float32Array(referenceDescriptor);
  
  // 1. Dapatkan descriptor dari foto live
  const liveDescriptor = await getFaceDescriptor(liveImageSrc);
  
  if (!liveDescriptor) {
    return { match: false, score: 0, reason: "Wajah tidak terdeteksi pada kamera. Pastikan pencahayaan cukup dan wajah terlihat jelas." };
  }

  // 2. Bandingkan Euclidean Distance
  // Semakin kecil distance, semakin mirip.
  const dist = faceapi.euclideanDistance(refTensor, liveDescriptor);
  
  // Threshold 0.55 adalah standar umum yang cukup ketat tapi toleran.
  // < 0.4 sangat mirip
  // < 0.6 mirip
  // > 0.6 berbeda
  const threshold = 0.55; 
  const isMatch = dist < threshold;
  
  // Konversi distance ke persentase akurasi (estimasi kasar)
  const accuracy = Math.max(0, 100 - (dist * 100));

  return {
    match: isMatch,
    score: accuracy,
    reason: isMatch 
      ? `Verifikasi Berhasil (${accuracy.toFixed(1)}%)` 
      : `Wajah Tidak Cocok (Distance: ${dist.toFixed(2)})`
  };
};