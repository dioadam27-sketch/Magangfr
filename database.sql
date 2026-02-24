-- Database Schema for InternSync (Safe Update)
-- Silakan jalankan query ini di SQL Editor (phpMyAdmin)

-- 1. Tabel Users
-- Gunakan IF NOT EXISTS agar tidak error jika tabel sudah dibuat sebelumnya
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nim VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'Mahasiswa Magang',
    avatar_url TEXT,
    reference_image LONGTEXT,
    face_descriptor LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- PERBAIKAN WAJIB: Mengubah tipe data face_descriptor menjadi LONGTEXT pada tabel yang sudah ada
-- Ini mengatasi masalah error saat menyimpan data enkripsi wajah (penyebab Register Failed)
ALTER TABLE users MODIFY face_descriptor LONGTEXT;

-- 2. Tabel Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_nim VARCHAR(20) NOT NULL,
    type ENUM('CLOCK_IN', 'CLOCK_OUT') NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    image_data LONGTEXT,
    ai_comment TEXT,
    tasks TEXT, -- Kolom logbook
    work_file_link TEXT, -- Link Google Drive Berkas
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_nim) REFERENCES users(nim) ON DELETE CASCADE
);

-- Jika Anda sebelumnya sudah membuat tabel attendance_records tanpa kolom tasks, jalankan perintah ini:
-- ALTER TABLE attendance_records ADD COLUMN tasks TEXT;

-- Jika Anda sebelumnya sudah membuat tabel attendance_records tanpa kolom work_file_link, jalankan perintah ini:
-- ALTER TABLE attendance_records ADD COLUMN work_file_link TEXT;
