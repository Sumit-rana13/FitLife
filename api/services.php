<?php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($method) {
  case 'GET':
    if ($id) {
      $st = $pdo->prepare("SELECT * FROM services WHERE id=?");
      $st->execute([$id]);
      $row = $st->fetch();
      if (!$row) out(['ok'=>false,'error'=>'Not found'], 404);
      out(['ok'=>true,'item'=>$row]);
    } else {
      $st = $pdo->query("SELECT * FROM services WHERE is_active=1 ORDER BY id DESC");
      out(['ok'=>true,'items'=>$st->fetchAll()]);
    }

  case 'POST': // (optionally guard with requireAuth for admins)
    $in = $_POST ?: jsonInput();
    $name = trim($in['name'] ?? '');
    if ($name==='') out(['ok'=>false,'error'=>'name required'], 422);

    $desc = $in['description'] ?? null;
    $cat  = $in['category'] ?? null;
    $price = is_numeric($in['price'] ?? null) ? (float)$in['price'] : 0;
    $dur   = is_numeric($in['duration_min'] ?? null) ? (int)$in['duration_min'] : 60;
    $active = isset($in['is_active']) ? (int)!!$in['is_active'] : 1;

    $st = $pdo->prepare("INSERT INTO services (name,description,category,price,duration_min,is_active) VALUES (?,?,?,?,?,?)");
    $st->execute([$name,$desc,$cat,$price,$dur,$active]);
    $newId = (int)$pdo->lastInsertId();

    $st = $pdo->prepare("SELECT * FROM services WHERE id=?");
    $st->execute([$newId]);
    out(['ok'=>true,'item'=>$st->fetch()], 201);

  case 'PUT':
  case 'PATCH':
    if (!$id) out(['ok'=>false,'error'=>'id required'], 400);
    $in = jsonInput();
    $fields=[]; $params=[];
    foreach (['name','description','category'] as $f) {
      if (array_key_exists($f,$in)) { $fields[]="$f = ?"; $params[] = $in[$f]; }
    }
    if (array_key_exists('price',$in))        { if(!is_numeric($in['price'])) out(['ok'=>false,'error'=>'price number'],422); $fields[]='price=?'; $params[]=$in['price']; }
    if (array_key_exists('duration_min',$in)) { if(!is_numeric($in['duration_min'])) out(['ok'=>false,'error'=>'duration number'],422); $fields[]='duration_min=?'; $params[]=$in['duration_min']; }
    if (array_key_exists('is_active',$in))    { $fields[]='is_active=?'; $params[]=(int)!!$in['is_active']; }
    if (!$fields) out(['ok'=>false,'error'=>'nothing to update'], 400);
    $params[]=$id;

    $sql = "UPDATE services SET ".implode(', ',$fields)." WHERE id=?";
    $pdo->prepare($sql)->execute($params);

    $st=$pdo->prepare("SELECT * FROM services WHERE id=?"); $st->execute([$id]);
    out(['ok'=>true,'item'=>$st->fetch()]);

  case 'DELETE':
    if (!$id) out(['ok'=>false,'error'=>'id required'], 400);
    $pdo->prepare("DELETE FROM services WHERE id=?")->execute([$id]);
    out(['ok'=>true,'deleted'=>$id]);

  default: out(['ok'=>false,'error'=>'Method not allowed'], 405);
}
