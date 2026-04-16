<?php
// File: backend/api/transaksi_masuk.php
// Versi baru: mendukung tiket anonim (tanpa plat nomor)
// Tiket ID otomatis di-generate jika plat_nomor tidak dikirim

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

// jenis_kendaraan wajib (motor/mobil/lainnya), id_area wajib
if (empty($data->jenis_kendaraan) || empty($data->id_area)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Data tidak lengkap. Harap kirimkan jenis_kendaraan dan id_area."
    ]);
    exit();
}

try {
    $conn->beginTransaction();

    // 1. Cek Kapasitas Area
    $queryArea = "SELECT id_area, nama_area, kapasitas, 
                  (SELECT COUNT(*) FROM tb_transaksi WHERE id_area = :id_area AND status='masuk') as terisi 
                  FROM tb_area_parkir WHERE id_area = :id_area LIMIT 1";
    $stmtArea = $conn->prepare($queryArea);
    $stmtArea->bindParam(":id_area", $data->id_area);
    $stmtArea->execute();

    if ($stmtArea->rowCount() == 0) throw new Exception("Area parkir tidak ditemukan.");

    $rowArea   = $stmtArea->fetch(PDO::FETCH_ASSOC);
    $kapasitas = $rowArea['kapasitas'];
    $terisi    = $rowArea['terisi'];
    $nama_area = $rowArea['nama_area'];

    if ($terisi >= $kapasitas) throw new Exception("Area parkir \"$nama_area\" sudah penuh ($terisi/$kapasitas slot).");

    // 2. Buat / temukan entri kendaraan
    // Jika plat_nomor dikosongkan (tiket anonim), generate kode unik
    $plat_masuk = isset($data->plat_nomor) && !empty(trim($data->plat_nomor))
        ? strtoupper(trim($data->plat_nomor))
        : null;

    if ($plat_masuk === null) {
        // Tiket anonim: generate kode seperti "TKT-20260101-A3F7"
        $plat_masuk = 'TKT-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -4));
    }

    $queryKendaraan = "SELECT id_kendaraan FROM tb_kendaraan WHERE plat_nomor = :plat_nomor LIMIT 1";
    $stmtCariKnd    = $conn->prepare($queryKendaraan);
    $stmtCariKnd->bindParam(":plat_nomor", $plat_masuk);
    $stmtCariKnd->execute();

    $id_kendaraan = null;
    if ($stmtCariKnd->rowCount() > 0) {
        $rowKnd       = $stmtCariKnd->fetch(PDO::FETCH_ASSOC);
        $id_kendaraan = $rowKnd['id_kendaraan'];

        // Cek apakah kendaraan masih di dalam (hanya relevan jika bukan tiket anonim)
        $queryCekStatus = "SELECT id_parkir FROM tb_transaksi WHERE id_kendaraan = :id_kendaraan AND status = 'masuk' LIMIT 1";
        $stmtCekStatus  = $conn->prepare($queryCekStatus);
        $stmtCekStatus->bindParam(":id_kendaraan", $id_kendaraan);
        $stmtCekStatus->execute();

        if ($stmtCekStatus->rowCount() > 0) {
            throw new Exception("Kendaraan masih tercatat berada di dalam area parkir!");
        }
    } else {
        // Insert kendaraan baru (termasuk tiket anonim)
        $queryInsertKnd = "INSERT INTO tb_kendaraan (plat_nomor, jenis_kendaraan) VALUES (:plat_nomor, :jenis_kendaraan)";
        $stmtInsKnd     = $conn->prepare($queryInsertKnd);
        $stmtInsKnd->bindParam(":plat_nomor",     $plat_masuk);
        $stmtInsKnd->bindParam(":jenis_kendaraan", $data->jenis_kendaraan);
        $stmtInsKnd->execute();
        $id_kendaraan = $conn->lastInsertId();
    }

    // 3. Tarif
    $queryTarif = "SELECT id_tarif FROM tb_tarif WHERE jenis_kendaraan = :jenis_kendaraan LIMIT 1";
    $stmtTarif  = $conn->prepare($queryTarif);
    $stmtTarif->bindParam(":jenis_kendaraan", $data->jenis_kendaraan);
    $stmtTarif->execute();

    if ($stmtTarif->rowCount() == 0) throw new Exception("Tarif untuk jenis kendaraan ini belum diatur.");
    $rowTarif = $stmtTarif->fetch(PDO::FETCH_ASSOC);
    $id_tarif = $rowTarif['id_tarif'];

    // 4. Foto masuk
    $foto_masuk = (isset($data->foto_masuk) && !empty($data->foto_masuk)) ? $data->foto_masuk : null;

    // 5. Insert transaksi
    $waktu_masuk   = date('Y-m-d H:i:s');
    $queryTransaksi = "INSERT INTO tb_transaksi 
                       (id_kendaraan, id_tarif, id_area, waktu_masuk, status, foto_masuk) 
                       VALUES 
                       (:id_kendaraan, :id_tarif, :id_area, :waktu_masuk, 'masuk', :foto_masuk)";
    $stmtTransaksi = $conn->prepare($queryTransaksi);
    $stmtTransaksi->bindParam(":id_kendaraan", $id_kendaraan);
    $stmtTransaksi->bindParam(":id_tarif",     $id_tarif);
    $stmtTransaksi->bindParam(":id_area",      $data->id_area);
    $stmtTransaksi->bindParam(":waktu_masuk",  $waktu_masuk);
    $stmtTransaksi->bindParam(":foto_masuk",   $foto_masuk);
    $stmtTransaksi->execute();

    $id_parkir = $conn->lastInsertId();

    // 6. Update kuota area
    $stmtUpArea = $conn->prepare("UPDATE tb_area_parkir SET terisi = terisi + 1 WHERE id_area = :id_area");
    $stmtUpArea->bindParam(":id_area", $data->id_area);
    $stmtUpArea->execute();

    // 7. Log
    if (isset($data->id_user)) {
        $jenis_label = strtoupper($data->jenis_kendaraan);
        $aktivitas   = "Tiket masuk #$id_parkir ($jenis_label) diterbitkan → $nama_area";
        $stmtLog     = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (:id_user, :aktivitas)");
        $stmtLog->bindParam(":id_user",    $data->id_user);
        $stmtLog->bindParam(":aktivitas", $aktivitas);
        $stmtLog->execute();
    }

    $conn->commit();

    http_response_code(201);
    echo json_encode([
        "success" => true,
        "message" => "Tiket parkir berhasil diterbitkan.",
        "data" => [
            "id_parkir"       => $id_parkir,
            "ticket_code"     => $plat_masuk,  // kode tiket yg di-generate atau plat nomor
            "jenis_kendaraan" => $data->jenis_kendaraan,
            "nama_area"       => $nama_area,
            "waktu_masuk"     => $waktu_masuk,
            "has_foto"        => ($foto_masuk !== null)
        ]
    ]);

} catch (Exception $e) {
    if ($conn->inTransaction()) $conn->rollBack();
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
