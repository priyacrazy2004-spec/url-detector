import { type NextRequest, NextResponse } from "next/server"
import { extractFeatures, normalizeFeatures } from "@/lib/feature-extractor"
import { predictURL } from "@/lib/ml-model"

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Invalid URL provided" }, { status: 400 })
    }

    // Extract features from URL
    const features = extractFeatures(url)
    const normalizedFeatures = normalizeFeatures(features)

    // Get prediction from ML model
    const prediction = await predictURL(normalizedFeatures)

    return NextResponse.json({
      url,
      features,
      isMalicious: prediction.isMalicious,
      probability: prediction.probability,
      confidence: Math.abs(prediction.probability - 0.5) * 2, // 0-1 scale
    })
  } catch (error) {
    console.error("[v0] Error scanning URL:", error)
    return NextResponse.json({ error: "Failed to scan URL" }, { status: 500 })
  }
}
