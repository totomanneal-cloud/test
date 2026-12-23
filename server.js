import http from 'node:http';
import { server as wisp } from '@mercuryworkshop/wisp-js/server';

// Only relay to Geometry Dash and song servers, so this can't be used as an open proxy.
wisp.options.hostname_whitelist = [
  /(^|\.)boomlings\.com$/,
  /(^|\.)robtopgames\.org$/,
  /(^|\.)ngfiles\.com$/,
  /(^|\.)newgrounds\.com$/,
  /(^|\.)geometrydashfiles\.(com|b-cdn\.net)$/
];
wisp.options.port_whitelist = [80, 443];
wisp.options.allow_udp_streams = false;

const server = http.createServer((req, res) => res.end('GD relay is running'));
server.on('upgrade', (req, socket, head) => wisp.routeRequest(req, socket, head));
server.listen(process.env.PORT || 5001, '0.0.0.0');
