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
    // Ambil semua transaksi yang statusnya 'masuk'
    // Lengkap dengan plat_nomor dari tabel tb_kendaraan 
    // dan nama/jenis tarif dari tabel tb_tarif
    $query = "SELECT t.id_parkir, k.plat_nomor, tr.jenis_kendaraan, t.waktu_masuk, t.status, t.foto_masuk
              FROM tb_transaksi t 
              JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan 
              JOIN tb_tarif tr ON t.id_tarif = tr.id_tarif 
              WHERE t.status = 'masuk' 
              ORDER BY t.waktu_masuk DESC";
              
    $stmt = $conn->prepare($query);
    $stmt->execute();

    $live_data = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        // Hitung durasi live (detik jadi menit/jam)
        $waktu_masuk_timestamp = strtotime($row['waktu_masuk']);
        $sekarang_timestamp = time();
        $selisih_detik = $sekarang_timestamp - $waktu_masuk_timestamp;

        $jam = floor($selisih_detik / 3600);
        $sisa_detik = $selisih_detik % 3600;
        $menit = floor($sisa_detik / 60);

        // Format tampilan durasi
        if ($jam > 0) {
            $durasi_str = "{$jam}j {$menit}m";
        } else {
            $durasi_str = "{$menit} menit";
        }

        $row['durasi_live'] = $durasi_str;
        $row['waktu_masuk_formatted'] = date('H:i:s - d/m/Y', $waktu_masuk_timestamp);
        
        array_push($live_data, $row);
    }

    echo json_encode(["success" => true, "data" => $live_data]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
