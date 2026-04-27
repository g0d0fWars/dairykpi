/// <reference types="vite/client" />

declare module "tabulator-tables" {
  export class TabulatorFull {
    constructor(element: HTMLElement, options?: unknown);
    destroy(): void;
    setColumns(columns: unknown): void;
    setData(data: unknown): void;
  }
}
