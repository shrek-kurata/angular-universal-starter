import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class AppMetaService {
  constructor(
    private meta: Meta,
    private title: Title,
    private translate: TranslateService,
  ) {}

  setTag(name: string, content: string): void {
    if (name === 'og:title') {
      this.meta.updateTag({ property: 'og:title', content });
    } else {
      this.meta.updateTag({ name, content });
    }
  }

  setTitle(title: string): void {
    this.title.setTitle(title);
  }

  setTranslatedMeta(data: { title?: string; description?: string; override?: boolean }): void {
    if (data.title) {
      this.translate.get(data.title).subscribe((translated: string) => {
        this.title.setTitle(translated + ' | App Universal');
        this.meta.updateTag({ property: 'og:title', content: translated });
      });
    }
    if (data.description) {
      this.translate.get(data.description).subscribe((translated: string) => {
        this.meta.updateTag({ name: 'description', content: translated });
      });
    }
  }
}
