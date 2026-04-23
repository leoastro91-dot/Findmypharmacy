const run = async () => {
  const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
  const target = `${baseUrl.replace(/\/$/, '')}/api/v1/health`;

  const response = await fetch(target, { method: 'GET' });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  const payload = (await response.json()) as {
    status?: string;
  };

  if (payload.status !== 'ok') {
    throw new Error('Health check payload is invalid.');
  }

  console.log(`Smoke health check passed: ${target}`);
};

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
