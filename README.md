# Adport integrations

[Browse setup guides](integrations/README.md) for browsers, editors, reporting tools, chat and automation. These clients use [Adport](https://github.com/ynnickw/adport) to read advertising data.

Use a separate project key with only `tools:read` per installation. Check the selected accounts and destination before sharing a report. Keep secrets out of source control.

## Development

Use Node 24, npm, zip and unzip. Run `npm ci --ignore-scripts` and `npm test`. The checks use synthetic data. Each independently installed adapter owns its dependencies and release process.

[Hosted modules](hosted/) provide Shopify ad checks, HubSpot comparisons, Teams reports and Slack message handling. Adport Cloud pins a reviewed commit and owns HTTP endpoints, authentication, encrypted sessions, scheduling and policy enforcement. Changes here do not automatically change deployed apps. Test the pinned version in Cloud before release.

The standalone Shopify order comparison uses a merchant's own credentials. The hosted Shopify app reads products and discounts only.

## License

Imported from [Adport 1121b6f6](https://github.com/ynnickw/adport/tree/1121b6f60d5bb9a7bf9b31b7cc0108911f2c3cd4). Standalone integrations use [Apache 2.0](LICENSE). Code under hosted/ retains [AGPL-3.0-only](hosted/LICENSE) and its [original notices](hosted/NOTICE). Third-party assets retain their own terms.
