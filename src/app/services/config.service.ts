import { Injectable } from '@angular/core';
import { RemoteConfig, getValue, fetchAndActivate } from '@angular/fire/remote-config';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private _showCategories = new BehaviorSubject<boolean>(false);
  showCategories$ = this._showCategories.asObservable();

  constructor(private remoteConfig: RemoteConfig) {
    this.init();
  }

  async init() {
    try {
      this.remoteConfig.settings.minimumFetchIntervalMillis = 3600000;
      
      await fetchAndActivate(this.remoteConfig);
      const val = getValue(this.remoteConfig, 'show_categories_filter').asBoolean();
      this._showCategories.next(val);
    } catch (err) {
      console.error('Error cargando Remote Config', err);
    }
  }
}