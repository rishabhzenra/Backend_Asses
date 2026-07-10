import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

/**
 * Trims leading/trailing whitespace from every string field of an incoming
 * request body before it reaches ValidationPipe, so "  jane@doe.com " and
 * "jane@doe.com" aren't treated as different inputs by @IsEmail() etc.
 */
@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (
      metadata.type !== 'body' ||
      value === null ||
      typeof value !== 'object'
    ) {
      return value;
    }

    return this.trimObject(value as Record<string, unknown>);
  }

  private trimObject(input: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(input)) {
      if (typeof value === 'string') {
        result[key] = value.trim();
      } else if (
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value)
      ) {
        result[key] = this.trimObject(value as Record<string, unknown>);
      } else {
        result[key] = value;
      }
    }

    return result;
  }
}
