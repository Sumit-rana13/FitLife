<?php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

$in = $_POST ?: jsonInput();
$email = strtolower(trim((string)($in['email'] ?? '')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(['ok'=>false,'error'=>'Invalid email'], 422);

// Find user (do not reveal if not found)
$st = $pdo->prepare("SELECT id FROM users WHERE email=?");
$st->execute([$email]);
$u = $st->fetch();
if (!$u) { out(['ok'=>true,'message'=>'If email exists, a reset token will be sent']); }

// Create token (store hash)
$raw = bin2hex(random_bytes(16));     // show to user (since no email service)
$hash = hash('sha256', $raw);
$exp  = (new DateTime('+30 minutes'))->format('Y-m-d H:i:s');

// Invalidate previous un-used tokens (optional)
$pdo->prepare("UPDATE password_resets SET used=1 WHERE user_id=? AND used=0")->execute([$u['id']]);

$ins = $pdo->prepare("INSERT INTO password_resets (user_id, token_hash, expires_at, used) VALUES (?,?,?,0)");
$ins->execute([$u['id'], $hash, $exp]);

// In production: email $raw to user. For demo return token.
out(['ok'=>true,'token'=>$raw,'expires_in_minutes'=>30]);
