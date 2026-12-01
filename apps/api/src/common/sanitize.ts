import { BadRequestException } from '@nestjs/common';
import { LOCALE_CODES } from '@kafe/shared';

export type FieldType =
  | 'string'
  | 'text'
  | 'slug'
  | 'url'
  | 'int'
  | 'float'
  | 'decimal'
  | 'bool'
  | 'date'
  | 'localized'
  | 'enum'
  | 'email';

export interface Field {
  type: FieldType;
  required?: boolean;
  nullable?: boolean;
  max?: number;
  min?: number;
  values?: readonly string[];
}

export type FieldSpec = Record<string, Field>;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Whitelist + validate + coerce an untrusted body against a FieldSpec.
 * Unknown keys are dropped. With `partial`, missing fields are simply skipped (PATCH semantics).
 */
export function sanitize(spec: FieldSpec, body: unknown, partial: boolean): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Request body must be a JSON object');
  }
  const src = body as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const [key, f] of Object.entries(spec)) {
    const raw = src[key];
    if (raw === undefined) {
      if (f.required && !partial) errors.push(`${key} is required`);
      continue;
    }
    if (raw === null || raw === '') {
      if (f.nullable || (!f.required && f.type !== 'bool')) {
        out[key] = null;
        continue;
      }
      errors.push(`${key} is required`);
      continue;
    }
    const err = (m: string) => errors.push(`${key} ${m}`);
    switch (f.type) {
      case 'string':
      case 'text':
      case 'slug':
      case 'url':
      case 'email': {
        if (typeof raw !== 'string') {
          err('must be a string');
          break;
        }
        const v = raw.trim();
        const max = f.max ?? (f.type === 'text' ? 5000 : 300);
        if (v.length > max) err(`must be at most ${max} characters`);
        else if (f.type === 'slug' && !SLUG.test(v)) err('must be lowercase letters, numbers and dashes');
        else if (f.type === 'email' && !EMAIL.test(v)) err('must be a valid email');
        else if (f.type === 'url' && !(v.startsWith('/') || /^https?:\/\//i.test(v))) err('must be an http(s) URL or a site path');
        else out[key] = v;
        break;
      }
      case 'int':
      case 'float':
      case 'decimal': {
        const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
        if (!Number.isFinite(n)) err('must be a number');
        else if (f.type === 'int' && !Number.isInteger(n)) err('must be an integer');
        else if (f.min !== undefined && n < f.min) err(`must be ≥ ${f.min}`);
        else if (f.max !== undefined && n > f.max) err(`must be ≤ ${f.max}`);
        else out[key] = f.type === 'decimal' ? n.toFixed(2) : n;
        break;
      }
      case 'bool': {
        if (typeof raw === 'boolean') out[key] = raw;
        else if (raw === 'true' || raw === 'false') out[key] = raw === 'true';
        else err('must be true or false');
        break;
      }
      case 'date': {
        const d = new Date(raw as string);
        if (typeof raw !== 'string' || Number.isNaN(d.getTime())) err('must be an ISO date-time');
        else out[key] = d;
        break;
      }
      case 'enum': {
        if (typeof raw !== 'string' || !f.values?.includes(raw)) err(`must be one of: ${f.values?.join(', ')}`);
        else out[key] = raw;
        break;
      }
      case 'localized': {
        if (typeof raw !== 'object' || Array.isArray(raw)) {
          err('must be an object of locale → text');
          break;
        }
        const clean: Record<string, string> = {};
        for (const [loc, text] of Object.entries(raw as Record<string, unknown>)) {
          if (!(LOCALE_CODES as readonly string[]).includes(loc)) {
            err(`has unsupported locale "${loc}"`);
            continue;
          }
          if (typeof text !== 'string') {
            err(`.${loc} must be a string`);
            continue;
          }
          const t = text.trim();
          if (t.length > (f.max ?? 5000)) err(`.${loc} is too long`);
          else if (t) clean[loc] = t;
        }
        if (f.required && !clean.en) err('.en (English) is required');
        else out[key] = clean;
        break;
      }
    }
  }
  if (errors.length) throw new BadRequestException({ statusCode: 400, message: errors, error: 'Bad Request' });
  return out;
}
