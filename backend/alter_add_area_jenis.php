<?php
// Jalankan file ini SEKALI di browser: http://localhost/iniukk/backend/alter_add_area_jenis.php
include_once 'config/database.php';

$sqls = [
    // Tambah kolom jenis_kendaraan ke tb_area_parkir
    "ALTER TABLE tb_area_parkir ADD COLUMN IF NOT EXISTS jenis_kendaraan ENUM('motor','mobil','all') NOT NULL DEFAULT 'all' AFTER nama_area",
];

$results = [];
foreach ($sqls as $sql) {
    try {
        $conn->exec($sql);
        $results[] = "✅ OK: " . substr($sql, 0, 80);
    } catch (Exception $e) {
        $results[] = "⚠️ SKIP (mungkin sudah ada): " . $e->getMessage();
    }
}

echo "<pre>" . implode("\n", $results) . "\n\nSelesai! Silakan tutup halaman ini.</pre>";
?>
