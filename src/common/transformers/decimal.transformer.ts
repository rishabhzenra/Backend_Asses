import { ValueTransformer } from 'typeorm';

/**
 * TypeORM returns 'decimal' columns as strings on Postgres to avoid float
 * precision loss. This transformer normalizes it back to a JS number on
 * read while writing the raw number through unchanged.
 */
export const DecimalTransformer: ValueTransformer = {
  to: (value?: number) => value,
  from: (value?: string | number) =>
    value === null || value === undefined ? value : Number(value),
};
