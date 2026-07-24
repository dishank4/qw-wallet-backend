import { IAPIResponse, IValidationError } from '../interface/generic-response.js';

export class AppResponse {
  public static success<T>(statusCode: number, data: T): IAPIResponse<T> {
    return {
      statusCode: statusCode,
      isSuccess: true,
      data: data,
      errors: [],
    };
  }

  public static failure(statusCode: number, errors: IValidationError[]): IAPIResponse<null> {
    return {
      statusCode: statusCode,
      isSuccess: false,
      data: null,
      errors: errors,
    };
  }
}
