import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ReportsCategory } from '../model/category.model';

@Injectable({ providedIn: 'root' })
export class ReportsCategoryService {
  constructor() {}

  getCategories(): Observable<ReportsCategory[]> {
    // Placeholder - adapt to real API
    return of([
      { id: 'L', nameAr: 'تحاليل', nameEn: 'Laboratory' },
      { id: 'R', nameAr: 'أشعة', nameEn: 'Radiology' }
    ]);
  }
}
