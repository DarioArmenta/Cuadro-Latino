// Statistical functions for Latin Square ANOVA

/**
 * Log gamma function using Lanczos approximation
 */
function logGamma(x: number): number {
  const cof = [
    76.18009172947146,
    -86.50532032941677,
    24.01409824083091,
    -1.231739572450155,
    0.1208650973866179e-2,
    -0.5395239384953e-5
  ];
  
  let ser = 1.000000000190015;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  
  for (let j = 0; j < 6; j++) {
    ser += cof[j] / (x + j + 1);
  }
  
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}

/**
 * Incomplete beta function using continued fraction
 */
function incompleteBeta(x: number, a: number, b: number): number {
  if (x === 0) return 0;
  if (x === 1) return 1;
  
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + 
    a * Math.log(x) + b * Math.log(1 - x)
  );
  
  if (x < (a + 1) / (a + b + 2)) {
    return bt * betacf(x, a, b) / a;
  } else {
    return 1 - bt * betacf(1 - x, b, a) / b;
  }
}

/**
 * Continued fraction for incomplete beta function (Lentz's method)
 */
function betacf(x: number, a: number, b: number): number {
  const MAXIT = 100;
  const EPS = 3e-7;
  const FPMIN = 1e-30;
  
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - qab * x / qap;
  
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    
    if (Math.abs(del - 1) < EPS) break;
  }
  
  return h;
}

/**
 * F-distribution CDF: P(F <= f)
 * Returns the probability that an F random variable is less than or equal to f
 * Uses the relationship: P(F <= f) = I_x(df1/2, df2/2)
 * where x = df1*f / (df1*f + df2)
 */
function fcdf(f: number, df1: number, df2: number): number {
  if (f <= 0) return 0;
  if (!isFinite(f)) return 1;
  // Correct formula: x = df1*f / (df1*f + df2)
  const x = (df1 * f) / (df1 * f + df2);
  return incompleteBeta(x, df1 / 2, df2 / 2);
}

/**
 * F-distribution inverse (quantile function)
 * Finds the value f such that P(F <= f) = p
 * Uses bisection method
 */
function finv(p: number, df1: number, df2: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return Infinity;
  
  // Initial bounds for bisection
  let low = 0;
  let high = 10000; // Increased upper bound for small df values
  
  // Bisection with 100 iterations for high precision
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const cdfVal = fcdf(mid, df1, df2);
    
    if (Math.abs(cdfVal - p) < 1e-10) {
      return mid;
    }
    
    if (cdfVal < p) {
      low = mid;
    } else {
      high = mid;
    }
  }
  
  return (low + high) / 2;
}

/**
 * Calculate p-value for F-test
 * p-value = P(F > F₀) = 1 - P(F <= F₀)
 */
export function fTestPValue(
  fValue: number,
  dfNumerator: number,
  dfDenominator: number
): number {
  if (fValue <= 0 || dfNumerator <= 0 || dfDenominator <= 0) {
    return 1;
  }
  
  // P(F > fValue) = 1 - CDF(fValue)
  const cdf = fcdf(fValue, dfNumerator, dfDenominator);
  const pValue = 1 - cdf;
  
  return Math.max(0, Math.min(1, pValue));
}

/**
 * Calculate critical F-value from Fisher table
 * F_crit = F_inv(1 - alpha, df_numerator, df_denominator)
 * This is the value from the Fisher table for given alpha
 */
export function fCriticalValue(
  alpha: number,
  dfNumerator: number,
  dfDenominator: number
): number {
  return finv(1 - alpha, dfNumerator, dfDenominator);
}

/**
 * Format p-value for display
 */
export function formatPValue(pValue: number): string {
  if (pValue < 0.0001) {
    return "< 0.0001";
  } else if (pValue < 0.001) {
    return pValue.toFixed(5);
  } else if (pValue < 0.01) {
    return pValue.toFixed(4);
  } else {
    return pValue.toFixed(3);
  }
}

/**
 * Check if result is significant at given alpha level
 */
export function isSignificant(pValue: number, alpha: number = 0.05): boolean {
  return pValue < alpha;
}

/**
 * Round to specified decimal places
 */
export function round(value: number, decimals: number = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
