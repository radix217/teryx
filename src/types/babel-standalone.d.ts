declare module '@babel/standalone' {
  export function transform(code: string, options?: any): { code?: string; map?: any };
  export const availablePresets: Record<string, any>;
  export const availablePlugins: Record<string, any>;
}
