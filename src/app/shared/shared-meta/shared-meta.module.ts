import { NgModule } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { AppMetaService } from '@shared/services/meta.service';

@NgModule({
  providers: [
    Meta,
    Title,
    AppMetaService,
  ],
})
export class SharedMetaModule {}
