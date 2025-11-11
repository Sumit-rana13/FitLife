<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;
$uid = requireAuth();

function fetchOneOwned(PDO $pdo, int $id, int $uid)
{
  $st = $pdo->prepare("SELECT * FROM bookings WHERE id=? AND user_id=?");
  $st->execute([$id, $uid]);
  return $st->fetch();
}

switch ($method) {

  case 'GET':
    if ($id) {

      $st = $pdo->prepare("
        SELECT b.*, s.name AS service_name, s.price AS service_price
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        WHERE b.id = ? AND b.user_id = ?
      ");
      $st->execute([$id, $uid]);
      $row = $st->fetch();
      if (!$row) out(['ok' => false, 'error' => 'Not found'], 404);
      out(['ok' => true, 'item' => $row]); // ideally exits
    } else {

      $st = $pdo->prepare("
        SELECT b.*, s.name AS service_name, s.price AS service_price
        FROM bookings b
        JOIN services s ON s.id = b.service_id
        WHERE b.user_id = ?
        ORDER BY b.date ASC, b.time ASC
      ");
      $st->execute([$uid]);
      out(['ok' => true, 'items' => $st->fetchAll()]);
    }
    break;

  case 'POST':
    $in = $_POST ?: jsonInput();
    $service_id = (int)($in['service_id'] ?? 0);
    $trainer = trim($in['trainer'] ?? '');
    $date = trim($in['date'] ?? '');
    $time = trim($in['time'] ?? '');
    $notes = trim($in['notes'] ?? '');

    if ($service_id <= 0 || $date === '' || $time === '') {
      out(['ok' => false, 'error' => 'service_id, date (YYYY-MM-DD), time (HH:MM:SS) required'], 422);
    }

    $st = $pdo->prepare("SELECT id FROM services WHERE id=? AND is_active=1");
    $st->execute([$service_id]);
    if (!$st->fetch()) out(['ok' => false, 'error' => 'Invalid service'], 422);

    $st = $pdo->prepare("
      INSERT INTO bookings (user_id,service_id,trainer,date,time,notes)
      VALUES (?,?,?,?,?,?)
    ");
    $st->execute([$uid, $service_id, $trainer ?: null, $date, $time, $notes ?: null]);

    $newId = (int)$pdo->lastInsertId();


    $st = $pdo->prepare("
      SELECT b.*, s.name AS service_name, s.price AS service_price
      FROM bookings b
      JOIN services s ON s.id = b.service_id
      WHERE b.id = ? AND b.user_id = ?
    ");
    $st->execute([$newId, $uid]);
    $row = $st->fetch();

    out(['ok' => true, 'item' => $row], 201);
    break;

  case 'PUT':
  case 'PATCH':
    if (!$id) out(['ok' => false, 'error' => 'id required'], 400);

    // ensure owned
    $st = $pdo->prepare("SELECT 1 FROM bookings WHERE id=? AND user_id=?");
    $st->execute([$id, $uid]);
    if (!$st->fetch()) out(['ok' => false, 'error' => 'Not found'], 404);

    $in = jsonInput();
    $fields = [];
    $params = [];
    foreach (['trainer', 'notes', 'status', 'date', 'time', 'service_id'] as $f) {
      if (array_key_exists($f, $in)) {
        $fields[] = "$f = ?";
        $params[] = $in[$f];
      }
    }
    if (!$fields) out(['ok' => false, 'error' => 'nothing to update'], 400);
    $params[] = $id;
    $params[] = $uid;

    $sql = "UPDATE bookings SET " . implode(', ', $fields) . " WHERE id=? AND user_id=?";
    $pdo->prepare($sql)->execute($params);

    // return updated (joined)
    $st = $pdo->prepare("
      SELECT b.*, s.name AS service_name, s.price AS service_price
      FROM bookings b
      JOIN services s ON s.id = b.service_id
      WHERE b.id = ? AND b.user_id = ?
    ");
    $st->execute([$id, $uid]);
    out(['ok' => true, 'item' => $st->fetch()]);
    break;

  case 'DELETE':
    if (!$id) out(['ok' => false, 'error' => 'id required'], 400);
    $pdo->prepare("DELETE FROM bookings WHERE id=? AND user_id=?")->execute([$id, $uid]);
    out(['ok' => true, 'deleted' => $id]);
    break;

  default:
    out(['ok' => false, 'error' => 'Method not allowed'], 405);
    break;
}
