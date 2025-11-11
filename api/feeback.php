<!-- <?php
require __DIR__.'/_bootstrap.php';
$uid = require_login();
require_csrf();

$data = read_json_or_form();
$rating = (int)($data['rating'] ?? 0);
$category = clean($data['category'] ?? '');
$comment = clean($data['comment'] ?? '');

if ($rating < 1 || $rating > 5) json(['ok'=>false,'error'=>'BAD_RATING'], 422);

$pdo->prepare("INSERT INTO feedback (user_id, rating, category, comment) VALUES (?,?,?,?)")
    ->execute([$uid, $rating, $category, $comment]);

json(['ok'=>true,'message'=>'FEEDBACK_SUBMITTED']);
