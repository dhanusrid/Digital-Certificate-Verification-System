import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 5000);

const certificates = [
  {
    id: 'CV-2026-849201',
    title: 'Full Stack Web Engineering',
    studentName: 'Aarav Mehta',
    institution: 'National Institute of Technology',
    status: 'VERIFIED',
    issueDate: '2026-02-15',
  },
];

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

export function createApiServer() {
  return http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      return sendJson(res, 204, {});
    }

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { status: 'ok', service: 'certiverify-api', timestamp: new Date().toISOString() });
      }

      if (req.method === 'GET' && pathname === '/api/certificates') {
        return sendJson(res, 200, { data: certificates });
      }

      if (req.method === 'GET' && pathname.startsWith('/api/certificates/verify/')) {
        const id = decodeURIComponent(pathname.replace('/api/certificates/verify/', '')).toUpperCase();
        const found = certificates.find((c) => c.id.toUpperCase() === id) || null;
        return sendJson(res, found ? 200 : 404, {
          status: found ? found.status : 'NOT_FOUND',
          certificate: found,
        });
      }

      if (req.method === 'POST' && pathname === '/api/certificates') {
        const body = await readBody(req);
        if (!body.id || !body.title || !body.studentName) {
          return sendJson(res, 400, { message: 'id, title, and studentName are required.' });
        }
        const record = { ...body, id: String(body.id).toUpperCase(), status: 'PENDING' };
        certificates.unshift(record);
        return sendJson(res, 201, { data: record });
      }

      return sendJson(res, 404, { message: `Route not found: ${req.method} ${pathname}` });
    } catch (err) {
      return sendJson(res, 400, { message: err.message || 'Bad request' });
    }
  });
}

if (process.argv[1] && process.argv[1].endsWith('index.js')) {
  const server = createApiServer();
  server.listen(PORT, () => {
    console.log(`CertiVerify API server listening on http://localhost:${PORT}`);
  });
}
