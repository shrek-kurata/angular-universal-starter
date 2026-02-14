import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppBrowserModule } from 'app/app.browser.module';

platformBrowserDynamic().bootstrapModule(AppBrowserModule)
  .then(() => {
    console.log('LOADED');
  })
  .catch(err => console.log(err));
