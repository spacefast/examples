<?php
// Studio's PHP server doesn't interpret .htaccess. Store local uploads beside
// the disposable WordPress site, outside the document root, as Spacefast does.
if (defined('ABSPATH') && is_file(dirname(ABSPATH) . '/owner.json') && is_file(ABSPATH . 'wp-content/database/.ht.sqlite')) {
    add_filter('sp_private_dir', static fn (): string => dirname(ABSPATH) . '/private-files');
}
