import { buildApp } from './app';

const app = buildApp();
const port = Number(process.env.PORT ?? 3002);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`CUIT service running on http://localhost:${port}`);
});
