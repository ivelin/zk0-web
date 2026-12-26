export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <>
      <link rel="stylesheet" href="/assets/css/page.css" />
      <main className="token-card">
        <h1>Unsubscribe</h1>
        <p>
          Click the button below to stop receiving zk0.bot newsletter emails.
        </p>
        <form method="POST" action="/api/newsletter/unsubscribe/">
          <input type="hidden" name="token" value={token} />
          <button type="submit">Unsubscribe</button>
        </form>
      </main>
    </>
  );
}
