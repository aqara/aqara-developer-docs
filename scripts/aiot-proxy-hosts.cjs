/** Hosts from the AIOT OpenAPI server list. Requests to anything else are rejected. */
const AIOT_PROXY_HOSTS = new Set([
  'open-cn.aqara.com',
  'open-usa.aqara.com',
  'open-kr.aqara.com',
  'open-ru.aqara.com',
  'open-ger.aqara.com',
  'open-sg.aqara.com',
]);

function resolveAiotProxy(url) {
  const path = url.split('?')[0];
  const match = path.match(/^\/aiot-proxy\/([^/]+)(\/.*)?$/);
  if (!match || !AIOT_PROXY_HOSTS.has(match[1])) return null;
  const search = url.includes('?') ? url.slice(url.indexOf('?')) : '';
  return {
    hostname: match[1],
    path: `${match[2] || '/'}${search}`,
  };
}

module.exports = {AIOT_PROXY_HOSTS, resolveAiotProxy};
