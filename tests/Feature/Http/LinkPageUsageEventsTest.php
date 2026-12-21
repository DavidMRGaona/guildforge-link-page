<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Feature\Http;

use Illuminate\Http\Response;
use Illuminate\Testing\TestResponse;
use Modules\LinkPage\LinkPageServiceProvider;
use Modules\LinkPage\Tests\Support\CreatesQrCodes;
use Tests\Support\Analytics\FakeUsagePublisher;
use Tests\Support\Analytics\InteractsWithUsageEvents;
use Tests\Support\Modules\ModuleTestCase;

/**
 * The usage events of the module (analytics): what is declared, and the one sent from the server,
 * a counted scan of a QR code.
 */
final class LinkPageUsageEventsTest extends ModuleTestCase
{
    use CreatesQrCodes;
    use InteractsWithUsageEvents;

    private const string PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1';

    protected ?string $moduleName = 'link-page';

    protected bool $autoEnableModule = true;

    private FakeUsagePublisher $usage;

    protected function setUp(): void
    {
        parent::setUp();

        $this->usage = $this->fakeUsageEvents();
    }

    protected function tearDown(): void
    {
        $this->usage->assertNothingUndeclared();

        parent::tearDown();
    }

    public function test_the_declarations_are_valid(): void
    {
        $this->assertUsageEventsAreValid(new LinkPageServiceProvider($this->app));
    }

    public function test_the_click_is_a_browser_event_and_the_scan_a_server_one(): void
    {
        $events = [];
        foreach ((new LinkPageServiceProvider($this->app))->registerUsageEvents() as $definition) {
            $events[$definition->name] = $definition;
        }

        $this->assertSame(['link-page.link.clicked', 'link-page.qr.visited'], array_keys($events));
        $this->assertSame(['target', 'position'], array_keys($events['link-page.link.clicked']->properties));
        $this->assertSame([], $events['link-page.qr.visited']->properties);
        $this->assertSame('browser', $events['link-page.link.clicked']->source->value);
        $this->assertSame('server', $events['link-page.qr.visited']->source->value);
        $this->assertStringContainsString('QR', $events['link-page.qr.visited']->label);
    }

    public function test_the_choices_of_a_click_are_the_ones_the_page_can_send(): void
    {
        $definition = (new LinkPageServiceProvider($this->app))->registerUsageEvents()[0];

        $this->assertSame(
            ['link', 'social', 'event', 'featured', 'calendar', 'home', 'notice', 'legal'],
            $definition->properties['target']->choices,
        );
        $this->assertSame(['before', 'after', 'top', 'bottom', 'na'], $definition->properties['position']->choices);
    }

    public function test_a_counted_scan_is_recorded_once_with_no_properties(): void
    {
        $qr = $this->qrCode();

        $this->scan($qr->code)->assertRedirect(route('link_page.show'));

        $this->usage->assertRecorded('link-page.qr.visited', [], 1);
    }

    public function test_a_scan_the_traffic_filter_leaves_out_is_not_recorded(): void
    {
        $qr = $this->qrCode();

        $this->scan($qr->code, 'WhatsApp/2.23.20.0');
        $this->scan($qr->code, '');
        $this->withHeader('Sec-Purpose', 'prefetch')->scan($qr->code);

        $this->usage->assertNothingRecorded();
    }

    public function test_the_same_phone_scanning_again_within_seconds_is_one_event(): void
    {
        $qr = $this->qrCode();

        $this->scan($qr->code);
        $this->scan($qr->code);

        $this->usage->assertRecorded('link-page.qr.visited', [], 1);
    }

    public function test_a_scan_counts_even_when_the_page_is_off_and_the_redirect_goes_home(): void
    {
        config()->set('modules.settings.link-page.enabled', false);
        $qr = $this->qrCode();

        $this->scan($qr->code)->assertRedirect(url('/'));

        $this->usage->assertRecorded('link-page.qr.visited', [], 1);
    }

    public function test_a_disabled_code_records_nothing(): void
    {
        $qr = $this->qrCode(['is_active' => false]);

        $this->scan($qr->code)->assertRedirect(route('link_page.show'));

        $this->usage->assertNothingRecorded();
    }

    public function test_an_unknown_code_records_nothing(): void
    {
        $this->scan('nope-nope')->assertNotFound();

        $this->usage->assertNothingRecorded();
    }

    /**
     * @return TestResponse<Response>
     */
    private function scan(string $code, string $userAgent = self::PHONE): TestResponse
    {
        return $this->withHeader('User-Agent', $userAgent)->get('/qr/'.$code);
    }
}
