import { AsyncLocalStorage } from 'node:async_hooks';

export interface IRequestContext {
  requestId: string;
}

export class RequestContext {
  private static readonly storage = new AsyncLocalStorage<IRequestContext>();

  /**
   * Creates a new request context for the current async execution.
   */
  static run<T>(context: IRequestContext, callback: () => T): T {
    return this.storage.run(context, callback);
  }

  /**
   * Returns the current request context.
   */
  static getContext(): IRequestContext | undefined {
    return this.storage.getStore();
  }

  /**
   * Returns only the request id.
   */
  static getRequestId(): string | undefined {
    return this.getContext()?.requestId;
  }
}
