'use client';
import { useEffect, useState } from 'react';
import type { Controls } from './controls';
import type { Network, inspect } from './shopify';

type Account = { provider: Network; id: string; name: string; currency?: string };
type Accounts = {
  accounts: Account[];
  partial: boolean;
};
type Scan = { rows: Awaited<ReturnType<typeof inspect>>; truncated: boolean; omitted: number };
type Args = Record<string, string | undefined>;
const examples: Scan = {
  truncated: false,
  omitted: 0,
  rows: ['Trail pack launch', 'Weekend sale', 'Winter collection'].map((name, i) => ({
    confirmed: i < 2,
    id: String(i),
    name,
    issues: [
      [
        'trail-pack · Product sold out',
        'WINTER20 · Expired',
        'winter-set · Product not found. Check for a redirect',
      ][i]!,
    ],
    checked: 1,
    skipped: 0,
    campaign: undefined,
    group: undefined,
  })),
};
const brands = { google: 'Google', meta: 'Meta', tiktok: 'TikTok' };
function Sample({ Button, styles }: Pick<Controls, 'Button'> & { styles: Record<string, string> }) {
  const [result, setResult] = useState<Scan>();
  return (
    <>
      <p>Try fictional ads and products. This sample never contacts Shopify or an ad account.</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        const fixed = new FormData(event.currentTarget).get('scenario') === 'fixed';
        setResult(fixed ? { ...examples, rows: examples.rows.map(row => ({ ...row, issues: [] })) } : examples);
      }}>
        <label>
          Sample store
          <select name="scenario" onChange={() => setResult(undefined)}>
            <option value="sale">Winter sale</option>
            <option value="fixed">After fixing the links, stock and code</option>
          </select>
        </label>
        <Button className="button" type="submit">Check sample ads</Button>
      </form>
      <div aria-live="polite">{result && <Findings scan={result} styles={styles} />}</div>
    </>
  );
}

export function Workspace({
  shop,
  project,
  demo = false,
  Button, styles,
}: Pick<Controls, 'Button'> & {
  styles: Record<string, string>;
  shop: string;
  project: string;
  demo?: boolean;
}) {
  const [accountsResult, setAccounts] = useState<Accounts>(),
    [index, setIndex] = useState(0),
    [scan, setScan] = useState<Scan>();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState('');
  const account = accountsResult?.accounts[index];
  async function request<T>(args: Args): Promise<T> {
    const response = await fetch('/api/shopify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...args, shop, project }),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'Request failed');
    return data;
  }
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!demo) void run(async () => setAccounts(await request<Accounts>({ action: 'load' })));
  }, [demo, shop, project]);
  async function scanNow() {
    if (!account) return;
    await run(async () => {
      const next = await request<Scan>({ action: 'scan', account: account.id, provider: account.provider });
      setScan(next);
      setMessage('Last checked at ' + new Date().toLocaleTimeString());
    });
  }
  return (
    <div aria-busy={busy}>
      <section>
        <header>
          <h2>{demo ? 'Sample store' : shop}</h2>
          {!demo && (
            <Button
              disabled={busy}
              className="button secondary small"
              onClick={() =>
                run(async () => {
                  await request({ action: 'disconnect' });
                  location.assign('/shopify');
                })
              }
            >
              Disconnect
            </Button>
          )}
        </header>
        {demo ? (
          <Sample Button={Button} styles={styles} />
        ) : (
          <>
            {accountsResult?.partial && <p role="alert">Some ad accounts could not be loaded.</p>}
            {account ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setScan(undefined);
                  void scanNow();
                }}
              >
                <label>
                  Ad account
                  <select
                    disabled={busy}
                    value={index}
                    onChange={(e) => {
                      setIndex(Number(e.target.value));
                      setScan(undefined);
                      setMessage('');
                    }}
                  >
                    {accountsResult?.accounts.map((a, i) => (
                      <option key={i} value={i}>
                        {brands[a.provider]} · {a.name} ({a.id})
                      </option>
                    ))}
                  </select>
                </label>
                <Button className="button" type="submit" disabled={busy}>
                  Check ads
                </Button>
              </form>
            ) : (
              accountsResult && (
                <>
                  <a href="/dashboard/accounts">Connect a Google, Meta or TikTok ad account →</a>
                  <Sample Button={Button} styles={styles} />
                </>
              )
            )}
            <p>
              Checks up to 100 ads per scan, including direct product links, variant availability and explicit
              discount codes. Review redirects and regional restrictions separately.
            </p>
          </>
        )}
        {busy && <p role="status">Working…</p>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        {!demo && scan && <Findings scan={scan} styles={styles} />}
      </section>
    </div>
  );
}

function Findings({ scan, styles }: { scan: Scan; styles: Record<string, string> }) {
  const issues = scan.rows.filter(row => row.issues.length);
  return (
    <>
      <h3>{issues.length} ads to review</h3>
      <p>
        {scan.rows.length} enabled ads · {scan.rows.reduce((n, r) => n + r.skipped, 0)} unverified or
        missing links · {scan.omitted} inactive or unreadable ads
        {scan.truncated ? ' · Partial scan, more ads available' : ''}
      </p>
      {issues.map((r) => (
        <div key={[r.id, r.group].join(':')} className={styles.row}>
          <div>
            <strong>{r.name}</strong>
            {r.issues.map((x) => (
              <p key={x} className={styles.issue}>
                {x}
              </p>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
