export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <>
      <link rel="stylesheet" href="/assets/css/page.css" />
      <main className="token-card">
        <h1>Confirm subscription</h1>
        <p>
          Click the button below to confirm you want zk0.bot newsletter
          updates. Mail scanners that prefetch this page will not subscribe you.
        </p>
        <form method="POST" action="/api/newsletter/confirm/">
          <input type="hidden" name="token" value={token} />
          <button type="submit">Confirm my email</button>
        </form>
      </main>
    </>
  );
}
