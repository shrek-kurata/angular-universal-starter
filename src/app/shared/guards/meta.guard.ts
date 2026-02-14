import { Injectable } from '@angular/core';
import { CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AppMetaService } from '@shared/services/meta.service';

@Injectable({ providedIn: 'root' })
export class MetaGuard implements CanActivateChild {
  constructor(private metaService: AppMetaService) {}

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const meta = route.data?.['meta'];
    if (meta) {
      this.metaService.setTranslatedMeta(meta);
    }
    return true;
  }
}
