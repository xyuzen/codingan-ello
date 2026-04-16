// File: frontend/src/services/api.js
const API_URL = 'http://localhost/iniukk/backend/api';

export const loginUser = async (credentials) => {
    try {
        const response = await fetch(`${API_URL}/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error login:", error);
        return { success: false, message: "Network Error" };
    }
};

export const submitEntry = async (data) => {
    try {
        const response = await fetch(`${API_URL}/transaksi_masuk.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error submitEntry:", error);
        return { success: false, message: "Network Error" };
    }
};
export const submitExit = async (data) => {
    try {
        const response = await fetch(`${API_URL}/transaksi_keluar.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error submitExit:", error);
        return { success: false, message: "Network Error" };
    }
};
export const getAdminStats = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_dashboard_stats.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getAdminStats:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getAdminLogs = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_get_activities.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getAdminLogs:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getAreas = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_area.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getAreas:", error);
        return { success: false, message: "Network Error" };
    }
};

// Ambil area berdasarkan jenis kendaraan (motor/mobil/all)
export const getAreasByType = async (jenis) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_area.php?jenis=${jenis}`);
        return await response.json();
    } catch (error) {
        console.error("API Error getAreasByType:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getTarifs = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_tarif.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getTarifs:", error);
        return { success: false, message: "Network Error" };
    }
};

export const updateAreaContent = async (data) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_area.php`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error updateAreaContent:", error);
        return { success: false, message: "Network Error" };
    }
};

export const updateTarifContent = async (data) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_tarif.php`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error updateTarifContent:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getActiveVehicles = async () => {
    try {
        const response = await fetch(`${API_URL}/get_active_vehicles.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getActiveVehicles:", error);
        return { success: false, message: "Network Error" };
    }
};

// Ambil foto masuk kendaraan berdasarkan id_parkir (untuk verifikasi di gate keluar)
export const getParkingPhoto = async (id_parkir) => {
    try {
        const response = await fetch(`${API_URL}/get_parking_photo.php?id_parkir=${id_parkir}`);
        return await response.json();
    } catch (error) {
        console.error("API Error getParkingPhoto:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getMembers = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_member.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getMembers:", error);
        return { success: false, message: "Network Error" };
    }
};

export const addMember = async (data) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_member.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error addMember:", error);
        return { success: false, message: "Network Error" };
    }
};

export const updateMemberStatus = async (id_member) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_member.php`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id_member: id_member, action: 'toggle_status' })
        });
        return await response.json();
    } catch (error) {
        console.error("API Error updateMemberStatus:", error);
        return { success: false, message: "Network Error" };
    }
};

// --- USER MANAGEMENT (ADMIN) ---
export const getUsers = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_user.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getUsers:", error);
        return { success: false, message: "Network Error" };
    }
};

export const addUser = async (data) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_user.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error addUser:", error);
        return { success: false, message: "Network Error" };
    }
};

export const updateUserStatus = async (id_user) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_user.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_user, action: 'toggle_status' })
        });
        return await response.json();
    } catch (error) {
        console.error("API Error updateUserStatus:", error);
        return { success: false, message: "Network Error" };
    }
};

export const deleteUser = async (id_user) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_user.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_user })
        });
        return await response.json();
    } catch (error) {
        console.error("API Error deleteUser:", error);
        return { success: false, message: "Network Error" };
    }
};

// --- VEHICLE MANAGEMENT (ADMIN) ---
export const getKendaraan = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_kendaraan.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getKendaraan:", error);
        return { success: false, message: "Network Error" };
    }
};

export const updateKendaraan = async (data) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_kendaraan.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("API Error updateKendaraan:", error);
        return { success: false, message: "Network Error" };
    }
};

export const deleteKendaraan = async (id_kendaraan) => {
    try {
        const response = await fetch(`${API_URL}/admin_manage_kendaraan.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_kendaraan })
        });
        return await response.json();
    } catch (error) {
        console.error("API Error deleteKendaraan:", error);
        return { success: false, message: "Network Error" };
    }
};

// --- LAPORAN TRANSAKSI (OWNER) ---
export const getOwnerLaporan = async (startDate, endDate) => {
    try {
        const response = await fetch(`${API_URL}/owner_laporan.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ start_date: startDate, end_date: endDate })
        });
        return await response.json();
    } catch (error) {
        console.error("API Error getOwnerLaporan:", error);
        return { success: false, message: "Network Error" };
    }
};

export const getLiveParking = async () => {
    try {
        const response = await fetch(`${API_URL}/admin_get_live_parking.php`);
        return await response.json();
    } catch (error) {
        console.error("API Error getLiveParking:", error);
        return { success: false, message: "Network Error", data: [] };
    }
};
