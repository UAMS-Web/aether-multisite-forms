<?php

declare(strict_types=1);

use Statamic\Query\EloquentQueryBuilder;
use Statamic\Stache\Query\SubmissionQueryBuilder;
use UAMSWeb\Aether\Forms\Multisite\Forms\SubmissionSiteColumn;

it('queries the stored site through the appropriate storage driver column', function (): void {
    $stache = Mockery::mock(SubmissionQueryBuilder::class);
    $eloquent = Mockery::mock(EloquentQueryBuilder::class);
    if (! $stache instanceof SubmissionQueryBuilder || ! $eloquent instanceof EloquentQueryBuilder) {
        throw new RuntimeException('The submission query builders did not load.');
    }

    expect(SubmissionSiteColumn::for($stache))->toBe('data->_site')
        ->and(SubmissionSiteColumn::for($eloquent))->toBe('_site');
});
