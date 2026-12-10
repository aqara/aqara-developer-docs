const https = require('https');
const {resolveAiotProxy} = require('../scripts/aiot-proxy-hosts.cjs');

/** Forwards /aiot-proxy/<host>/... to the selected AIOT API host during `npm start`. */
function aiotDevProxy() {
  return {
    name: 'aiot-dev-proxy',
    configureWebpack(config) {
      const previous = config.devServer?.setupMiddlewares;
      return {
        devServer: {
          setupMiddlewares(middlewares, devServer) {
            const list = typeof previous === 'function' ? previous(middlewares, devServer) : middlewares;
            list.unshift((req, res, next) => {
              const target = resolveAiotProxy(req.url || '');
              if (!target) {
                next();
                return;
              }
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
            });
            return list;
          },
        },
      };
    },
  };
}

module.exports = aiotDevProxy;
