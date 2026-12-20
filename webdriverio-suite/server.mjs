// The small server the suite runs against: three pages and an API with an answer of each kind.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const page = (name) => readFileSync(new URL(`./app/${name}`, import.meta.url));
const PRODUCTS = [
  { id: 1, name: 'Notebook', price: 19.9 },
  { id: 2, name: 'Pen', price: 5.5 },
  { id: 3, name: 'Backpack', price: 49.0 },
  { id: 4, name: 'Mug', price: 12.0 },
];

/** Starts the server on a free port and gives its address. */
export function startServer() {
  const server = createServer((request, response) => {
    const json = (status, body) => {
      response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
    };
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname === '/api/products') return json(200, PRODUCTS);
    if (pathname === '/api/orders' && request.method === 'POST') return json(201, { order: 1042 });
    if (pathname === '/api/stock') return json(500, { error: 'The stock service is down' });
    if (pathname === '/api/recommendations') return json(200, ['from the server']);
    const file = { '/': 'index.html', '/details.html': 'details.html', '/frame.html': 'frame.html' }[pathname];
    if (!file) return response.writeHead(404).end('Not found');
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page(file));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}
