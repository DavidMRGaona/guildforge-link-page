<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Feature;

use Tests\Support\Modules\ModuleTestCase;
use Tests\Support\PersonalData\AssertsNoPersonalData;

/**
 * The link page declares that it keeps nothing about people (core#1083): its counters are totals
 * per day of a kind of thing, with no visitor, account or address, and the rest is what the site
 * publishes or names for its own panel. Adding a column fails here until it has a reason, or the
 * module offers a source.
 */
final class PersonalDataTest extends ModuleTestCase
{
    use AssertsNoPersonalData;

    protected ?string $moduleName = 'link-page';

    protected bool $autoEnableModule = true;

    public function test_it_keeps_no_personal_data(): void
    {
        $this->assertModuleKeepsNoPersonalData('link-page', [
            'link_page_qr_codes.name' => 'What the site calls a code to tell it apart in the panel',
            'link_page_qr_codes.code' => 'A random code of the printed address, drawn for the code and not for anybody',
            'link_page_qr_codes.foreground_color' => 'A colour of the drawing',
            'link_page_qr_codes.background_color' => 'A colour of the drawing',
            'link_page_qr_codes.logo_source' => 'Which logo the drawing carries: none, the site one or an uploaded one',
            'link_page_qr_codes.logo_path' => 'Where the uploaded logo of the drawing is stored',
            'link_page_qr_codes.tagline' => 'The line printed under the code, written by the site',
            'link_page_links.title' => 'The text of a button, written by the site for its public page',
            'link_page_links.url' => 'Where the button leads, published by the site on its public page. A mailto or tel one is a contact the site chose to show, and the help asks for one of the association',
            'link_page_links.description' => 'The second line of a button, written by the site',
            'link_page_links.icon' => 'The name of an icon',
            'link_page_links.placement' => 'Where on the page the button goes',
            'link_page_stats.kind' => 'What a counter counts: visit, scan or click',
            'link_page_stats.subject' => 'The thing counted (a code, a button, an event, a network, a page), never who counted',
        ]);
    }
}
