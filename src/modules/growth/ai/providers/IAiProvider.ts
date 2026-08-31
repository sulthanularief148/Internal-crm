export interface IAiProvider {
  generate(prompt: string): Promise<string>;
}
