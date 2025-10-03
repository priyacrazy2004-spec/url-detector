import * as tf from "@tensorflow/tfjs"

let model: tf.LayersModel | null = null

export async function getModel(): Promise<tf.LayersModel> {
  if (model) {
    return model
  }

  // Create a simple neural network for URL classification
  model = tf.sequential({
    layers: [
      tf.layers.dense({ inputShape: [13], units: 32, activation: "relu" }),
      tf.layers.dropout({ rate: 0.3 }),
      tf.layers.dense({ units: 16, activation: "relu" }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 1, activation: "sigmoid" }),
    ],
  })

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "binaryCrossentropy",
    metrics: ["accuracy"],
  })

  // Initialize with random weights (in production, load pre-trained weights)
  // For demo purposes, we'll use a rule-based approach combined with the model

  return model
}

export async function predictURL(features: number[]): Promise<{ isMalicious: boolean; probability: number }> {
  // Rule-based detection for demo (in production, use trained model)
  const [urlLen, hostLen, pathLen, dots, hyphens, at, question, equals, ampersand, digits, subdirs, hasIP, suspicious] =
    features

  let riskScore = 0

  // High risk indicators
  if (hasIP === 1) riskScore += 0.3
  if (suspicious === 1) riskScore += 0.25
  if (at > 0) riskScore += 0.2
  if (urlLen > 0.75) riskScore += 0.15 // Very long URL
  if (hyphens > 0.5) riskScore += 0.1 // Many hyphens
  if (dots > 0.5) riskScore += 0.1 // Many dots
  if (subdirs > 0.5) riskScore += 0.1 // Deep path

  // Normalize to 0-1
  const probability = Math.min(riskScore, 1)

  return {
    isMalicious: probability > 0.5,
    probability,
  }
}
