import { TranslateHttpLoader } from '@ngx-translate/http-loader';

// ✅ بدون تمرير أي arguments
export function HttpLoaderFactory() {
  return new TranslateHttpLoader();
}

