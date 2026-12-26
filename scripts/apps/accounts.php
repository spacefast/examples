<?php
// This fixture runs on the CLI only, in the fresh SQLite site created by the flow.
if (PHP_SAPI !== 'cli' || !is_file('wp-content/database/.ht.sqlite') || !is_file('../owner.json')) {
    throw new RuntimeException('Expected an isolated Studio site.');
}
define('DISABLE_WP_CRON', true);
define('WP_HTTP_BLOCK_EXTERNAL', true);
$_SERVER['HTTP_HOST'] = '127.0.0.1';
$_SERVER['REQUEST_METHOD'] = 'GET';
require getcwd() . '/wp-load.php';
if (!defined('DB_ENGINE') || DB_ENGINE !== 'sqlite') {
    throw new RuntimeException('Expected local SQLite.');
}
add_filter('pre_wp_mail', '__return_true');

$ids = ['adminId' => get_user_by('login', 'admin')->ID];
$passwords = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);
foreach (['member' => 'Maya Chen', 'other' => 'Noah Patel', 'editor' => 'Sam Taylor'] as $login => $name) {
    $id = wp_insert_user([
        'user_login' => $login,
        'user_email' => $login . '@example.com',
        'display_name' => $name,
        'user_pass' => $passwords[$login],
        'role' => $login === 'editor' ? 'editor' : 'subscriber',
    ]);
    if (is_wp_error($id)) {
        throw new RuntimeException($id->get_error_message());
    }
    $ids[$login . 'Id'] = $id;
}
echo wp_json_encode($ids);
