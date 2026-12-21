<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Support;

use App\Application\DTOs\Response\LegalPageResponseDTO;
use App\Application\Services\LegalPageServiceInterface;
use RuntimeException;

/**
 * The core's legal pages as the test publishes them (slug => title, in the core's order), or a
 * contract that fails, to check the page still answers without them.
 */
final class FakeLegalPages implements LegalPageServiceInterface
{
    /**
     * @param  array<string, string>  $published
     */
    public function __construct(
        private array $published = [],
        private readonly bool $fails = false,
    ) {}

    /**
     * @param  array<string, string>  $published
     */
    public function publish(array $published): void
    {
        $this->published = $published;
    }

    public function getPublishedPage(string $slug): ?LegalPageResponseDTO
    {
        return null;
    }

    public function isValidSlug(string $slug): bool
    {
        return in_array($slug, ['politica-de-privacidad', 'aviso-legal', 'politica-de-cookies', 'terminos-y-condiciones'], true);
    }

    public function getPublishedTitles(): array
    {
        if ($this->fails) {
            throw new RuntimeException('The settings could not be read.');
        }

        return $this->published;
    }
}
