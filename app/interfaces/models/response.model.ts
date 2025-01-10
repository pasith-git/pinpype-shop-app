export default interface Response<T> {
  path: string;
  method: string;
  timestamp: string;
  message?: string;
  data: T;
  errors?: any;
  responseCode?: string;
  responseDesc?: string;
}
