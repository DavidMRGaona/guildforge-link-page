<?php

declare(strict_types=1);

namespace Modules\LinkPage\Infrastructure\Services;

use App\Application\Services\LegalPageServiceInterface;
use Illuminate\Support\Facades\Log;
use Modules\LinkPage\Application\Contracts\SiteLegalPagesInterface;
use Modules\LinkPage\Domain\ValueObjects\ClickTarget;
use Throwable;

/**
 * Reads the published legal pages through the core's contract, the same list the site's footer
 * shows. Only slugs the core knows and that can be part of a click id are kept.
 */
final readonly class CoreSiteLegalPages implements SiteLegalPagesInterface
{
    public function __construct(
        private LegalPageServiceInterface $legalPages,
    ) {}

    public function published(): array
    {
        try {
            $published = [];
            foreach ($this->legalPages->getPublishedTitles() as $slug => $title) {
                $slug = (string) $slug;

                if ($this->legalPages->isValidSlug($slug) && ClickTarget::tryLegal($slug) instanceof ClickTarget) {
                    $published[$slug] = $title;
                }
            }

            return $published;
        } catch (Throwable $e) {
            Log::warning('[LinkPage] The legal pages could not be read; the page lists none.', [
                'exception' => $e::class,
            ]);

            return [];
        }
    }
}
