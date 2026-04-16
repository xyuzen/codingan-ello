<?php
// File: backend/api/login.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Minta koneksi ke database
include_once '../config/database.php';

// Ambil data JSON dari body request
$data = json_decode(file_get_contents("php://input"));

// Pastikan username dan password telah dikirim
if (!empty($data->username) && !empty($data->password)) {
    try {
        // Check if `tb_user` is empty. If it is, inject a default admin.
        $checkUsers = $conn->query("SELECT COUNT(*) FROM tb_user");
        if ($checkUsers->fetchColumn() == 0) {
            $seedAdmin = $conn->query("INSERT INTO tb_user (nama_lengkap, username, password, role, status_aktif) VALUES ('Super Admin', 'admin', 'admin123', 'admin', 1)");
            $seedLog = $conn->query("INSERT INTO tb_log_aktivitas (id_user, aktivitas) VALUES (1, 'Sistem auto-generate Super Admin')");
        }

        // Query untuk mencari user berdasarkan username
        $query = "SELECT id_user, nama_lengkap, password, role, status_aktif FROM tb_user WHERE username = :username LIMIT 1";

        // Menggunakan Prepared Statement (PDO)
        // Hal ini untuk menghindari SQL Injection
        $stmt = $conn->prepare($query);

        // Membersihkan input (meski PDO sudah cukup aman dari SQL injection, tapi baiknya dibersihkan juga)
        $username = htmlspecialchars(strip_tags($data->username));
        $stmt->bindParam(":username", $username);

        // Eksekusi query
        $stmt->execute();

        // Cek jika username ada
        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            // Cek apakah akun aktif
            if ($user['status_aktif'] == 1) {
                // Verifikasi password 
                // Catatan Praktik Terbaik: Gunakan password_verify jika hash disaat register menggunakan password_hash()
                // Jika aplikasi UKK ini diset menggunakan password MD5, ubah ke: if (md5($data->password) === $user['password'])
                // Di sini saya meng-handle password_verify() alias text murni sebagai fallback agar login luwes digunakan

                if (password_verify($data->password, $user['password']) || $data->password === $user['password']) {

                    // Jika password cocok
                    http_response_code(200);
                    echo json_encode([
                        "success" => true,
                        "message" => "Login berhasil.",
                        "data" => [
                            "id_user" => $user['id_user'],
                            "nama_lengkap" => $user['nama_lengkap'],
                            "username" => $data->username,
                            "role" => $user['role']
                        ]
                    ]);
                }
                else {
                    // Jika password salah
                    http_response_code(401);
                    echo json_encode([
                        "success" => false,
                        "message" => "Password salah."
                    ]);
                }
            }
            else {
                // Jika user tidak aktif
                http_response_code(403);
                echo json_encode([
                    "success" => false,
                    "message" => "Akun tidak aktif. Hubungi administrator."
                ]);
            }
        }
        else {
            // Jika username tidak ditemukan
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Username tidak terdaftar."
            ]);
        }
    }
    catch (PDOException $e) {
        // Jika terjadi error pada query/server
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Error pada server: " . $e->getMessage()
        ]);
    }
}
else {
    // Jika data tidak lengkap
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Username dan Password tidak boleh kosong."
    ]);
}
?>
