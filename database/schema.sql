CREATE DATABASE IF NOT EXISTS griya_smart_parking;
USE griya_smart_parking;

-- Table for Users
CREATE TABLE tb_user (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'petugas', 'owner') NOT NULL,
    status_aktif BOOLEAN DEFAULT TRUE
);

-- Table for Parking Areas
CREATE TABLE tb_area_parkir (
    id_area INT AUTO_INCREMENT PRIMARY KEY,
    nama_area VARCHAR(100) NOT NULL,
    kapasitas INT NOT NULL,
    terisi INT DEFAULT 0
);

-- Table for Tariffs
CREATE TABLE tb_tarif (
    id_tarif INT AUTO_INCREMENT PRIMARY KEY,
    jenis_kendaraan ENUM('motor', 'mobil', 'lainnya') NOT NULL,
    tarif_per_jam DECIMAL(10,2) NOT NULL
);

-- Table for Vehicles
CREATE TABLE tb_kendaraan (
    id_kendaraan INT AUTO_INCREMENT PRIMARY KEY,
    plat_nomor VARCHAR(20) NOT NULL UNIQUE,
    warna VARCHAR(30),
    pemilik VARCHAR(100)
);

-- Table for Parking Transactions
CREATE TABLE tb_transaksi (
    id_parkir INT AUTO_INCREMENT PRIMARY KEY,
    id_kendaraan INT,
    id_tarif INT,
    waktu_masuk DATETIME NOT NULL,
    waktu_keluar DATETIME,
    durasi_jam INT,
    biaya_total DECIMAL(10,2),
    status ENUM('masuk', 'keluar') DEFAULT 'masuk',
    FOREIGN KEY (id_kendaraan) REFERENCES tb_kendaraan(id_kendaraan) ON DELETE RESTRICT,
    FOREIGN KEY (id_tarif) REFERENCES tb_tarif(id_tarif) ON DELETE RESTRICT
);

-- Table for Activity Logs
CREATE TABLE tb_log_aktivitas (
    id_log INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT,
    aktivitas TEXT NOT NULL,
    waktu_aktivitas DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE CASCADE
);
