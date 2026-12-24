const { getPaginationParams, buildPaginationMeta } = require('../src/utils/pagination');

describe('Pagination Utility', () => {
  it('should return default values when no parameters are provided', () => {
    const req = { query: {} };
    const result = getPaginationParams(req);
    expect(result).toEqual({ page: 1, pageSize: 20, skip: 0, take: 20 });
  });

  it('should parse valid page and pageSize parameters correctly', () => {
    const req = { query: { page: '2', pageSize: '30' } };
    const result = getPaginationParams(req);
    expect(result).toEqual({ page: 2, pageSize: 30, skip: 30, take: 30 });
  });

  it('should cap pageSize at 100', () => {
    const req = { query: { pageSize: '150' } };
    const result = getPaginationParams(req);
    expect(result.pageSize).toBe(100);
    expect(result.take).toBe(100);
  });

  it('should reject page <= 0', () => {
    const req0 = { query: { page: '0' } };
    const reqNeg = { query: { page: '-1' } };
    expect(() => getPaginationParams(req0)).toThrow('Invalid page parameter');
    expect(() => getPaginationParams(reqNeg)).toThrow('Invalid page parameter');
  });

  it('should reject pageSize <= 0', () => {
    const req0 = { query: { pageSize: '0' } };
    const reqNeg = { query: { pageSize: '-1' } };
    expect(() => getPaginationParams(req0)).toThrow('Invalid pageSize parameter');
    expect(() => getPaginationParams(reqNeg)).toThrow('Invalid pageSize parameter');
  });

  it('should ignore fractional parts by parsing as integer', () => {
    const req = { query: { page: '2.5', pageSize: '20.9' } };
    const result = getPaginationParams(req);
    expect(result).toEqual({ page: 2, pageSize: 20, skip: 20, take: 20 });
  });

  it('should reject non-numeric strings', () => {
    const req1 = { query: { page: 'abc' } };
    const req2 = { query: { pageSize: 'xyz' } };
    expect(() => getPaginationParams(req1)).toThrow('Invalid page parameter');
    expect(() => getPaginationParams(req2)).toThrow('Invalid pageSize parameter');
  });

  it('should handle absurdly large page safely without overflow issues in parsing (within safe limits)', () => {
    // JavaScript Number.MAX_SAFE_INTEGER is 9007199254740991
    const req = { query: { page: '900719925' } };
    const result = getPaginationParams(req);
    expect(result.page).toBe(900719925);
    expect(result.skip).toBe((900719925 - 1) * 20);
  });

  it('should build proper pagination meta', () => {
    const meta = buildPaginationMeta(2, 20, 45);
    expect(meta).toEqual({
      pagination: {
        page: 2,
        pageSize: 20,
        total: 45,
        totalPages: 3
      }
    });
  });
});
