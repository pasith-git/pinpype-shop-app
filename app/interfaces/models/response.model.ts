export default interface Response<T> {
  path: string;
  method: string;
  timestamp: string;
  message?: string;
  data: T;
  errors?: any;
  status: number;
  responseCode?: string;
  responseDesc?: string;
}
