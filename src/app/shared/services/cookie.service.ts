import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

@Injectable()
export class CookieService {
  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  get(key: string): string {
    if (!isPlatformBrowser(this.platformId)) {
      return '';
    }
    const cookies = this.document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, ...rest] = cookie.trim().split('=');
      if (name === key) {
        return decodeURIComponent(rest.join('='));
      }
    }
    return '';
  }

  put(key: string, value: string): void {
    if (isPlatformBrowser(this.platformId)) {
      this.document.cookie = `${key}=${encodeURIComponent(value)};path=/`;
    }
  }

  remove(key: string): void {
    if (isPlatformBrowser(this.platformId)) {
      this.document.cookie = `${key}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    }
  }

  removeAll(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const cookies = this.document.cookie.split(';');
    for (const cookie of cookies) {
      const name = cookie.trim().split('=')[0];
      if (name) {
        this.remove(name);
      }
    }
  }

  getAll(): { [key: string]: string } {
    if (!isPlatformBrowser(this.platformId)) {
      return {};
    }
    const result: { [key: string]: string } = {};
    const cookies = this.document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, ...rest] = cookie.trim().split('=');
      if (name) {
        result[name] = decodeURIComponent(rest.join('=') || '');
      }
    }
    return result;
  }
}
