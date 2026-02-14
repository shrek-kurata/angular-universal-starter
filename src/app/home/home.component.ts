import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { AppMetaService } from '@shared/services/meta.service';
import { UniversalStorage } from '@shared/storage/universal.storage';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  errorMessage: string;
  constructor(
    @Inject(PLATFORM_ID) private _platformId: Object,
    private _http: HttpClient,
    private readonly _meta: AppMetaService,
    private _universalStorage: UniversalStorage,
    // instead window.document
    @Inject(DOCUMENT) private _document: Document,
  ) {}

  ngOnInit(): void {
    this._universalStorage.removeItem('test');
    let resultCookie = this._universalStorage.getItem('test');
    if (resultCookie) {
      this.errorMessage = 'Cookie remove item not working';
      console.log('Cookie put remove not working');
    }
    console.log('home resultCookie 0:', resultCookie);
    this._universalStorage.setItem('test', 'test2');
    resultCookie = this._universalStorage.getItem('test');
    if (!resultCookie) {
      this.errorMessage = 'Cookie put item not working';
      console.log('Cookie put item not working');
    }
    console.log('home resultCookie 1:', resultCookie);
    this._meta.setTag('description', 'Meta update from init');
  }
}
