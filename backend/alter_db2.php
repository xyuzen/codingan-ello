<?php
include_once './config/database.php';
try {
    $stmt = $conn->query("SHOW COLUMNS FROM tb_kendaraan LIKE 'jenis_kendaraan'");
    if ($stmt->rowCount() == 0) {
        $conn->exec("ALTER TABLE tb_kendaraan ADD COLUMN jenis_kendaraan VARCHAR(50) DEFAULT 'lainnya'");
        echo "Column jenis_kendaraan added to tb_kendaraan.";
    } else {
        echo "Column jenis_kendaraan already exists.";
    }
} catch(Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
