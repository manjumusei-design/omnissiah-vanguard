export const ERROR_FLASH_SECONDS = 2.4;

export class MessageStack {
  private notice = '';
  private ambient = '';
  private hint = '';
  private task = '';
  private phase: string | null = null;
  private override: { text: string; remaining: number } | null = null;

current(): string {
    if (this.override) return this.override.text;
    if (this.phase !== null) return this.phase;
    if (this.task != '') return this.task;
    if (this.notice !== '') return this.notice;
    return this.ambient !== '' ? this.ambient : this.hint;
  }

  currentTask(): string {
    return this.task;
  }

  setTask(text: string): void {
    this.task = text;
  }
  
  setPhase(text: string | null): void {
    this.phase = text;
  }

  setBase(text: string): void{
    this.notice = text;
    if (this.override === null) return;
    this.override = null;
  }

  setAmbient(text: string): void {
    this.ambient = text;
    if(text === '') return;
    this.notice = '';
  }

  setIdleHint(text: string): void {
    this.hint = text;
  }

  clearNotice(): void {
    this.notice = '';
  }

  flashError(text: string, seconds: number = ERROR_FLASH_SECONDS): void {
    this.override = { text, remaining: seconds };
  }

  isFlashing(): boolean {
    return this.override !== null;
  }

  clearOverride(): void {
    this.override = null;
  }

  tick(dt: number): void {
    if (!this.override) return;
    this.override.remaining -= dt;
    if (this.override.remaining <= 0) this.override = null;
  }
}

export function sentenceCase(text: string): string {
  const trimmed = text.trimStart();
  if (trimmed.length === 0) return text;
  return text.slice(0, text.length - trimmed.length) + trimmed[0]!.toUpperCase() + trimmed.slice(1);
}