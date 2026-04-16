<?php
include_once 'config/database.php';
try {
    $conn->exec("ALTER TABLE tb_transaksi ADD COLUMN IF NOT EXISTS metode_pembayaran VARCHAR(20) NOT NULL DEFAULT 'CASH' AFTER biaya_total;");
    echo "✅ OK: ALTER TABLE tb_transaksi ADD COLUMN metode_pembayaran Selesai!";
} catch (Exception $e) {
    echo "Gagal: " . $e->getMessage();
}
?>
