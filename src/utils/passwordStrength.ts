import { PasswordStrength } from '../types';

// Common passwords dictionary for basic check
const commonPasswords = [
  'password', '123456', '12345678', 'qwerty', 'abc123', 'monkey',
  '1234567', 'letmein', 'trustno1', 'dragon', 'baseball', 'iloveyou',
  'master', 'sunshine', 'ashley', 'bailey', 'passw0rd', 'shadow',
  '123123', '654321', 'superman', 'qazwsx', 'michael', 'football',
  'password1', 'password123', 'welcome', 'hello', 'charlie', 'donald',
  'admin', 'login', 'starwars', '1234567890', 'test', 'guest'
];

// Character sets
const CHAR_LOWER = 'abcdefghijklmnopqrstuvwxyz';
const CHAR_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CHAR_DIGITS = '0123456789';
const CHAR_SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Calculate password entropy in bits
function calculateEntropy(password: string): number {
  let charsetSize = 0;
  
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;
  
  if (charsetSize === 0) return 0;
  
  return password.length * Math.log2(charsetSize);
}

// Estimate crack time based on modern GPU hash rate
function estimateCrackTime(entropy: number, attemptsPerSecond: number = 100000000000): string {
  // Total combinations = 2^entropy
  const combinations = Math.pow(2, entropy);
  
  // Average case is half of all combinations
  const averageAttempts = combinations / 2;
  const seconds = averageAttempts / attemptsPerSecond;
  
  if (seconds < 1) return 'Instantly';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 31536000 * 1000000) return `${Math.round(seconds / 31536000 / 1000)} thousand years`;
  if (seconds < 31536000 * 1000000000) return `${Math.round(seconds / 31536000 / 1000000)} million years`;
  return 'Billions+ years';
}

// Check for common patterns
function checkPatterns(password: string): string[] {
  const patterns: string[] = [];
  
  // Sequential characters
  if (/(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i.test(password)) {
    patterns.push('sequential');
  }
  
  // Repeated characters
  if (/(.)\1{2,}/.test(password)) {
    patterns.push('repeated');
  }
  
  // Keyboard patterns
  if (/(qwerty|asdf|zxcv|1234|qazwsx)/i.test(password)) {
    patterns.push('keyboard');
  }
  
  // Date patterns (YYYY, MM/DD, etc.)
  if (/(19|20)\d{2}/.test(password) || /\d{2}\/\d{2}/.test(password)) {
    patterns.push('date');
  }
  
  return patterns;
}

export function analyzePassword(password: string): PasswordStrength {
  const suggestions: string[] = [];
  let score = 0;
  
  // Length checks
  if (password.length === 0) {
    return {
      score: 0,
      rating: 'Weak',
      crackTime: 'Instantly',
      suggestions: ['Enter a password to analyze'],
      entropy: 0
    };
  }
  
  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 15;
  if (password.length >= 16) score += 10;
  if (password.length >= 20) score += 5;
  
  if (password.length < 8) {
    suggestions.push('Use at least 8 characters (12+ recommended)');
  }
  
  // Character variety checks
  let varietyCount = 0;
  if (/[a-z]/.test(password)) {
    score += 10;
    varietyCount++;
  }
  if (/[A-Z]/.test(password)) {
    score += 10;
    varietyCount++;
  }
  if (/[0-9]/.test(password)) {
    score += 10;
    varietyCount++;
  }
  if (/[^a-zA-Z0-9]/.test(password)) {
    score += 15;
    varietyCount++;
  }
  
  if (varietyCount < 4) {
    suggestions.push('Mix uppercase, lowercase, numbers, and symbols');
  }
  
  // Check for common passwords
  if (commonPasswords.includes(password.toLowerCase())) {
    score = 0;
    suggestions.push('This is a commonly used password - choose something unique');
  }
  
  // Check for patterns
  const patterns = checkPatterns(password);
  if (patterns.includes('sequential')) {
    score -= 10;
    suggestions.push('Avoid sequential characters (abc, 123)');
  }
  if (patterns.includes('repeated')) {
    score -= 10;
    suggestions.push('Avoid repeated characters (aaa, 111)');
  }
  if (patterns.includes('keyboard')) {
    score -= 15;
    suggestions.push('Avoid keyboard patterns (qwerty, asdf)');
  }
  if (patterns.includes('date')) {
    score -= 10;
    suggestions.push('Avoid date patterns in passwords');
  }
  
  // Calculate entropy
  const entropy = calculateEntropy(password);
  
  // Determine rating
  let rating: PasswordStrength['rating'];
  if (score <= 20 || entropy < 28) {
    rating = 'Weak';
  } else if (score <= 40 || entropy < 36) {
    rating = 'Fair';
  } else if (score <= 60 || entropy < 50) {
    rating = 'Good';
  } else if (score <= 80 || entropy < 70) {
    rating = 'Strong';
  } else {
    rating = 'Very Strong';
  }
  
  // Adjust score based on entropy for more accurate rating
  const entropyScore = Math.min(50, entropy / 1.5);
  score = Math.min(100, score + entropyScore);
  
  // Crack time with different scenarios
  const crackTimeOffline = estimateCrackTime(entropy, 100000000000); // 100 billion/sec (modern GPU)
  const crackTimeOnline = estimateCrackTime(entropy, 10000); // 10,000/sec (online attack)
  
  // Use offline time as primary metric but add context
  const crackTime = `${crackTimeOffline} (offline GPU) / ${crackTimeOnline} (online)`;
  
  // Add entropy-specific suggestions
  if (entropy < 40 && password.length >= 8) {
    suggestions.push('Add more unique characters to increase entropy');
  }
  if (entropy >= 70 && suggestions.length === 0) {
    suggestions.push('Excellent password strength!');
  }
  
  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    rating,
    crackTime,
    suggestions,
    entropy: Math.round(entropy * 10) / 10
  };
}

export function getStrengthColor(score: number): string {
  if (score <= 20) return '#ef4444'; // Red
  if (score <= 40) return '#f97316'; // Orange
  if (score <= 60) return '#f59e0b'; // Amber
  if (score <= 80) return '#00d4aa'; // Teal
  return '#10b981'; // Green
}

export function getStrengthLabel(score: number): string {
  if (score <= 20) return 'Weak';
  if (score <= 40) return 'Fair';
  if (score <= 60) return 'Good';
  if (score <= 80) return 'Strong';
  return 'Very Strong';
}

