import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HttpAsyncService {
  constructor(private httpClient: HttpClient) {}

  async get(url: string): Promise<any> {
    return await firstValueFrom(this.httpClient.get(url));
  }
}
