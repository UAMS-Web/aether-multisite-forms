<?php

declare(strict_types=1);

use Statamic\Addons\Manifest;
use UAMSWeb\Aether\Forms\Multisite\Tests\TestCase;

/**
 * Each parallel worker writes its own add-on manifest, so two workers never
 * rewrite one `addons.php` at the same time (#367).
 *
 * @command  vendor/bin/pest tests/Integration/ParallelManifestTest.php --parallel --processes=4
 */
test('each worker token gets its own add-on manifest', function (): void {
    expect(TestCase::addonsCachePath('2'))->toBe('bootstrap/cache/test_2_addons.php')
        ->and(TestCase::addonsCachePath(3))->toBe('bootstrap/cache/test_3_addons.php')
        ->and(TestCase::addonsCachePath(null))->toBeNull();
});

test('the application in this run uses the add-on manifest for its own token', function (): void {
    // Boot again from a clean variable, as the first test in a worker does
    unset($_SERVER['STATAMIC_ADDONS_CACHE']);
    $this->refreshApplication();

    // In a parallel run the worker's own file, and Statamic's usual one in a serial run
    $expected = TestCase::addonsCachePath($_SERVER['TEST_TOKEN'] ?? null) ?? 'bootstrap/cache/addons.php';

    expect(app(Manifest::class)->manifestPath)->toBe(app()->basePath($expected));
});
