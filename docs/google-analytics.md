# Google Analytics

The [GA4 property for maybelucas.com](https://analytics.google.com/analytics/web/#/a343756699p475902211/reports/intelligenthome) (`475902211`) uses a single web stream called **Personal Website**. Its measurement ID is `G-90PM2761DG`. The [Google tag](../src/components/GAnalytics.astro) runs on `maybelucas.com`, `lucasbarbosa.net` and `lbxa.net`, including [the standalone NYC page](../src/pages/nyc.astro). It skips local and preview hosts.

## Connect the MCP server

[Codex](../.codex/config.toml) and [Cursor](../.cursor/mcp.json) use the [same launcher](../scripts/analytics-mcp.sh) for Google’s [Analytics MCP server](https://developers.google.com/analytics/devguides/MCP). It runs locally over stdio with read-only tools. The website build and Cloudflare deployment need no Google credentials.

The [maybelucas-analytics Cloud project](https://console.cloud.google.com/home/dashboard?project=maybelucas-analytics) has the Analytics Admin and Data APIs enabled. Its `ga4-reader` service account has **Viewer** access on this property. Your Google account needs **Service Account Token Creator** on that reader to [impersonate it](https://cloud.google.com/docs/authentication/use-service-account-impersonation).

On a new machine, install [uv](https://docs.astral.sh/uv/getting-started/installation/), Python 3.10 or later and the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install). From the repository root, sign in once with the authorised account.

```sh
sh scripts/analytics-mcp.sh login
```

Google requests Cloud access for the source account to issue short-lived reader tokens. The reader requests only `analytics.readonly`. Keep the credentials private in `~/.config/gcloud/maybelucas-analytics/`. The launcher leaves your default gcloud configuration alone.

Reopen the trusted workspace. Ask `analytics-mcp` to run `get_property_details` for `475902211`. It should return `maybelucas.com`. You only need the Google Cloud CLI to sign in again if the credentials expire or are revoked.

## Check traffic

Older reports include local development traffic. To check production traffic, try this prompt in Codex or Cursor.

> Use analytics-mcp to run a report for property 475902211 for the last seven complete days. Filter hostName to exactly maybelucas.com, lucasbarbosa.net and lbxa.net. Show screenPageViews, sessions and activeUsers by hostName. Run the same filtered report without the hostname dimension to get combined totals.

- A visitor can appear under several [hostnames](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema). Use the combined report to count unique active users.
- Ask `run_realtime_report` for active users by page title (`unifiedScreenName`). The [Realtime API](https://developers.google.com/analytics/devguides/reporting/data/v1/realtime-api-schema) doesn’t offer `hostName`.
- For HTTP errors or request logs, use Cloudflare. GA4 only sees events that reach Google from the browser.

## How many readers use the controls?

Use dates after the first deployment of these events, in the property's Sydney time zone. Earlier traffic has no record of these actions. Use [GA4’s `totalUsers`](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema) to count visitors and `eventCount` to count actions. One reader pressing the size button three times contributes one visitor and three actions.

> Use analytics-mcp to run reports for property 475902211 over the last seven complete days. Restrict every report to hostName exactly in maybelucas.com, lucasbarbosa.net and lbxa.net, and pagePath matching the full regex /writing/[^/]+/?. Count totalUsers for page_view, reader_open, reader_customise, reader_saved_used, article_read_30s, article_read_90s and article_read_deep. Separately count totalUsers where eventName begins with reader_change_ without grouping by eventName. Divide that number by article page_view users for the percentage who changed a setting. Repeat by hostName. Then break down reader_change_ events by eventName and contentType with totalUsers and eventCount.

For a broader count of people using preferences, run one ungrouped `totalUsers` report matching `reader_change_.*|reader_saved_used`. Adding the two counts would count some readers twice. Use `pagePath` to compare posts. Each post and domain can share readers with the others.

| Event | When it fires |
| --- | --- |
| `reader_open`, `reader_customise` | The settings popover opens or the reader enters Customise. |
| `reader_change_size`, `reader_change_theme`, `reader_change_typeface` | The reader changes text size, the reading theme or the font. |
| `reader_change_line_height`, `reader_change_paragraph_spacing` | The reader changes the spacing between lines or paragraphs. |
| `reader_change_appearance`, `reader_change_reset` | The reader switches light/dark mode in the panel or resets non-default preferences. |
| `reader_saved_used` | After 30 seconds of active reading, the post still uses non-default typography or a reading theme restored from a previous visit. |
| `article_read_30s`, `article_read_90s` | The article reaches 30 or 90 seconds of active reading time. |
| `article_read_deep` | The article reaches 30 active seconds and the reader has seen the last 10% of the article body. |
| `article_contents_expand`, `article_section_jump` | The reader expands the shortened contents list or follows a section link. |

The [reading timer](../src/lib/readingAnalytics.ts) samples once a second after input. It counts when the article body is visible in a focused tab, with the reading panel, popovers, game and modal dialogs closed. It pauses after 60 seconds without input and resets on navigation. Each milestone fires at most once per article visit. A short post may fit on one screen, so reaching the end doesn’t prove someone read every word.

## Other interactions

Remove the article path filter for site-wide reports. Group by `eventName`, `hostName` or `pagePath`. The [event helper](../src/lib/analytics.ts) sends fixed choices such as `Paper` or `Serif` in `content_type`, exposed as `contentType` in standard reports. The main counts use event names alone.

| Event | When it fires |
| --- | --- |
| `appearance_change` | The reader switches light/dark mode from the navbar. |
| `image_open`, `image_zoom` | An image opens or the zoom level changes. |
| `detail_expand`, `code_copy` | A reader expands a disclosure such as a problem solution, or a code copy succeeds. |
| `model_drag`, `game_open` | A completed drag moves at least six pixels on a loaded model, or the game window opens. |
| `budget_compare` | A visitor switches the NYC comparison between map and list. |

The new events send the current origin and path without query strings or fragments. No selection, copied text, key values, pointer coordinates, budget inputs or custom visitor IDs are sent. Google’s automatic events have their own settings.

## Verify a deployment

Google Tag Manager holds the three exact hostname rules under **Settings → Configure your domains**. Follow a link between two of the domains. [Google’s linker](https://developers.google.com/tag-platform/devguides/cross-domain) adds `_gl` at click time. Check that the destination keeps the same client and session IDs. Typing another address directly skips the linker.

Open a post and go back. Expect one `page_view` per screen, with the current URL and title. Keep GA4 enhanced measurement for browser history changes enabled so Astro’s client-side navigations count once.

Open Reading settings, increase the size twice, then visit a different post. Expect one `reader_open`, two `reader_change_size` events and no extra changes from restoring the size. Keep the second article in view and scroll. After 30 active seconds, check for `article_read_30s` and `reader_saved_used` in Realtime by `eventName`. Local and preview builds should send no events.
