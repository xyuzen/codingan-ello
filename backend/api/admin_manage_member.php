<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch all members
        $query = "SELECT m.*, (SELECT id_kendaraan FROM tb_kendaraan WHERE plat_nomor = m.plat_nomor LIMIT 1) as id_kendaraan 
                  FROM tb_member m 
                  ORDER BY m.id_member DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();

        $members = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["success" => true, "data" => $members]);
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Add new member
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->plat_nomor) || empty($data->nama_pemilik) || empty($data->no_hp) || empty($data->berlaku_sampai)) {
            throw new Exception("Data tidak lengkap.");
        }

        // Format plat nomor to uppercase and clear spaces
        $plat_nomor = strtoupper(preg_replace('/\s+/', '', $data->plat_nomor));
        $tanggal_daftar = date('Y-m-d');

        // Check if member already exists
        $checkQuery = "SELECT id_member FROM tb_member WHERE plat_nomor = :plat_nomor LIMIT 1";
        $checkStmt = $conn->prepare($checkQuery);
        $checkStmt->bindParam(":plat_nomor", $plat_nomor);
        $checkStmt->execute();

        if ($checkStmt->rowCount() > 0) {
            throw new Exception("Plat nomor ini sudah terdaftar sebagai member.");
        }

        $query = "INSERT INTO tb_member (plat_nomor, nama_pemilik, no_hp, tanggal_daftar, berlaku_sampai, status_member) 
                  VALUES (:plat_nomor, :nama_pemilik, :no_hp, :tanggal_daftar, :berlaku_sampai, 'aktif')";
        $stmt = $conn->prepare($query);

        $stmt->bindParam(":plat_nomor", $plat_nomor);
        $stmt->bindParam(":nama_pemilik", $data->nama_pemilik);
        $stmt->bindParam(":no_hp", $data->no_hp);
        $stmt->bindParam(":tanggal_daftar", $tanggal_daftar);
        $stmt->bindParam(":berlaku_sampai", $data->berlaku_sampai);

        if ($stmt->execute()) {

            // Log aktivitas
            $aktivitas = "Pendaftaran Member Baru - Plat: {$plat_nomor}, Pemilik: {$data->nama_pemilik}";
            $logQuery = "INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)";
            $logStmt = $conn->prepare($logQuery);
            $logStmt->execute(['aktivitas' => $aktivitas]);

            echo json_encode(["success" => true, "message" => "Member berhasil ditambahkan."]);
        }
        else {
            throw new Exception("Gagal menambahkan member.");
        }
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Update member status or expiration
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->id_member)) {
            throw new Exception("ID Member diperlukan.");
        }

        if (isset($data->action) && $data->action === 'toggle_status') {
            // Toggle active/inactive
            $query = "UPDATE tb_member SET status_member = IF(status_member='aktif', 'nonaktif', 'aktif') WHERE id_member = :id_member";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(":id_member", $data->id_member);
            $stmt->execute();

            // Log aktifitas
            $aktivitas = "Mengubah status member ID: {$data->id_member}";
            $logQuery = "INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)";
            $logStmt = $conn->prepare($logQuery);
            $logStmt->execute(['aktivitas' => $aktivitas]);

            echo json_encode(["success" => true, "message" => "Status member berhasil diubah."]);
        }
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
