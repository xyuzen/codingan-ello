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
    // 1. Total kendaraan parkir sekarang (status = 'masuk')
    $queryActive = "SELECT COUNT(*) as total_active FROM tb_transaksi WHERE status = 'masuk'";
    $stmtActive = $conn->prepare($queryActive);
    $stmtActive->execute();
    $active = $stmtActive->fetch(PDO::FETCH_ASSOC)['total_active'];
    
    // 2. Pendapatan Hari Ini (Uang yg sudah masuk hari ini)
    $queryIncome = "SELECT SUM(biaya_total) as total_income FROM tb_transaksi 
                    WHERE status = 'keluar' AND DATE(waktu_keluar) = CURDATE()";
    $stmtIncome = $conn->prepare($queryIncome);
    $stmtIncome->execute();
    $income = $stmtIncome->fetch(PDO::FETCH_ASSOC)['total_income'];
    $income = $income ? $income : 0;
    
    // 3. Kendaraan Masuk Hari Ini
    $queryTodayIn = "SELECT COUNT(*) as total_today_in FROM tb_transaksi 
                    WHERE DATE(waktu_masuk) = CURDATE()";
    $stmtTodayIn = $conn->prepare($queryTodayIn);
    $stmtTodayIn->execute();
    $todayIn = $stmtTodayIn->fetch(PDO::FETCH_ASSOC)['total_today_in'];
    
    // 4. Kendaraan Keluar Hari Ini
    $queryTodayOut = "SELECT COUNT(*) as total_today_out FROM tb_transaksi 
                    WHERE status = 'keluar' AND DATE(waktu_keluar) = CURDATE()";
    $stmtTodayOut = $conn->prepare($queryTodayOut);
    $stmtTodayOut->execute();
    $todayOut = $stmtTodayOut->fetch(PDO::FETCH_ASSOC)['total_today_out'];

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "data" => [
            "active_parking" => (int)$active,
            "today_income" => (float)$income,
            "today_in" => (int)$todayIn,
            "today_out" => (int)$todayOut
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
