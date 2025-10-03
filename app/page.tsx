"use client"

import type React from "react"

import { useState } from "react"
import { Shield, AlertTriangle, CheckCircle2, Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface ScanResult {
  url: string
  isMalicious: boolean
  probability: number
  confidence: number
  features: {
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
}

export default function Home() {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState("")

  const handleScan = async () => {
    if (!url.trim()) {
      setError("Please enter a URL to scan")
      return
    }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      })

      if (!response.ok) {
        throw new Error("Failed to scan URL")
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError("Failed to scan URL. Please check the URL and try again.")
      console.error("[v0] Scan error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleScan()
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="w-full max-w-4xl mb-12 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Shield className="w-12 h-12 text-primary" />
          <h1 className="text-5xl font-bold text-foreground">URL Guardian</h1>
        </div>
        <p className="text-xl text-muted-foreground">Advanced malicious URL detection powered by machine learning</p>
      </div>

      {/* Main Scanner Card */}
      <div className="w-full max-w-4xl bg-card border border-border rounded-lg p-8 shadow-2xl">
        <div className="space-y-6">
          {/* Input Section */}
          <div className="space-y-4">
            <label htmlFor="url-input" className="text-sm font-medium text-foreground">
              Enter URL to scan
            </label>
            <div className="flex gap-3">
              <Input
                id="url-input"
                type="text"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="flex-1 h-12 text-base bg-background border-input"
              />
              <Button
                onClick={handleScan}
                disabled={loading}
                size="lg"
                className="px-8 h-12 bg-primary hover:bg-primary/90"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Scanning
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Scan URL
                  </>
                )}
              </Button>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          {/* Results Section */}
          {result && (
            <div className="scan-result-enter space-y-6 pt-6 border-t border-border">
              {/* Status Banner */}
              <div
                className={`rounded-lg p-6 ${
                  result.isMalicious
                    ? "bg-destructive/10 border border-destructive/20"
                    : "bg-primary/10 border border-primary/20"
                }`}
              >
                <div className="flex items-start gap-4">
                  {result.isMalicious ? (
                    <AlertTriangle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
                  ) : (
                    <CheckCircle2 className="w-8 h-8 text-primary flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <h3
                      className={`text-2xl font-bold mb-2 ${result.isMalicious ? "text-destructive" : "text-primary"}`}
                    >
                      {result.isMalicious ? "Malicious URL Detected" : "URL is Safe"}
                    </h3>
                    <p className="text-foreground/80 break-all mb-3">{result.url}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-muted-foreground">Risk Score: </span>
                        <span className="font-mono font-bold text-foreground">
                          {(result.probability * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Confidence: </span>
                        <span className="font-mono font-bold text-foreground">
                          {(result.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature Analysis */}
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-foreground">Analysis Details</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <FeatureCard label="URL Length" value={result.features.urlLength} />
                  <FeatureCard label="Hostname Length" value={result.features.hostnameLength} />
                  <FeatureCard label="Path Length" value={result.features.pathLength} />
                  <FeatureCard label="Dots" value={result.features.numDots} />
                  <FeatureCard label="Hyphens" value={result.features.numHyphens} />
                  <FeatureCard label="@ Symbols" value={result.features.numAt} />
                  <FeatureCard label="Digits" value={result.features.numDigits} />
                  <FeatureCard label="Subdirectories" value={result.features.numSubdirectories} />
                  <FeatureCard
                    label="IP Address"
                    value={result.features.hasIP ? "Yes" : "No"}
                    warning={result.features.hasIP === 1}
                  />
                  <FeatureCard
                    label="Suspicious Keywords"
                    value={result.features.hasSuspiciousKeywords ? "Yes" : "No"}
                    warning={result.features.hasSuspiciousKeywords === 1}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-sm text-muted-foreground">
        <p>Powered by TensorFlow.js and advanced data analytics</p>
      </div>
    </div>
  )
}

function FeatureCard({
  label,
  value,
  warning = false,
}: {
  label: string
  value: string | number
  warning?: boolean
}) {
  return (
    <div className={`bg-secondary rounded-lg p-3 border ${warning ? "border-destructive/30" : "border-border"}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className={`text-lg font-mono font-semibold ${warning ? "text-destructive" : "text-foreground"}`}>
        {value}
      </div>
    </div>
  )
}
