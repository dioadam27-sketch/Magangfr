<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Suppress deprecated warnings from libraries to avoid breaking JSON response
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE & ~E_WARNING);

// --- CONFIGURATION ---
define('ENCRYPTION_KEY', 'Dirpen-UNAIR-Secure-Key-2025-v1');
define('ENCRYPTION_METHOD', 'AES-256-CBC');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host = '127.0.0.1'; 
$db_name = 'pkkiipendidikanu_frmagang';
$db_user = 'pkkiipendidikanu_dioarsip';
$db_pass = '@Dioadam27';

try {
    $dsn = "mysql:host=$host;dbname=$db_name;charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Koneksi Database Gagal"]);
    exit();
}

// --- ENCRYPTION HELPERS ---

function encryptData($data) {
    if (empty($data)) return null;
    $key = hash('sha256', ENCRYPTION_KEY);
    $iv = openssl_random_pseudo_bytes(openssl_cipher_iv_length(ENCRYPTION_METHOD));
    $encrypted = openssl_encrypt($data, ENCRYPTION_METHOD, $key, 0, $iv);
    // Return format: IV:EncryptedData (Base64 encoded)
    return base64_encode($iv . '::' . $encrypted);
}

function decryptData($data) {
    if (empty($data)) return null;
    
    // 1. Try JSON Decode first (Backward Compatibility for plain JSON arrays)
    $json = json_decode($data);
    if ($json !== null && json_last_error() === JSON_ERROR_NONE) {
        return $data; // Return original string, client will JSON.parse it
    }

    // 2. Try Decrypt
    $decoded = base64_decode($data);
    if (strpos($decoded, '::') !== false) {
        $key = hash('sha256', ENCRYPTION_KEY);
        list($iv, $encrypted) = explode('::', $decoded, 2);
        return openssl_decrypt($encrypted, ENCRYPTION_METHOD, $key, 0, $iv);
    }
    
    // 3. Fallback (Maybe it was just a string but not JSON)
    return $data; 
}

// --- HANDLERS ---

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'get_user': handleGetUser($pdo); break;
    case 'login': handleRegister($pdo); break;
    case 'attendance': handleAttendance($pdo); break;
    case 'history': handleHistory($pdo); break;
    case 'admin_all_history': handleAdminAllHistory($pdo); break;
    case 'delete_attendance': handleDeleteAttendance($pdo); break;
    case 'update_attendance': handleUpdateAttendance($pdo); break;
    default:
        echo json_encode(["status" => "online", "message" => "Direktorat Pendidikan API (Privacy Mode)"]);
        break;
}

// --- MIGRATION HELPER ---
function checkAndCreateWorkFileColumn($pdo) {
    try {
        $stmt = $pdo->query("SHOW COLUMNS FROM attendance_records LIKE 'work_file_link'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE attendance_records ADD COLUMN work_file_link TEXT DEFAULT NULL");
        }
    } catch (Exception $e) {
        // Ignore error if column already exists or permission denied
    }
}
// Run migration check on every request (simple approach for this environment)
checkAndCreateWorkFileColumn($pdo);

function handleGetUser($pdo) {
    // Trim input NIM to avoid whitespace mismatch
    $nim = trim($_GET['nim'] ?? '');
    if (empty($nim)) { http_response_code(400); exit(); }
    
    $stmt = $pdo->prepare("SELECT * FROM users WHERE nim = ?");
    $stmt->execute([$nim]);
    $user = $stmt->fetch();
    
    if ($user) {
        // Decrypt descriptor before sending to client
        if (isset($user['face_descriptor'])) {
            $decryptedJson = decryptData($user['face_descriptor']);
            $user['faceDescriptor'] = json_decode($decryptedJson);
        }
        
        $user['avatarUrl'] = $user['avatar_url'];
        // Privacy: Do not return reference image
        $user['referenceImage'] = null; 
        
        // Remove sensitive columns from response
        unset($user['face_descriptor']);
        unset($user['reference_image']);
        unset($user['db_pass']); 
        
        echo json_encode(["success" => true, "user" => $user]);
    } else {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "NIM tidak ditemukan"]);
    }
}

function handleRegister($pdo) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Validate and Clean Data
    $data['nim'] = trim($data['nim']);
    $data['name'] = trim($data['name']);

    // Privacy: Encrypt the descriptor
    $faceDescriptorJson = isset($data['faceDescriptor']) ? json_encode($data['faceDescriptor']) : null;
    $encryptedDescriptor = $faceDescriptorJson ? encryptData($faceDescriptorJson) : null;
    
    $referenceImage = null; 

    $stmt = $pdo->prepare("SELECT id FROM users WHERE nim = ?");
    $stmt->execute([$data['nim']]);
    
    if ($stmt->fetch()) {
        $sql = "UPDATE users SET name = ?, department = ?, avatar_url = ?, reference_image = ?, face_descriptor = ?, updated_at = NOW() WHERE nim = ?";
        $pdo->prepare($sql)->execute([
            $data['name'], 
            $data['department'], 
            $data['avatarUrl'], 
            $referenceImage, 
            $encryptedDescriptor, 
            $data['nim']
        ]);
    } else {
        $sql = "INSERT INTO users (nim, name, department, role, avatar_url, reference_image, face_descriptor) VALUES (?, ?, ?, ?, ?, ?, ?)";
        $pdo->prepare($sql)->execute([
            $data['nim'], 
            $data['name'], 
            $data['department'], 
            $data['role'] ?? 'Mahasiswa Magang', 
            $data['avatarUrl'], 
            $referenceImage, 
            $encryptedDescriptor 
        ]);
    }
    echo json_encode(["success" => true]);
}

function handleAttendance($pdo) {
    $data = json_decode(file_get_contents("php://input"), true);
    $timestampSeconds = $data['timestamp'] / 1000; // JS Timestamp (ms) to Unix (seconds)
    
    $imageData = null; 

    $sql = "INSERT INTO attendance_records (user_nim, type, timestamp, image_data, ai_comment, tasks, work_file_link) VALUES (?, ?, FROM_UNIXTIME(?), ?, ?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $data['nim'],
        $data['type'],
        $timestampSeconds,
        $imageData, 
        $data['aiComment'] ?? 'Data Tercatat',
        $data['tasks'] ?? null,
        $data['workFileLink'] ?? null
    ]);
    echo json_encode(["success" => true, "id" => $pdo->lastInsertId()]);
}

function handleHistory($pdo) {
    $nim = $_GET['nim'] ?? null;
    // Use UNIX_TIMESTAMP to strictly return epoch seconds to avoid Timezone Drift between Server and Client
    $sql = "SELECT id, type, UNIX_TIMESTAMP(timestamp) as ts_seconds, ai_comment as aiComment, tasks, work_file_link as workFileLink FROM attendance_records WHERE user_nim = ? ORDER BY timestamp DESC LIMIT 100";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$nim]);
    $records = $stmt->fetchAll();
    
    $formatted = array_map(function($r) {
        return [
            'id' => (string)$r['id'],
            'timestamp' => $r['ts_seconds'] * 1000, // Convert back to ms for JS Date
            'type' => $r['type'],
            'imageUrl' => '', 
            'aiComment' => $r['aiComment'],
            'tasks' => $r['tasks'],
            'workFileLink' => $r['workFileLink']
        ];
    }, $records);
    echo json_encode($formatted);
}

function handleAdminAllHistory($pdo) {
    // Added u.department to the query
    $sql = "SELECT r.id, r.user_nim as nim, u.name, u.department, r.type, UNIX_TIMESTAMP(r.timestamp) as ts_seconds, r.ai_comment as aiComment, r.tasks, r.work_file_link as workFileLink 
            FROM attendance_records r 
            JOIN users u ON r.user_nim = u.nim 
            ORDER BY r.timestamp DESC LIMIT 500";
    $stmt = $pdo->query($sql);
    $records = $stmt->fetchAll();
    
    $formatted = array_map(function($r) {
        return [
            'id' => (string)$r['id'],
            'nim' => $r['nim'],
            'name' => $r['name'],
            'department' => $r['department'], // Added department to response
            'timestamp' => $r['ts_seconds'] * 1000,
            'type' => $r['type'],
            'aiComment' => $r['aiComment'],
            'tasks' => $r['tasks'],
            'workFileLink' => $r['workFileLink']
        ];
    }, $records);
    echo json_encode($formatted);
}

function handleDeleteAttendance($pdo) {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "ID diperlukan"]);
        return;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM attendance_records WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["success" => true]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }
}

function handleUpdateAttendance($pdo) {
    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "ID diperlukan"]);
        return;
    }

    try {
        $fields = [];
        $params = [];

        if (isset($data['timestamp'])) {
            $fields[] = "timestamp = FROM_UNIXTIME(?)";
            $params[] = $data['timestamp'] / 1000;
        }
        if (isset($data['type'])) {
            $fields[] = "type = ?";
            $params[] = $data['type'];
        }
        if (isset($data['tasks'])) {
            $fields[] = "tasks = ?";
            $params[] = $data['tasks'];
        }
        if (isset($data['workFileLink'])) {
            $fields[] = "work_file_link = ?";
            $params[] = $data['workFileLink'];
        }

        if (empty($fields)) {
            echo json_encode(["success" => true, "message" => "Nothing to update"]);
            return;
        }

        $params[] = $id;
        $sql = "UPDATE attendance_records SET " . implode(", ", $fields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        echo json_encode(["success" => true]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }
}
?>