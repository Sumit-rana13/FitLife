<?php
require __DIR__.'/_bootstrap.php';

$data = read_json_or_form();
$email = strtolower(clean($data['email'] ?? ''));
$password = (string)($data['password'] ?? '');

if (!$email || !$password) json(['ok'=>false,'error'=>'MISSING_FIELDS'], 422);

$stmt = $pdo->prepare("SELECT id, full_name, password_hash, email FROM users WHERE email=?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
  json(['ok'=>false,'error'=>'BAD_CREDENTIALS'], 401);
}

// ---- Secure: rotate session id on login ----
if (session_status() === PHP_SESSION_NONE) session_start();
session_regenerate_id(true);

$_SESSION['uid'] = (int)$user['id'];
$pdo->prepare("UPDATE users SET last_login=NOW() WHERE id=?")->execute([$_SESSION['uid']]);

json(['ok'=>true,'user'=>['full_name'=>$user['full_name'],'email'=>$user['email']]]);
