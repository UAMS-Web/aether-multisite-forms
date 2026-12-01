<?php

declare(strict_types=1);

namespace UAMSWeb\Aether\Forms\Multisite\Forms;

use ReflectionClass;
use Statamic\Forms\Form;

final class FormsVersion
{
    /** Whether core has the Forms 2 editor and connection APIs. */
    public static function usesConnections(): bool
    {
        return new ReflectionClass(Form::class)->hasMethod('connections');
    }
}
