export type { ResultFlag, ReportItem, HealthReport } from "@shared/types"

export interface ReportCompareData {
  years: string[]
  indicators: Array<{
    name: string
    category: string
    unit: string
    values: Array<{
      year: string
      value: string
      flag: import("@shared/types").ResultFlag
    } | null>
  }>
}

export interface AIInterpretation {
  summary: string
  abnormalAnalysis: Array<{
    name: string
    value: string
    unit: string
    flag: string
    explanation: string
    risk: "low" | "medium" | "high"
  }>
  healthRisks: string[]
  recommendations: string[]
  lifestyleGuidance: string[]
  disclaimer: string
  model: string
  generatedAt: string
}
