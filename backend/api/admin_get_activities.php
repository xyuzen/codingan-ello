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
    // Left JOIN is used because system-generated logs might not have an id_user
    $query = "SELECT l.id_log, l.aktivitas, l.waktu_aktivitas, u.nama_lengkap 
              FROM tb_log_aktivitas l
              LEFT JOIN tb_user u ON l.id_user = u.id_user
              ORDER BY l.waktu_aktivitas DESC LIMIT 50";

    $stmt = $conn->prepare($query);
    $stmt->execute();

    $logs = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        array_push($logs, [
            "id_log" => $row['id_log'],
            "aktivitas" => $row['aktivitas'],
            "waktu_aktivitas" => $row['waktu_aktivitas'],
            "user" => $row['nama_lengkap'] ?? "System/Petugas"
        ]);
    }

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "data" => $logs
    ]);
}
catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
