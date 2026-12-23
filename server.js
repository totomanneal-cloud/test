import http from 'node:http';
import https from 'node:https';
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

// Open /test to see whether RobTop's server answers this host.
function testRobTop(res) {
  const body = 'gameVersion=22&binaryVersion=42&type=4&secret=Wmfd2893gb7';
  const request = https.request('https://www.boomlings.com/database/getGJLevels21.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) },
    timeout: 15000
  }, (reply) => {
    let text = '';
    reply.on('data', (chunk) => { text += chunk; });
    reply.on('end', () => res.end(`HTTP ${reply.statusCode}\n${text.slice(0, 200)}`));
  });
  request.on('timeout', () => request.destroy(new Error('timed out')));
  request.on('error', (error) => res.end(`Could not connect: ${error.message}`));
  request.end(body);
}

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.url === '/test') return testRobTop(res);
  res.end('GD relay is running');
});
server.on('upgrade', (req, socket, head) => wisp.routeRequest(req, socket, head));
server.listen(process.env.PORT || 5001, '0.0.0.0');
