import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import handler from 'serve-handler';

const require = createRequire(import.meta.url);
const {resolveAiotProxy} = require('./aiot-proxy-hosts.cjs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'build');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';

function proxyApi(req, res, target) {
  const headers = {...req.headers, host: target.hostname};
  delete headers.origin;
  delete headers.referer;
  const proxyReq = https.request(
    {
      protocol: 'https:',
      hostname: target.hostname,
      method: req.method,
      path: target.path,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on('error', (error) => {
    res.statusCode = 502;
    res.end(error.message);
  });
  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  const target = resolveAiotProxy(req.url || '');
  if (target) {
    proxyApi(req, res, target);
    return;
  }
  handler(req, res, {cleanUrls: true, public: root});
});

server.listen(port, host, () => {
  console.log(`Docs with API proxy: http://${host}:${port}`);
});
