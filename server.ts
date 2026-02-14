import 'zone.js/node';

// for debug
require('source-map-support').install();

// for tests
const test = process.env['TEST'] === 'true';

const fs = require('fs');
const path = require('path');

import { enableProdMode } from '@angular/core';
import { renderModule } from '@angular/platform-server';
import * as express from 'express';
import * as compression from 'compression';
import * as cookieparser from 'cookie-parser';

// port
const PORT = process.env.PORT || 4000;
// static path from prerenders
import { ROUTES } from './static.paths';
// for test
import { exit } from 'process';

enableProdMode();

// index from browser build!
const template = fs.readFileSync(path.join(__dirname, '.', 'dist', 'index.html')).toString();
// from server build
const distServerPath = `${process.cwd()}/dist-server`;
const files = fs.readdirSync(distServerPath);
// get server main
const mainFiles = files.filter((file: string) => file.startsWith('main'));
// with hash
const hash = mainFiles[0].split('.')[1];
// main from server impl.
const { AppServerModule } = require(`./dist-server/main.${hash}`);

const app = express();
// gzip
app.use(compression());
// cookies
app.use(cookieparser());

// redirects!
const redirectowww = false;
const redirectohttps = false;
const wwwredirecto = true;
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  // for domain/index.html
  if (req.url === '/index.html') {
    res.redirect(301, 'https://' + req.hostname);
  }

  // check if it is a secure (https) request
  // if not redirect to the equivalent https url
  if (
    redirectohttps &&
    req.headers['x-forwarded-proto'] !== 'https' &&
    req.hostname !== 'localhost'
  ) {
    // special for robots.txt
    if (req.url === '/robots.txt') {
      next();
      return;
    }
    res.redirect(301, 'https://' + req.hostname + req.url);
  }

  // www or not
  if (redirectowww && !req.hostname.startsWith('www.')) {
    res.redirect(301, 'https://www.' + req.hostname + req.url);
  }

  // www or not
  if (wwwredirecto && req.hostname.startsWith('www.')) {
    const host = req.hostname.slice(4, req.hostname.length);
    res.redirect(301, 'https://' + host + req.url);
  }

  // for test
  if (test && req.url === '/test/exit') {
    res.send('exit');
    exit(0);
    return;
  }

  next();
});

// all search
app.get('*.*', express.static(path.join(__dirname, '.', 'dist')));
// static
app.get(ROUTES, express.static(path.join(__dirname, '.', 'static')));

// cache
const NodeCache = require('node-cache');
// stdTTL: (default: 0) the standard ttl as number in seconds for every generated cache element. 0 = unlimited
// checkperiod: (default: 600) The period in seconds, as a number, used for the automatic delete check interval. 0 = no periodic check.
const myCache = new NodeCache({ stdTTL: 5 * 60, checkperiod: 120 });

const cache = () => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = '__express__' + (req.originalUrl || req.url);
    const exists = myCache.has(key);
    if (exists) {
      console.log(`from cache: `, req.originalUrl || req.url);
      const cachedBody = myCache.get(key);
      res.send(cachedBody);
      return;
    } else {
      const originalSend = res.send.bind(res);
      (res as any).send = (body: any) => {
        myCache.set(key, body);
        originalSend(body);
      };
      next();
    }
  };
};

// dynamic render
app.get('*', cache(), (req: express.Request, res: express.Response) => {
  const http =
    req.headers['x-forwarded-proto'] === undefined ? 'http' : req.headers['x-forwarded-proto'];

  const url = req.originalUrl;
  console.time(`GET: ${url}`);

  renderModule(AppServerModule, {
    document: template,
    url: url,
    extraProviders: [
      { provide: 'REQUEST', useValue: req },
      { provide: 'RESPONSE', useValue: res },
      { provide: 'ORIGIN_URL', useValue: `${http}://${req.headers.host}` },
    ],
  }).then((html: string) => {
    console.timeEnd(`GET: ${url}`);
    res.send(html);
  }).catch((err: any) => {
    console.error(`Error rendering ${url}:`, err);
    res.status(500).send('Server error');
  });
});

app.listen(PORT, () => {
  console.log(`listening on http://localhost:${PORT}!`);
});
