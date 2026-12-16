<?php

declare(strict_types=1);

namespace Modules\LinkPage\Tests\Feature\Http;

use App\Application\Analytics\DTOs\UsageEventDTO;
use App\Infrastructure\Analytics\Usage\SendUsageEventsJob;
use App\Infrastructure\Analytics\Usage\UsageEventBuffer;
use Illuminate\Support\Facades\Queue;
use Modules\LinkPage\Tests\Support\CreatesQrCodes;
use Tests\Support\Analytics\EnablesAnalytics;
use Tests\Support\Modules\ModuleTestCase;

/**
 * The scan's event leaves with the module's fixed address, never `/qr/<code>`: the code is not
 * something the analytics may see.
 */
final class QrUsageEventAddressTest extends ModuleTestCase
{
    use CreatesQrCodes;
    use EnablesAnalytics;

    private const string PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1';

    protected ?string $moduleName = 'link-page';

    protected bool $autoEnableModule = true;

    public function test_the_scan_leaves_with_the_fixed_address_and_never_the_code(): void
    {
        Queue::fake();
        $this->enableAnalytics();
        $qr = $this->qrCode();

        $this->withHeader('User-Agent', self::PHONE)->get('/qr/'.$qr->code)->assertRedirect();
        app(UsageEventBuffer::class)->release();

        $events = [];
        foreach (Queue::pushed(SendUsageEventsJob::class) as $job) {
            array_push($events, ...$job->events);
        }
        $visited = array_values(array_filter($events, static fn (UsageEventDTO $event): bool => $event->name === 'link-page.qr.visited'));

        $this->assertCount(1, $visited);
        $this->assertSame('/_server/link-page', $visited[0]->url);
        $encoded = json_encode($visited[0], JSON_THROW_ON_ERROR);
        $this->assertStringNotContainsStringIgnoringCase($qr->code, $encoded);
        $this->assertStringNotContainsString($qr->id, $encoded);
    }
}
