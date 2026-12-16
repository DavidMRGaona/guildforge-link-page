<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Feature\Filament;

use Filament\GlobalSearch\GlobalSearchResult;
use Illuminate\Contracts\Support\Htmlable;
use Illuminate\Support\Collection;
use Modules\LinkPage\Filament\Resources\LinkResource;
use Modules\LinkPage\Filament\Resources\QrCodeResource;
use Modules\LinkPage\Tests\Support\CreatesLinks;
use Modules\LinkPage\Tests\Support\CreatesQrCodes;
use Tests\Support\Filament\AdminPanel;
use Tests\Support\Filament\AssertsGlobalSearchConvention;
use Tests\Support\Modules\InteractsWithModulePanel;
use Tests\Support\Modules\ModuleTestCase;

/**
 * The panel search (Cmd/Ctrl+K) finds links by title and address and QR codes by name
 * (link-page#60). A single permission manages each resource, so whoever may open the list
 * may edit: results always lead to the edit page.
 */
final class PanelSearchTest extends ModuleTestCase
{
    use AssertsGlobalSearchConvention;
    use CreatesLinks;
    use CreatesQrCodes;
    use InteractsWithModulePanel;

    protected ?string $moduleName = 'link-page';

    protected bool $autoEnableModule = true;

    protected function setUp(): void
    {
        parent::setUp();

        $this->registerOnAdminPanel([LinkResource::class, QrCodeResource::class]);
        $this->actingAsPanelAdmin();
    }

    public function test_every_resource_says_how_the_panel_search_finds_it(): void
    {
        $this->assertPanelResourcesDeclareGlobalSearch('Modules\\LinkPage\\');
    }

    public function test_a_link_is_found_by_its_title_with_its_address(): void
    {
        $link = $this->link(['title' => 'Únete a nuestro Discord', 'url' => 'https://discord.gg/example']);

        $result = $this->only($this->search('Discord'), LinkResource::class);

        $this->assertSame('Únete a nuestro Discord', $this->title($result));
        $this->assertSame([__('link-page::messages.links.fields.url') => 'https://discord.gg/example'], $result->details);
        $this->assertSame(LinkResource::getUrl('edit', ['record' => $link]), $result->url);
    }

    public function test_a_link_is_found_by_its_address(): void
    {
        $this->link(['title' => 'Comunidad', 'url' => 'https://discord.gg/example']);

        $this->assertSame(['Comunidad'], $this->titles($this->search('discord.gg'), LinkResource::class));
    }

    public function test_a_qr_code_is_found_by_its_name(): void
    {
        $qrCode = $this->qrCode(['name' => 'Cartel de la ludoteca']);

        $result = $this->only($this->search('ludoteca'), QrCodeResource::class);

        $this->assertSame('Cartel de la ludoteca', $this->title($result));
        $this->assertSame(QrCodeResource::getUrl('edit', ['record' => $qrCode]), $result->url);
    }

    public function test_nobody_without_the_link_page_permissions_finds_them(): void
    {
        $this->link(['title' => 'Únete a nuestro Discord']);
        $this->qrCode(['name' => 'Cartel de Discord']);
        $this->actingAs($this->userWithLinkPermissions(['events.view_any']));

        $results = $this->search('Discord');

        $this->assertSame([], $this->titles($results, LinkResource::class));
        $this->assertSame([], $this->titles($results, QrCodeResource::class));
    }

    /**
     * @return array<string, list<GlobalSearchResult>>
     */
    private function search(string $query): array
    {
        $provider = AdminPanel::get()->getGlobalSearchProvider();
        $this->assertNotNull($provider);
        $results = $provider->getResults($query);
        $this->assertNotNull($results);

        $groups = [];

        foreach ($results->getCategories() as $group => $groupResults) {
            $groups[(string) $group] = array_values(array_filter(
                $groupResults instanceof Collection ? $groupResults->all() : (array) $groupResults,
                static fn (mixed $result): bool => $result instanceof GlobalSearchResult,
            ));
        }

        return $groups;
    }

    /**
     * @param  array<string, list<GlobalSearchResult>>  $results
     * @param  class-string<LinkResource|QrCodeResource>  $resource
     * @return list<GlobalSearchResult>
     */
    private function group(array $results, string $resource): array
    {
        return $results[mb_ucfirst($resource::getPluralModelLabel())] ?? [];
    }

    /**
     * @param  array<string, list<GlobalSearchResult>>  $results
     * @param  class-string<LinkResource|QrCodeResource>  $resource
     * @return list<string>
     */
    private function titles(array $results, string $resource): array
    {
        return array_map($this->title(...), $this->group($results, $resource));
    }

    /**
     * @param  array<string, list<GlobalSearchResult>>  $results
     * @param  class-string<LinkResource|QrCodeResource>  $resource
     */
    private function only(array $results, string $resource): GlobalSearchResult
    {
        $group = $this->group($results, $resource);
        $this->assertCount(1, $group);

        return $group[0];
    }

    private function title(GlobalSearchResult $result): string
    {
        return $result->title instanceof Htmlable ? $result->title->toHtml() : $result->title;
    }
}
