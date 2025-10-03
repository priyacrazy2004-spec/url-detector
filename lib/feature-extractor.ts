// Feature extraction utilities for URL analysis

export interface URLFeatures {
  urlLength: number
  hostnameLength: number
  pathLength: number
  numDots: number
  numHyphens: number
  numAt: number
  numQuestionMarks: number
  numEquals: number
  numAmpersands: number
  numDigits: number
  numSubdirectories: number
  hasIP: number
  hasSuspiciousKeywords: number
}

const suspiciousKeywords = [
  "login",
  "verify",
  "account",
  "update",
  "secure",
  "banking",
  "confirm",
  "signin",
  "password",
  "free",
  "winner",
  "click",
  "urgent",
  "suspended",
  "locked",
  "paypal",
  "ebay",
  "amazon",
]

export function extractFeatures(url: string): URLFeatures {
  try {
    const urlObj = new URL(url)
    const hostname = urlObj.hostname
    const pathname = urlObj.pathname
    const fullUrl = url.toLowerCase()

    // Count special characters
    const numDots = (url.match(/\./g) || []).length
    const numHyphens = (url.match(/-/g) || []).length
    const numAt = (url.match(/@/g) || []).length
    const numQuestionMarks = (url.match(/\?/g) || []).length
    const numEquals = (url.match(/=/g) || []).length
    const numAmpersands = (url.match(/&/g) || []).length
    const numDigits = (url.match(/\d/g) || []).length

    // Count subdirectories
    const numSubdirectories = pathname.split("/").filter((p) => p.length > 0).length

    // Check if hostname is an IP address
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/
    const hasIP = ipPattern.test(hostname) ? 1 : 0

    // Check for suspicious keywords
    const hasSuspiciousKeywords = suspiciousKeywords.some((keyword) => fullUrl.includes(keyword)) ? 1 : 0

    return {
      urlLength: url.length,
      hostnameLength: hostname.length,
      pathLength: pathname.length,
      numDots,
      numHyphens,
      numAt,
      numQuestionMarks,
      numEquals,
      numAmpersands,
      numDigits,
      numSubdirectories,
      hasIP,
      hasSuspiciousKeywords,
    }
  } catch (error) {
    // If URL parsing fails, return default features
    return {
      urlLength: url.length,
      hostnameLength: 0,
      pathLength: 0,
      numDots: 0,
      numHyphens: 0,
      numAt: 0,
      numQuestionMarks: 0,
      numEquals: 0,
      numAmpersands: 0,
      numDigits: 0,
      numSubdirectories: 0,
      hasIP: 0,
      hasSuspiciousKeywords: 1, // Assume suspicious if can't parse
    }
  }
}

export function normalizeFeatures(features: URLFeatures): number[] {
  // Normalize features to 0-1 range for better model performance
  return [
    Math.min(features.urlLength / 200, 1),
    Math.min(features.hostnameLength / 100, 1),
    Math.min(features.pathLength / 100, 1),
    Math.min(features.numDots / 10, 1),
    Math.min(features.numHyphens / 10, 1),
    Math.min(features.numAt / 3, 1),
    Math.min(features.numQuestionMarks / 5, 1),
    Math.min(features.numEquals / 10, 1),
    Math.min(features.numAmpersands / 10, 1),
    Math.min(features.numDigits / 20, 1),
    Math.min(features.numSubdirectories / 10, 1),
    features.hasIP,
    features.hasSuspiciousKeywords,
  ]
}
