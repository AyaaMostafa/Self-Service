export interface ApiResponse<T> {
  result: number;
  code: number;
  dataCount: number | null;
  data: T;
  totalCount: number;
  messageAr: string;
  messageEn: string;
}
