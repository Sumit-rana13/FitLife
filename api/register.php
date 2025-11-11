<?php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST')
  out(['ok'=>false,'error'=>'Method not allowed'], 405);

$in = $_POST ?: jsonInput();

$name  = trim((string)($in['full_name'] ?? ''));
$email = strtolower(trim((string)($in['email'] ?? '')));
$pass  = (string)($in['password'] ?? '');
$phone = trim((string)($in['phone'] ?? ''));

// ---- Validation ----
if ($name === '' || $email === '' || $pass === '' || $phone === '') {
  out(['ok'=>false,'error'=>'full_name, email, phone, password required'], 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  out(['ok'=>false,'error'=>'Invalid email'], 422);
}
// Password policy
$okLen = strlen($pass) >= 8;
$okU = preg_match('/[A-Z]/', $pass);
$okL = preg_match('/[a-z]/', $pass);
$okD = preg_match('/\d/', $pass);
$okS = preg_match('/[^A-Za-z0-9]/', $pass);
if (!($okLen && $okU && $okL && $okD && $okS)) {
  out(['ok'=>false,'error'=>'Password must be 8+ chars incl. upper, lower, digit, symbol'], 422);
}

// Phone normalize (digits only) and validate length 10–15
$phone_digits = preg_replace('/\D+/', '', $phone);
if (strlen($phone_digits) < 10 || strlen($phone_digits) > 15) {
  out(['ok'=>false,'error'=>'Invalid phone number'], 422);
}

// ---- Uniqueness (email) ----
$chk = $pdo->prepare("SELECT 1 FROM users WHERE email=?");
$chk->execute([$email]);
if ($chk->fetch()) {
  out(['ok'=>false,'error'=>'Email already exists'], 409);
}

// ---- Create user ----
$hash = password_hash($pass, PASSWORD_DEFAULT);
try {
  $st = $pdo->prepare("INSERT INTO users (full_name,email,password_hash,phone) VALUES (?,?,?,?)");
  // ✅ store normalized phone (digits only) OR use original $phone if you want formatting
  $st->execute([$name,$email,$hash,$phone_digits]);
  out(['ok'=>true,'message'=>'Registered']);
} catch (PDOException $e) {
  if ($e->getCode()==='23000') out(['ok'=>false,'error'=>'Email already exists'], 409);
  out(['ok'=>false,'error'=>'Register failed'], 500);
}
