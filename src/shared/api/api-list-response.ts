export type ApiListResponse<T> =
  | T[]
  | {
      value?: T[];
      Count?: number;
    };

export function unwrapApiList<T>(response: ApiListResponse<T>): T[] {
  if (Array.isArray(response)) {
    return response;
  }

  return response.value ?? [];
}
