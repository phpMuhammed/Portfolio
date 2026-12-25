// Stands in for Vercel while trying the panel on this computer: when the panel's Publish button
// calls it, the content is pulled again and the dev server shows it. Used by `npm run local-publish`.
import { spawn } from 'node:child_process';
import http from 'node:http';

process.env.PORTFOLIO_API ??= 'http://127.0.0.1:8010';
const pull = () => spawn(process.execPath, ['scripts/pull-content.mjs'], { stdio: 'inherit' });

http
  .createServer((request, response) => {
    // Answer first: the panel's local server handles one request at a time.
    response.writeHead(request.method === 'POST' ? 201 : 405).end();
    if (request.method === 'POST') setTimeout(pull, 300);
  })
  .listen(4322, '127.0.0.1', () => console.log('Waiting for the Publish button on http://127.0.0.1:4322'));
