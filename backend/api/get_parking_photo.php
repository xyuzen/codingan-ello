<?php
// File: backend/api/get_parking_photo.php
// Endpoint: GET ?id_parkir=X
// Returns foto_masuk untuk verifikasi visual di gate keluar

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../config/database.php';

$id_parkir = isset($_GET['id_parkir']) ? intval($_GET['id_parkir']) : 0;

if ($id_parkir <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "id_parkir tidak valid."]);
    exit();
}

try {
    $query = "SELECT t.id_parkir, t.foto_masuk, t.foto_keluar, t.status, 
                     k.plat_nomor, tf.jenis_kendaraan, t.waktu_masuk, tf.tarif_per_jam
              FROM tb_transaksi t
              JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan
              JOIN tb_tarif tf ON t.id_tarif = tf.id_tarif
              WHERE t.id_parkir = :id_parkir LIMIT 1";

    $stmt = $conn->prepare($query);
    $stmt->bindParam(":id_parkir", $id_parkir);
    $stmt->execute();

    if ($stmt->rowCount() == 0) {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "Tiket parkir #$id_parkir tidak ditemukan."]);
        exit();
    }

    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row['status'] !== 'masuk') {
        http_response_code(409);
        echo json_encode([
            "success"  => false,
            "message"  => "Tiket #$id_parkir sudah digunakan / kendaraan sudah keluar.",
            "status"   => $row['status']
        ]);
        exit();
    }

    // --- HITUNG ESTIMASI BIAYA UNTUK PREVIEW ---
    $waktu_masuk_timestamp = strtotime($row['waktu_masuk']);
    $waktu_sekarang_timestamp = time();
    $selisih_detik = $waktu_sekarang_timestamp - $waktu_masuk_timestamp;
    $durasi_jam = ceil($selisih_detik / 3600);
    if ($durasi_jam < 1) $durasi_jam = 1;

    // Cek Membership
    $is_member = false;
    $plat_nomor = $row['plat_nomor'];
    $plat_nomor_clean = strtoupper(preg_replace('/\s+/', '', $plat_nomor));
    $queryMember = "SELECT id_member FROM tb_member WHERE (plat_nomor = :plat_nomor OR plat_nomor = :plat_nomor_clean) AND status_member = 'aktif' AND berlaku_sampai >= CURDATE() LIMIT 1";
    $stmtMember = $conn->prepare($queryMember);
    $stmtMember->bindParam(":plat_nomor", $plat_nomor);
    $stmtMember->bindParam(":plat_nomor_clean", $plat_nomor_clean);
    $stmtMember->execute();
    if ($stmtMember->rowCount() > 0) {
        $is_member = true;
    }

    http_response_code(200);
    echo json_encode([
        "success"         => true,
        "id_parkir"       => $row['id_parkir'],
        "plat_nomor"      => $row['plat_nomor'],
        "jenis_kendaraan" => $row['jenis_kendaraan'],
        "waktu_masuk"     => $row['waktu_masuk'],
        "foto_masuk"      => $row['foto_masuk'],
        "durasi_jam"      => $durasi_jam,
        "tarif_per_jam"   => $row['tarif_per_jam'],
        "is_member"       => $is_member,
        "has_foto"        => ($row['foto_masuk'] !== null && $row['foto_masuk'] !== '')
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
