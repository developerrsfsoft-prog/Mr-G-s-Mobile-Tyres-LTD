import { env } from './config/env.js';
import { initDb, closeDb } from './database/connection.js';
import { seedDatabase } from './database/seed.js';
import { createApp } from './app.js';

async function bootstrap() {
  await initDb();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `Mr G's Mobile Tyres LTD API listening on http://localhost:${env.port} (${env.nodeEnv}, db=${
        env.isTurso ? 'turso' : 'local-sqlite'
      })`
    );
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.port} is already in use by another process. Update PORT in .env (and VITE_API_TARGET if needed) or stop the conflicting process.`
      );
      closeDb();
      process.exit(1);
    }
    throw err;
  });

  const shutdown = () => {
    console.log('Shutting down server gracefully...');
    server.close(() => {
      closeDb();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
