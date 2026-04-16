<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch all vehicles
        $query = "SELECT id_kendaraan, plat_nomor, jenis_kendaraan, warna, pemilik FROM tb_kendaraan ORDER BY id_kendaraan DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();

        $kendaraan = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["success" => true, "data" => $kendaraan]);
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Edit vehicle details (e.g. Add owner name or color)
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->id_kendaraan) || empty($data->plat_nomor)) {
            throw new Exception("ID dan Plat Nomor diperlukan.");
        }

        $query = "UPDATE tb_kendaraan SET plat_nomor = :plat, jenis_kendaraan = :jenis, warna = :warna, pemilik = :pemilik WHERE id_kendaraan = :id_kendaraan";
        $stmt = $conn->prepare($query);
        $stmt->execute([
            'plat' => strtoupper(preg_replace('/\s+/', '', $data->plat_nomor)),
            'jenis' => $data->jenis_kendaraan ?? '',
            'warna' => $data->warna ?? '',
            'pemilik' => $data->pemilik ?? '',
            'id_kendaraan' => $data->id_kendaraan
        ]);

        // Log
        $logStmt = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)");
        $logStmt->execute(['aktivitas' => "Update data kendaraan plat: {$data->plat_nomor}"]);

        echo json_encode(["success" => true, "message" => "Data kendaraan berhasil diperbarui."]);
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Delete vehicle
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->id_kendaraan)) {
            throw new Exception("ID Kendaraan diperlukan.");
        }

        // Cek apalah kendaraan masih punya history transaksi
        $check = $conn->prepare("SELECT id_parkir FROM tb_transaksi WHERE id_kendaraan = :id_kendaraan LIMIT 1");
        $check->execute(['id_kendaraan' => $data->id_kendaraan]);
        if ($check->rowCount() > 0) {
            throw new Exception("Kendaraan tidak bisa dihapus karena memiliki riwayat parkir!");
        }

        $query = "DELETE FROM tb_kendaraan WHERE id_kendaraan = :id_kendaraan";
        $stmt = $conn->prepare($query);
        $stmt->execute(['id_kendaraan' => $data->id_kendaraan]);

        // Log
        $logStmt = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)");
        $logStmt->execute(['aktivitas' => "Menghapus data kendaraan id: {$data->id_kendaraan}"]);

        echo json_encode(["success" => true, "message" => "Kendaraan berhasil dihapus."]);
    }
    else {
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed"]);
    }
}
catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
