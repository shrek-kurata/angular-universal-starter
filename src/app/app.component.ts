import { Component } from '@angular/core';

import { AppMetaService } from '@shared/services/meta.service';

@Component({
  selector: 'app-root',
  template: '<router-outlet></router-outlet>',
})
export class AppComponent {
  constructor(private readonly meta: AppMetaService) {
    this.meta.setTag('og:title', 'home ctor');
  }
}
