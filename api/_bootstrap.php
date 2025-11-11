<?php
// api/_bootstrap.php
require __DIR__.'/helpers.php';
require __DIR__.'/db.php';

// Aliases used by some endpoints
function json($data, int $status = 200) { out($data, $status); }
function clean($s) { return is_string($s) ? trim($s) : $s; }
function read_json_or_form() { return $_POST ?: jsonInput(); }
function require_login() { return requireAuth(); }
function require_csrf() { /* CSRF check not used for now */ }




