<?php
include_once './config/database.php';
try {
    // Check if column exists first
    $stmt = $conn->query("SHOW COLUMNS FROM tb_transaksi LIKE 'id_area'");
    if ($stmt->rowCount() == 0) {
        $conn->exec("ALTER TABLE tb_transaksi ADD COLUMN id_area INT DEFAULT 1");
        echo "Column id_area added successfully.";
    } else {
        echo "Column id_area already exists.";
    }

    // Attempt to sync the capacity based on what's active (we assume everything active now is in area 1 to avoid data loss)
    $conn->exec("UPDATE tb_transaksi SET id_area = 1 WHERE id_area IS NULL");
} catch(Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
