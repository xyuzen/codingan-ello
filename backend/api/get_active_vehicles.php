<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../config/database.php';

try {
    $query = "SELECT t.id_parkir, k.plat_nomor, tf.jenis_kendaraan, t.waktu_masuk
              FROM tb_transaksi t
              JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan
              JOIN tb_tarif tf ON t.id_tarif = tf.id_tarif
              WHERE t.status = 'masuk'
              ORDER BY t.waktu_masuk DESC";

    $stmt = $conn->prepare($query);
    $stmt->execute();

    $vehicles = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        array_push($vehicles, $row);
    }

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "data" => $vehicles
    ]);
}
catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
