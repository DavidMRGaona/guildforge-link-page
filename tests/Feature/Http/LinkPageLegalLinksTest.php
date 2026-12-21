<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Feature\Http;

use App\Application\Services\LegalPageServiceInterface;
use Illuminate\Support\Facades\Log;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\LinkPage\Tests\Support\FakeLegalPages;
use RuntimeException;
use Tests\Support\Modules\ModuleTestCase;

/**
 * The page has no site footer, so it carries the published legal pages itself (link-page#64):
 * whoever arrives from a QR code must reach the legal notice and the privacy policy from it.
 */
final class LinkPageLegalLinksTest extends ModuleTestCase
{
    protected ?string $moduleName = 'link-page';

    protected bool $autoEnableModule = true;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_the_published_legal_pages_arrive_in_the_core_order(): void
    {
        $this->app->instance(LegalPageServiceInterface::class, new FakeLegalPages([
            'politica-de-privacidad' => 'Política de privacidad',
            'aviso-legal' => 'Aviso legal',
        ]));

        $this->get('/enlaces')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('legal', 2)
                ->where('legal.0', [
                    'linkId' => 'legal:politica-de-privacidad',
                    'title' => 'Política de privacidad',
                    'url' => route('legal.show', ['slug' => 'politica-de-privacidad']),
                ])
                ->where('legal.1', [
                    'linkId' => 'legal:aviso-legal',
                    'title' => 'Aviso legal',
                    'url' => route('legal.show', ['slug' => 'aviso-legal']),
                ])
            );
    }

    public function test_without_published_legal_pages_nothing_is_listed(): void
    {
        $this->app->instance(LegalPageServiceInterface::class, new FakeLegalPages);

        $this->get('/enlaces')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('legal', []));
    }

    public function test_a_slug_the_core_does_not_know_is_left_out(): void
    {
        $this->app->instance(LegalPageServiceInterface::class, new FakeLegalPages([
            'aviso-legal' => 'Aviso legal',
            'Bad slug/../' => 'Broken',
        ]));

        $this->get('/enlaces')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('legal', 1)
                ->where('legal.0.linkId', 'legal:aviso-legal')
            );
    }

    public function test_the_page_still_answers_when_the_legal_pages_cannot_be_read(): void
    {
        $log = Log::spy();
        $this->app->instance(LegalPageServiceInterface::class, new FakeLegalPages(fails: true));

        $this->get('/enlaces')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('legal', []));

        $log->shouldHaveReceived('warning')->withArgs(
            fn (string $message, array $context): bool => str_contains($message, 'legal pages')
                && $context === ['exception' => RuntimeException::class],
        );
    }
}
