<?php
// File: backend/api/transaksi_keluar.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

// Handle preflight OPTIONS request for CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Ambil input JSON
$data = json_decode(file_get_contents("php://input"));

// Support lookup by id_parkir (dari QR) ATAU plat_nomor (manual)
$has_id_parkir = isset($data->id_parkir) && !empty($data->id_parkir);
$has_plat = isset($data->plat_nomor) && !empty($data->plat_nomor);

if (!$has_id_parkir && !$has_plat) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Harap scan QR tiket atau masukkan plat nomor untuk proses keluar."
    ]);
    exit();
}

try {
    $conn->beginTransaction();

    // 1. Cari data transaksi masuk berdasarkan id_parkir (dari QR) atau plat_nomor
    if ($has_id_parkir) {
        $query = "SELECT t.id_parkir, t.waktu_masuk, t.foto_masuk, tf.tarif_per_jam, k.plat_nomor, tf.jenis_kendaraan, t.id_area
                  FROM tb_transaksi t
                  JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan
                  JOIN tb_tarif tf ON t.id_tarif = tf.id_tarif
                  WHERE t.id_parkir = :id_parkir AND t.status = 'masuk'
                  LIMIT 1";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(":id_parkir", $data->id_parkir);
    } else {
        $query = "SELECT t.id_parkir, t.waktu_masuk, t.foto_masuk, tf.tarif_per_jam, k.plat_nomor, tf.jenis_kendaraan, t.id_area
                  FROM tb_transaksi t
                  JOIN tb_kendaraan k ON t.id_kendaraan = k.id_kendaraan
                  JOIN tb_tarif tf ON t.id_tarif = tf.id_tarif
                  WHERE k.plat_nomor = :plat_nomor AND t.status = 'masuk'
                  ORDER BY t.waktu_masuk DESC LIMIT 1";
        $stmt = $conn->prepare($query);
        $plat_nomor_input = htmlspecialchars(strip_tags($data->plat_nomor));
        $stmt->bindParam(":plat_nomor", $plat_nomor_input);
    }
    $stmt->execute();

    if ($stmt->rowCount() == 0) {
        $identifier = $has_id_parkir ? "Tiket #" . $data->id_parkir : "Plat " . $data->plat_nomor;
        throw new Exception("Kendaraan ($identifier) tidak ditemukan atau sudah memproses transaksi keluar.");
    }

    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    $id_parkir      = $row['id_parkir'];
    $waktu_masuk    = $row['waktu_masuk'];
    $tarif_per_jam  = $row['tarif_per_jam'];
    $foto_masuk_db  = $row['foto_masuk'];
    $plat_nomor     = $row['plat_nomor'];

    // 2. Hitung durasi jam
    $waktu_keluar_timestamp = time();
    $waktu_masuk_timestamp  = strtotime($waktu_masuk);
    $selisih_detik = $waktu_keluar_timestamp - $waktu_masuk_timestamp;
    $durasi_jam = ceil($selisih_detik / 3600);
    if ($durasi_jam < 1) $durasi_jam = 1;

    // 3. Cek Status Membership
    $is_member = false;
    $plat_nomor_clean = strtoupper(preg_replace('/\s+/', '', $plat_nomor));
    $queryMember = "SELECT id_member FROM tb_member WHERE (plat_nomor = :plat_nomor OR plat_nomor = :plat_nomor_clean) AND status_member = 'aktif' AND berlaku_sampai >= CURDATE() LIMIT 1";
    $stmtMember = $conn->prepare($queryMember);
    $stmtMember->bindParam(":plat_nomor", $plat_nomor);
    $stmtMember->bindParam(":plat_nomor_clean", $plat_nomor_clean);
    $stmtMember->execute();
    if ($stmtMember->rowCount() > 0) {
        $is_member = true;
    }

    // 4. Hitung biaya total
    if ($is_member) {
        $biaya_total   = 0;
        $tarif_per_jam = 0;
    } else {
        $biaya_total = $durasi_jam * $tarif_per_jam;
    }

    // Tambahkan denda jika ada (misal: karcis hilang)
    $nominal_denda = isset($data->nominal_denda) ? (int)$data->nominal_denda : 0;
    $biaya_total += $nominal_denda;

    $waktu_keluar = date('Y-m-d H:i:s', $waktu_keluar_timestamp);

    // 5. Simpan foto keluar (Base64, opsional)
    $foto_keluar = isset($data->foto_keluar) && !empty($data->foto_keluar) ? $data->foto_keluar : null;

    // Tambahan: Metode Pembayaran
    $metode = isset($data->metode_pembayaran) && !empty($data->metode_pembayaran) ? $data->metode_pembayaran : 'CASH';

    // 6. Update data transaksi
    $queryUpdate = "UPDATE tb_transaksi 
                    SET waktu_keluar = :waktu_keluar, 
                        durasi_jam   = :durasi_jam, 
                        biaya_total  = :biaya_total, 
                        foto_keluar  = :foto_keluar,
                        metode_pembayaran = :metode_pembayaran,
                        status       = 'keluar' 
                    WHERE id_parkir = :id_parkir";
    $stmtUpdate = $conn->prepare($queryUpdate);
    $stmtUpdate->bindParam(":waktu_keluar", $waktu_keluar);
    $stmtUpdate->bindParam(":durasi_jam",   $durasi_jam);
    $stmtUpdate->bindParam(":biaya_total",  $biaya_total);
    $stmtUpdate->bindParam(":foto_keluar",  $foto_keluar);
    $stmtUpdate->bindParam(":metode_pembayaran", $metode);
    $stmtUpdate->bindParam(":id_parkir",    $id_parkir);
    $stmtUpdate->execute();

    // 7. Simpan ke tb_log_aktivitas
    $id_user = isset($data->id_user) ? $data->id_user : null;
    $aktivitas = "Proses transaksi keluar kendaraan plat " . $plat_nomor . " (Tiket #" . $id_parkir . ") - Bayar Rp " . number_format($biaya_total, 0, ',', '.');
    if ($nominal_denda > 0) {
        $aktivitas .= " (Termasuk Denda Tiket Hilang: Rp " . number_format($nominal_denda, 0, ',', '.') . ")";
    }
    $queryLog = "INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (:id_user, :aktivitas)";
    $stmtLog = $conn->prepare($queryLog);
    $stmtLog->bindParam(":id_user", $id_user);
    $stmtLog->bindParam(":aktivitas", $aktivitas);
    $stmtLog->execute();

    $conn->commit();

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Transaksi keluar berhasil diproses.",
        "data" => [
            "id_parkir"      => $id_parkir,
            "plat_nomor"     => $plat_nomor,
            "jenis_kendaraan" => $row['jenis_kendaraan'],
            "waktu_masuk"    => $waktu_masuk,
            "waktu_keluar"   => $waktu_keluar,
            "durasi_jam"     => $durasi_jam,
            "tarif_per_jam"  => $tarif_per_jam,
            "biaya_total"    => $biaya_total,
            "nominal_denda"  => $nominal_denda,
            "is_member"      => $is_member,
            "foto_masuk"     => $foto_masuk_db,
            "metode_pembayaran" => $metode
        ]
    ]);

} catch (Exception $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
