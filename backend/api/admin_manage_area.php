<?php
// File: backend/api/admin_manage_area.php
// Updated: tambah support jenis_kendaraan per area

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        // Jika ada filter ?jenis=motor | mobil | all
        $jenis_filter = isset($_GET['jenis']) ? $_GET['jenis'] : null;

        $query = "SELECT a.id_area, a.nama_area, a.kapasitas, a.jenis_kendaraan,
                  (SELECT COUNT(*) FROM tb_transaksi WHERE id_area = a.id_area AND status = 'masuk') as terisi 
                  FROM tb_area_parkir a";

        if ($jenis_filter && in_array($jenis_filter, ['motor', 'mobil', 'lainnya'])) {
            $query .= " WHERE a.jenis_kendaraan = :jenis OR a.jenis_kendaraan = 'all'";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(":jenis", $jenis_filter);
        } else {
            $stmt = $conn->prepare($query);
        }

        $stmt->execute();

        $areas = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            // fallback: kalau kolom belum ada, set default 'all'
            if (!isset($row['jenis_kendaraan'])) $row['jenis_kendaraan'] = 'all';
            array_push($areas, $row);
        }

        echo json_encode(["success" => true, "data" => $areas]);
    }
    elseif ($method === 'PUT') {
        $data = json_decode(file_get_contents("php://input"));

        if (!empty($data->id_area) && !empty($data->kapasitas)) {
            // Bisa juga update jenis_kendaraan sekaligus
            $jenis = isset($data->jenis_kendaraan) ? $data->jenis_kendaraan : null;

            if ($jenis) {
                $query = "UPDATE tb_area_parkir SET kapasitas = :kapasitas, jenis_kendaraan = :jenis WHERE id_area = :id_area";
                $stmt  = $conn->prepare($query);
                $stmt->bindParam(":kapasitas", $data->kapasitas);
                $stmt->bindParam(":jenis",     $jenis);
                $stmt->bindParam(":id_area",   $data->id_area);
            } else {
                $query = "UPDATE tb_area_parkir SET kapasitas = :kapasitas WHERE id_area = :id_area";
                $stmt  = $conn->prepare($query);
                $stmt->bindParam(":kapasitas", $data->kapasitas);
                $stmt->bindParam(":id_area",   $data->id_area);
            }

            if ($stmt->execute()) {
                $id_user   = isset($data->id_user) ? $data->id_user : null;
                $aktivitas = "Admin mengubah area ID " . $data->id_area . " kapasitas=" . $data->kapasitas
                             . ($jenis ? " tipe=$jenis" : "");
                $stmtLog   = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (:id_user, :aktivitas)");
                $stmtLog->bindParam(":id_user",   $id_user);
                $stmtLog->bindParam(":aktivitas", $aktivitas);
                $stmtLog->execute();

                echo json_encode(["success" => true, "message" => "Area berhasil diupdate."]);
            } else {
                echo json_encode(["success" => false, "message" => "Gagal update area."]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Data tidak lengkap."]);
        }
    }
}
catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
