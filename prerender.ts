import { environment } from './src/environments/environment';

// for debug
require('source-map-support').install();

const fs = require('fs');
const path = require('path');

// Load zone.js for the server.
import 'zone.js/node';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

import { enableProdMode } from '@angular/core';
// Faster server renders w/ Prod mode (dev mode never needed)
enableProdMode();

import { renderModule } from '@angular/platform-server';
import { ROUTES } from './static.paths';

// from server build
const distServerPath = `${process.cwd()}/dist-server`;
const files = fs.readdirSync(distServerPath);
// * NOTE :: leave this as require() since this file is built Dynamically from webpack
const mainFiles = files.filter((file: string) => file.startsWith('main'));
const hash = mainFiles[0].split('.')[1];
const { AppServerModule } = require(`./dist-server/main.${hash}`);

const BROWSER_FOLDER = join(process.cwd(), 'static');

// Load the index.html file containing references to your application bundle.
const index = readFileSync(join('dist', 'index.html'), 'utf8');

let previousRender = Promise.resolve();

// Iterate each route path
ROUTES.forEach((route) => {
  const fullPath = join(BROWSER_FOLDER, route);

  // Make sure the directory structure is there
  if (!existsSync(fullPath)) {
    let syncpath = BROWSER_FOLDER;
    route.split('/').forEach((element) => {
      syncpath = join(syncpath, element);
      if (!existsSync(syncpath)) {
        mkdirSync(syncpath);
      }
    });
  }

  // Writes rendered HTML to index.html, replacing the file if it already exists.
  previousRender = previousRender
    .then((_) =>
      renderModule(AppServerModule, {
        document: index,
        url: route,
        extraProviders: [
          {
            provide: 'REQUEST',
            useValue: { cookie: '', headers: {}, cookies: {} },
          },
          {
            provide: 'RESPONSE',
            useValue: {},
          },
          {
            provide: 'ORIGIN_URL',
            useValue: environment.host,
          },
        ],
      }),
    )
    .then((html) => writeFileSync(join(fullPath, 'index.html'), html));
});
