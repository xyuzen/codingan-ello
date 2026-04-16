<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../config/database.php';

try {
    $data = json_decode(file_get_contents("php://input"));
    $start_date = isset($data->start_date) ? $data->start_date . " 00:00:00" : date('Y-m-d') . " 00:00:00";
    $end_date = isset($data->end_date) ? $data->end_date . " 23:59:59" : date('Y-m-d') . " 23:59:59";

    $query = "SELECT t.id_parkir, k.plat_nomor, k.jenis_kendaraan, t.waktu_masuk, t.waktu_keluar, t.durasi_jam, t.biaya_total 
              FROM tb_transaksi t 
              JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan 
              WHERE t.status = 'keluar' 
              AND t.waktu_keluar >= :start_date 
              AND t.waktu_keluar <= :end_date
              ORDER BY t.waktu_keluar DESC";

    $stmt = $conn->prepare($query);
    $stmt->execute([
        'start_date' => $start_date,
        'end_date' => $end_date
    ]);

    $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $total_income = 0;
    foreach ($transactions as $t) {
        $total_income += floatval($t['biaya_total']);
    }

    echo json_encode([
        "success" => true,
        "data" => $transactions,
        "summary" => [
            "total_income" => $total_income,
            "total_vehicles" => count($transactions)
        ]
    ]);
}
catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error mengambil laporan: " . $e->getMessage()]);
}
?>
