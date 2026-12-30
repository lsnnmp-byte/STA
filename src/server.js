import { createApp } from './app.js';

/**
 * Create the app and start listening.
 *
 * @param {number|string} [port] Port to listen on (default: PORT env or 3000)
 * @param {object} [options]     Extra options forwarded to createApp()
 * @returns {import('http').Server}
 */
export function startServer(port = process.env.PORT || 3000, options = {}) {
  const app = createApp(options);

  const server = app.listen(port, () => {
    console.log(`STA API running on http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/health`);
    console.log(`Items API: http://localhost:${port}/items`);
  });

  return server;
}