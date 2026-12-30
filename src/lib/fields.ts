import { isDay, isTime } from './dates';
import { toBasisPoints, toPaise } from './money';

/** A problem worth showing to whoever caused it, in plain words. */
export class PanelError extends Error {
  constructor(message: string, public status = 400, public fields?: Record<string, string>) {
    super(message);
  }
}

type Opts = { label: string; required?: boolean };

/**
 * Reads untrusted input (a form, or JSON from the API) field by field.
 * Each reader returns undefined when the field was not sent, null when it was
 * sent empty, and otherwise the cleaned value. Problems are collected so a
 * form can show all of them at once.
 */
export class Fields {
  errors: Record<string, string> = {};
  private partial: boolean;

  constructor(private src: Record<string, unknown>, opts: { partial?: boolean } = {}) {
    this.partial = opts.partial ?? false;
  }

  static fromForm(form: FormData, opts: { partial?: boolean } = {}): Fields {
    const src: Record<string, unknown> = {};
    for (const [k, v] of form.entries()) if (typeof v === 'string' && !k.startsWith('$')) src[k] = v;
    return new Fields(src, opts);
  }

  has(key: string): boolean {
    return this.src[key] !== undefined;
  }

  fail(key: string, message: string): undefined {
    this.errors[key] ??= message;
    return undefined;
  }

  /** The raw text, null when empty, undefined when it was not sent. */
  private raw(key: string, o: Opts): string | null | undefined {
    const v = this.src[key];
    if (v === undefined) {
      if (o.required && !this.partial) this.fail(key, `${o.label} is needed`);
      return undefined;
    }
    if (v === null || v === '') {
      if (o.required) this.fail(key, `${o.label} is needed`);
      return null;
    }
    if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') return this.fail(key, `${o.label} is not readable`);
    const text = String(v).replace(/\r\n/g, '\n').trim();
    if (text === '') {
      if (o.required) this.fail(key, `${o.label} is needed`);
      return null;
    }
    return text;
  }

  text(key: string, o: Opts & { max?: number }): string | null | undefined {
    const t = this.raw(key, o);
    const max = o.max ?? 255;
    if (t && t.length > max) return this.fail(key, `${o.label} is too long (${max} characters at most)`);
    return t;
  }

  choice<T extends string>(key: string, options: readonly T[], o: Opts): T | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t as null | undefined;
    const hit = options.find((x) => x.toLowerCase() === t.toLowerCase());
    return hit ?? this.fail(key, `${o.label} should be one of: ${options.join(', ')}`);
  }

  day(key: string, o: Opts): string | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t;
    return isDay(t) ? t : this.fail(key, `${o.label} should look like 2026-12-30`);
  }

  time(key: string, o: Opts): string | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t;
    const short = t.slice(0, 5);
    return isTime(short) ? short : this.fail(key, `${o.label} should look like 11:00`);
  }

  int(key: string, o: Opts & { min: number; max: number }): number | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t as null | undefined;
    const n = Number(t);
    if (!Number.isInteger(n) || n < o.min || n > o.max) return this.fail(key, `${o.label} should be a whole number from ${o.min} to ${o.max}`);
    return n;
  }

  money(key: string, o: Opts): number | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t as null | undefined;
    return toPaise(t) ?? this.fail(key, `${o.label} should be an amount in rupees, like 1,250 or 1250.50`);
  }

  percent(key: string, o: Opts): number | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t as null | undefined;
    return toBasisPoints(t) ?? this.fail(key, `${o.label} should be a percentage from 0 to 100`);
  }

  link(key: string, o: Opts): string | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t;
    const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
    try {
      const url = new URL(withScheme);
      if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !url.hostname.includes('.')) throw new Error();
      if (withScheme.length > 500) return this.fail(key, `${o.label} is too long`);
      return withScheme;
    } catch {
      return this.fail(key, `${o.label} should be a web address, like example.com`);
    }
  }

  email(key: string, o: Opts): string | null | undefined {
    const t = this.raw(key, o);
    if (!t) return t;
    if (t.length > 190 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(t)) return this.fail(key, `${o.label} should be an email address`);
    return t;
  }

  /** Ticked boxes: missing means "not ticked" on a form, "not sent" in the API. */
  flag(key: string): boolean | undefined {
    const v = this.src[key];
    if (v === undefined) return undefined;
    return v === true || v === 1 || ['1', 'true', 'on', 'yes'].includes(String(v).toLowerCase());
  }

  done(): void {
    const messages = Object.values(this.errors);
    if (messages.length) throw new PanelError(messages.length === 1 ? messages[0] : `${messages[0]}, and ${messages.length - 1} more to fix`, 400, this.errors);
  }
}
