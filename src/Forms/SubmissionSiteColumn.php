<?php

declare(strict_types=1);

namespace UAMSWeb\Aether\Forms\Multisite\Forms;

use Statamic\Query\Builder;
use Statamic\Query\EloquentQueryBuilder;

final class SubmissionSiteColumn
{
    /** Query the stored value, not Forms 2's site() fallback to the default site. */
    public static function for(Builder|EloquentQueryBuilder $query): string
    {
        return $query instanceof EloquentQueryBuilder || ! FormsVersion::usesConnections()
            ? RecordSubmitSite::KEY
            : 'data->'.RecordSubmitSite::KEY;
    }
}
