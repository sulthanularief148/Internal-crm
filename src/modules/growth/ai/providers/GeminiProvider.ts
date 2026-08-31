import { IAiProvider } from './IAiProvider';
export class GeminiProvider implements IAiProvider {
  async generate(prompt: string) { return 'Gemini Response'; }
}
