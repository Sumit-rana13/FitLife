<?php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

$in = $_POST ?: jsonInput();
$token = (string)($in['token'] ?? '');
$new   = (string)($in['new_password'] ?? '');

if ($token === '' || $new === '') out(['ok'=>false,'error'=>'MISSING_FIELDS'], 422);

// Same password policy as register
$ok = strlen($new) >= 8 && preg_match('/[A-Z]/',$new) && preg_match('/[a-z]/',$new) && preg_match('/\d/',$new) && preg_match('/[^A-Za-z0-9]/',$new);
if (!$ok) out(['ok'=>false,'error'=>'Weak password'], 422);

$hashTok = hash('sha256', $token);

// Fetch token row
$st = $pdo->prepare("SELECT pr.id, pr.user_id, pr.expires_at, pr.used FROM password_resets pr WHERE pr.token_hash=? LIMIT 1");
$st->execute([$hashTok]);
$row = $st->fetch();
if (!$row || (int)$row['used'] === 1 || new DateTime($row['expires_at']) < new DateTime()) {
  out(['ok'=>false,'error'=>'Invalid or expired token'], 400);
}

// Update password
$pwdHash = password_hash($new, PASSWORD_DEFAULT);
$pdo->beginTransaction();
try {
  $pdo->prepare("UPDATE users SET password_hash=? WHERE id=?")->execute([$pwdHash, $row['user_id']]);
  $pdo->prepare("UPDATE password_resets SET used=1 WHERE id=?")->execute([$row['id']]);
  $pdo->commit();
} catch (Throwable $e) {
  $pdo->rollBack();
  out(['ok'=>false,'error'=>'Reset failed'], 500);
}

out(['ok'=>true,'message'=>'Password updated. Please login.']);
