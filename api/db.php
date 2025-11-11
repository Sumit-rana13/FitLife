<?php
// api/db.php
$host = '127.0.0.1';     // XAMPP default
$db   = 'fitlife_gym';   // schema.sql me jo DB use kiya
$user = 'root';          // XAMPP default
$pass = '';              // XAMPP default blank
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
  PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
  PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
  $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
  http_response_code(500);
  header('Content-Type: application/json');
  echo json_encode(['ok' => false, 'error' => 'DB connect failed']);
  exit;
}
