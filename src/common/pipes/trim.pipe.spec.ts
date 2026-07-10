import { ArgumentMetadata } from '@nestjs/common';
import { TrimPipe } from './trim.pipe';

describe('TrimPipe', () => {
  const pipe = new TrimPipe();
  const bodyMetadata: ArgumentMetadata = { type: 'body' };
  const queryMetadata: ArgumentMetadata = { type: 'query' };

  it('trims top-level string fields on a body payload', () => {
    const result = pipe.transform(
      { email: '  jane@example.com  ', name: 'Jane' },
      bodyMetadata,
    );
    expect(result).toEqual({ email: 'jane@example.com', name: 'Jane' });
  });

  it('trims nested string fields', () => {
    const result = pipe.transform(
      { customer: { name: '  Jane  ' }, count: 2 },
      bodyMetadata,
    );
    expect(result).toEqual({ customer: { name: 'Jane' }, count: 2 });
  });

  it('leaves arrays and non-string values untouched', () => {
    const result = pipe.transform(
      { tags: ['  a  ', 'b'], active: true, price: 9.5 },
      bodyMetadata,
    );
    expect(result).toEqual({ tags: ['  a  ', 'b'], active: true, price: 9.5 });
  });

  it('ignores non-body metadata (e.g. query, param)', () => {
    const result = pipe.transform({ search: '  x  ' }, queryMetadata);
    expect(result).toEqual({ search: '  x  ' });
  });

  it('passes through non-object values unchanged', () => {
    expect(pipe.transform('  raw  ', bodyMetadata)).toBe('  raw  ');
    expect(pipe.transform(null, bodyMetadata)).toBeNull();
  });
});
