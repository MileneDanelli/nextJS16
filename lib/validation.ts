import { validate as validateEmail } from "email-validator";
import zxcvbn from "zxcvbn";

/**
 * Validates if the email is valid
 */
export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  return validateEmail(email);
}

/**
 * Validates password strength
 * Returns { valid: boolean, score: number (0-4), feedback: string[] }
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  score: number;
  feedback: string[];
} {
  if (!password || password.length < 8) {
    return {
      valid: false,
      score: 0,
      feedback: ["The password must be at least 8 characters long"],
    };
  }

  if (password.length > 128) {
    return {
      valid: false,
      score: 0,
      feedback: ["The password must not be longer than 128 characters"],
    };
  }

  const result = zxcvbn(password);

  // Score 2+ is considered secure (medium or strong)
  const isValid = result.score >= 2;

  return {
    valid: isValid,
    score: result.score,
    feedback: result.feedback.suggestions || [],
  };
}

/**
 * Sanitizes and validates task titles
 */
export function sanitizeTaskTitle(title: string): { valid: boolean; title: string; error?: string } {
  if (!title || typeof title !== "string") {
    return { valid: false, title: "", error: "Title is required" };
  }

  const trimmed = title.trim();

  if (trimmed.length === 0) {
    return { valid: false, title: "", error: "Title cannot be empty" };
  }

  if (trimmed.length > 200) {
    return { valid: false, title: "", error: "Title must not be longer than 200 characters" };
  }

  // Remove dangerous control characters
  const sanitized = trimmed
    .replace(/[\x00-\x1F\x7F]/g, "") // Remove control characters
    .trim();

  return { valid: true, title: sanitized };
}
