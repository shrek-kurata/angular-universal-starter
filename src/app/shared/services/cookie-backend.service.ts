import { Injectable, Inject, Optional } from '@angular/core';
import { REQUEST } from '@shared/tokens';
import { CookieService } from './cookie.service';

@Injectable()
export class CookieBackendService extends CookieService {
  private cookies: { [key: string]: string } = {};

  constructor(@Optional() @Inject(REQUEST) private request: any) {
    super(
      { cookie: '' } as any,
      'server' as any,
    );
    if (this.request && this.request.cookies) {
      this.cookies = { ...this.request.cookies };
    }
  }

  override get(key: string): string {
    return this.cookies[key] || '';
  }

  override put(key: string, value: string): void {
    this.cookies[key] = value;
  }

  override remove(key: string): void {
    delete this.cookies[key];
  }

  override removeAll(): void {
    this.cookies = {};
  }

  override getAll(): { [key: string]: string } {
    return { ...this.cookies };
  }
}
