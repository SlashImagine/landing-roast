import { describe, it, expect } from 'vitest';
import { calculateScore, getGrade } from '../src/scorer.js';
import type { Finding } from '../src/types.js';

function makeFinding(severity: Finding['severity']): Finding {
  return { rule: 'test', category: 'Test', severity, message: 'test' };
}

describe('calculateScore', () => {
  it('returns 100 for no findings', () => {
    expect(calculateScore([])).toBe(100);
  });

  it('returns 100 for only passes', () => {
    expect(calculateScore([makeFinding('pass'), makeFinding('pass')])).toBe(100);
  });

  it('deducts 20 per critical', () => {
    expect(calculateScore([makeFinding('critical')])).toBe(80);
  });

  it('deducts 8 per warning', () => {
    expect(calculateScore([makeFinding('warning')])).toBe(92);
  });

  it('deducts 2 per info', () => {
    expect(calculateScore([makeFinding('info')])).toBe(98);
  });

  it('combines deductions', () => {
    const findings = [makeFinding('critical'), makeFinding('warning'), makeFinding('info')];
    expect(calculateScore(findings)).toBe(100 - 20 - 8 - 2);
  });

  it('never goes below 0', () => {
    const findings = Array.from({ length: 10 }, () => makeFinding('critical'));
    expect(calculateScore(findings)).toBe(0);
  });

  it('never exceeds 100', () => {
    expect(calculateScore([makeFinding('pass')])).toBeLessThanOrEqual(100);
  });
});

describe('getGrade', () => {
  it('returns A for 90+', () => {
    expect(getGrade(95).grade).toBe('A');
    expect(getGrade(90).grade).toBe('A');
  });

  it('returns B for 80-89', () => {
    expect(getGrade(85).grade).toBe('B');
    expect(getGrade(80).grade).toBe('B');
  });

  it('returns C for 65-79', () => {
    expect(getGrade(70).grade).toBe('C');
    expect(getGrade(65).grade).toBe('C');
  });

  it('returns D for 50-64', () => {
    expect(getGrade(55).grade).toBe('D');
    expect(getGrade(50).grade).toBe('D');
  });

  it('returns F for below 50', () => {
    expect(getGrade(49).grade).toBe('F');
    expect(getGrade(0).grade).toBe('F');
  });

  it('includes emoji and roast text', () => {
    const result = getGrade(30);
    expect(result.emoji).toBeDefined();
    expect(result.roast).toBeDefined();
    expect(result.roast.length).toBeGreaterThan(0);
  });
});
