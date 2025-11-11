<?php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

if (!uid()) out(['ok'=>true,'user'=>null]); // not logged-in but ok=true for UX

$st = $pdo->prepare("SELECT id, full_name, email, phone, created_at, last_login FROM users WHERE id=?");
$st->execute([uid()]);
out(['ok'=>true,'user'=>$st->fetch()]);
