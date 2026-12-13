<?php
// This runs only inside the disposable SQLite site started by the test.
if ( PHP_SAPI !== 'cli' ) {
    exit(1);
}
$site = getcwd();
if ( ! is_file("$site/wp-content/database/.ht.sqlite") || ! is_dir("$site/wp-content/plugins/spacepress-app-field-school") ) {
    throw new RuntimeException('Run the test with the Field School fixture.');
}
define('DISABLE_WP_CRON', true);
define('WP_HTTP_BLOCK_EXTERNAL', true);
$_SERVER['HTTP_HOST'] = 'localhost';
$_SERVER['REQUEST_METHOD'] = 'GET';
require "$site/wp-load.php";
if ( ! defined('DB_ENGINE') || DB_ENGINE !== 'sqlite' ) {
    throw new RuntimeException('Expected local SQLite.');
}
add_filter('pre_wp_mail', '__return_true');
$request = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);
if ( $request['method'] === 'setup' ) {
    $people = ['editor' => 'editor', 'student' => 'subscriber', 'other' => 'subscriber'];
    $ids = [];
    foreach ( $people as $name => $role ) {
        $id = wp_insert_user([
            'user_login' => $name . '-' . wp_generate_uuid4(),
            'user_pass' => wp_generate_password(),
            'role' => $role,
        ]);
        if ( is_wp_error($id) ) {
            throw new RuntimeException($id->get_error_message());
        }
        $ids[$name] = $id;
    }
    echo wp_json_encode($ids);
    exit;
}

// WordPress resolves permissions as this user for both actions and Abilities.
wp_set_current_user($request['viewer']);
$rest = new WP_REST_Request($request['method'], $request['route']);
$rest->set_body('');
if ( isset($request['body']) ) {
    $rest->set_header('content-type', 'application/json');
    $rest->set_body(wp_json_encode($request['body']));
}
$response = rest_do_request($rest);
// The SpacePress REST facade emits its JSON in the normal WordPress response filter.
ob_start();
$served = apply_filters('rest_pre_serve_request', false, $response, $rest, rest_get_server());
$output = ob_get_clean();
$body = $served ? json_decode($output, true, flags: JSON_THROW_ON_ERROR) : $response->get_data();
echo wp_json_encode(['status' => $response->get_status(), 'body' => $body]);
