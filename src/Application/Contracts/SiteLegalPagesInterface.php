<?php

declare(strict_types=1);

namespace Modules\LinkPage\Application\Contracts;

/**
 * The legal pages the site has published (legal notice, privacy and cookie policies…). The page
 * has no site footer, so it lists them itself (link-page#64).
 */
interface SiteLegalPagesInterface
{
    /**
     * Each published page in the site's usual order, keyed by its slug. Never throws: when the
     * pages cannot be read, none is listed, so the page still answers and no click counts for
     * them.
     *
     * @return array<string, string> slug => title
     */
    public function published(): array;
}
