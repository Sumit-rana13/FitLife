<?php
// api/helpers.php

// JSON by default
header("Content-Type: application/json");

// CORS (same-origin me needed nahi, but harmless)
header("Access-Control-Allow-Origin: http://127.0.0.1");
header("Vary: Origin");
header("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// ---- Secure session cookie (set before session_start) ----
$secure = false; // HTTP on localhost; HTTPS ho to true karo
session_set_cookie_params([
  'lifetime' => 0,            // session cookie
  'path' => '/',
  'domain' => '',             // default
  'secure' => $secure,
  'httponly' => true,
  'samesite' => 'Lax',
]);

if (session_status() === PHP_SESSION_NONE) session_start();

// --------------- Helpers ---------------
function jsonInput(): array {
  $raw = file_get_contents('php://input');
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}
function out($data, int $status = 200): void {
  http_response_code($status);
  echo json_encode($data);
  exit;
}
function uid(): ?int { return $_SESSION['uid'] ?? null; }
function requireAuth(): int {
  if (!isset($_SESSION['uid'])) out(['ok'=>false,'error'=>'Unauthorized'], 401);
  return (int)$_SESSION['uid'];
}
