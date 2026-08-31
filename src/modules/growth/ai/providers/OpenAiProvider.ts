import { IAiProvider } from './IAiProvider';
export class OpenAiProvider implements IAiProvider {
  async generate(prompt: string) { return 'OpenAI Response'; }
}
