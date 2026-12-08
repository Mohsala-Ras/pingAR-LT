<?php
declare(strict_types=1);
require dirname(__DIR__) . '/app/bootstrap.php';
rb_session(); $_SESSION = []; session_destroy();
header('Location: ' . rb_base() . '/');
