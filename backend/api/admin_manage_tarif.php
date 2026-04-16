<?php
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
        $query = "SELECT * FROM tb_tarif";
        $stmt = $conn->prepare($query);
        $stmt->execute();

        $tarifs = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            array_push($tarifs, $row);
        }

        echo json_encode(["success" => true, "data" => $tarifs]);
    }
    else if ($method === 'PUT') {
        $data = json_decode(file_get_contents("php://input"));

        if (!empty($data->id_tarif) && !empty($data->tarif_per_jam)) {
            $query = "UPDATE tb_tarif SET tarif_per_jam = :tarif_per_jam WHERE id_tarif = :id_tarif";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(":tarif_per_jam", $data->tarif_per_jam);
            $stmt->bindParam(":id_tarif", $data->id_tarif);

            if ($stmt->execute()) {
                // Log the activity
                $id_user = isset($data->id_user) ? $data->id_user : null;
                $aktivitas = "Admin mengubah harga tarif ID " . $data->id_tarif . " menjadi " . $data->tarif_per_jam;
                $queryLog = "INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (:id_user, :aktivitas)";
                $stmtLog = $conn->prepare($queryLog);
                $stmtLog->bindParam(":id_user", $id_user);
                $stmtLog->bindParam(":aktivitas", $aktivitas);
                $stmtLog->execute();

                echo json_encode(["success" => true, "message" => "Tarif berhasil diupdate."]);
            }
            else {
                echo json_encode(["success" => false, "message" => "Gagal update tarif."]);
            }
        }
        else {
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
