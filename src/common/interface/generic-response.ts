export interface IValidationError {
  field?: string;
  message: string;
}

export interface IAPIResponse<T> {
  statusCode: number;
  isSuccess: boolean;
  data: T | null;
  errors: IValidationError[];
}
