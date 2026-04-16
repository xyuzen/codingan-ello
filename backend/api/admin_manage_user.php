<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch all users
        $query = "SELECT id_user, nama_lengkap, username, role, status_aktif FROM tb_user ORDER BY id_user DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();

        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["success" => true, "data" => $users]);
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Add new user
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->nama_lengkap) || empty($data->username) || empty($data->password) || empty($data->role)) {
            throw new Exception("Data pengguna tidak lengkap.");
        }

        // Cek username duplikat
        $check = $conn->prepare("SELECT id_user FROM tb_user WHERE username = :username");
        $check->execute(['username' => $data->username]);
        if ($check->rowCount() > 0) {
            throw new Exception("Username sudah digunakan.");
        }

        $query = "INSERT INTO tb_user (nama_lengkap, username, password, role, status_aktif) 
                  VALUES (:nama, :user, :pass, :role, 1)";
        $stmt = $conn->prepare($query);
        $stmt->execute([
            'nama' => $data->nama_lengkap,
            'user' => $data->username,
            // Simpan password plain-text atau hash sesuai kebutuhan 
            // Untuk UKK ini kita simpan plain-text atau password_hash
            'pass' => password_hash($data->password, PASSWORD_BCRYPT),
            'role' => $data->role
        ]);

        // Log
        $logStmt = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)");
        $logStmt->execute(['aktivitas' => "Menambahkan user baru: {$data->username}"]);

        echo json_encode(["success" => true, "message" => "User berhasil ditambahkan."]);
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Update user (e.g., status)
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->id_user) || empty($data->action)) {
            throw new Exception("Permintaan tidak valid.");
        }

        if ($data->action === 'toggle_status') {
            $query = "UPDATE tb_user SET status_aktif = IF(status_aktif=1, 0, 1) WHERE id_user = :id_user";
            $stmt = $conn->prepare($query);
            $stmt->execute(['id_user' => $data->id_user]);

            // Log
            $logStmt = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)");
            $logStmt->execute(['aktivitas' => "Mengubah status aktif user ID: {$data->id_user}"]);

            echo json_encode(["success" => true, "message" => "Status user berhasil diubah."]);
        }
    }
    elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        // Delete user
        $data = json_decode(file_get_contents("php://input"));

        if (empty($data->id_user)) {
            throw new Exception("ID User diperlukan.");
        }

        // Validate not deleting admin/kamu sendiri
        if ($data->id_user == 1) {
            throw new Exception("User Super Admin tidak dapat dihapus!");
        }

        $query = "DELETE FROM tb_user WHERE id_user = :id_user";
        $stmt = $conn->prepare($query);
        $stmt->execute(['id_user' => $data->id_user]);

        // Log
        $logStmt = $conn->prepare("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, :aktivitas)");
        $logStmt->execute(['aktivitas' => "Menghapus user ID: {$data->id_user}"]);

        echo json_encode(["success" => true, "message" => "User berhasil dihapus."]);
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
