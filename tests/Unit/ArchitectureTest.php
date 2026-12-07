<?php

declare(strict_types=1);

use UAMSWeb\Aether\Forms\Multisite\Forms\NotAssigned;
use UAMSWeb\Aether\Forms\Multisite\ServiceProvider;

/**
 * Structural rules for the add-on's own code, each paired with a control that
 * shows the matcher sees a use when one exists, so a rule that matches nothing
 * fails instead of passing (#335). `arch()` reads direct references only: a class
 * name built in a string, or reached by dynamic dispatch, is not seen.
 *
 * @command  vendor/bin/pest tests/Unit/ArchitectureTest.php
 */
arch('the add-on uses no class from the host site\'s App namespace')
    ->expect('UAMSWeb\Aether\Forms\Multisite')
    ->not->toUse('App');

// Control for the rule above: the matcher resolves a root namespace, here the framework's, in a class that uses it
arch('the host-site check sees a root namespace where one is used')
    ->expect(ServiceProvider::class)
    ->toUse('Statamic');

arch('the add-on calls no debugging, process or unsafe function')
    ->expect('UAMSWeb\Aether\Forms\Multisite')
    ->not->toUse([
        'dd',
        'dump',
        'var_dump',
        'print_r',
        'ray',
        'die',
        'exit',
        'eval',
        'exec',
        'shell_exec',
        'system',
        'passthru',
        'proc_open',
        'unserialize',
        'extract',
    ]);

// Control for the rule above: the matcher sees a plain function call where one is made
arch('the function check sees a function call where one is made')
    ->expect(NotAssigned::class)
    ->toUse('var_export');
