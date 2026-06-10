import { reports } from "../../database/store"
import { config } from "../../config/app"
import { AppError } from "../../shared/errors/AppError"
import type { ReportRecord } from "../../database/types"

// AI 解读结果类型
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

// 简单的频率限制存储
const rateLimitStore = new Map<number, number[]>()

function buildPrompt(report: ReportRecord): string {
  const abnormalItems = report.items.filter((i) => i.resultFlag !== "normal")
  const normalItems = report.items.filter((i) => i.resultFlag === "normal")

  const itemsText = report.items
    .map((i) => {
      const flag = i.resultFlag === "normal" ? "正常" : i.resultFlag === "abnormal_high" ? "偏高" : "偏低"
      return `- ${i.itemName}(${i.itemCategory}): ${i.value} ${i.unit} [参考: ${i.referenceRangeMin}~${i.referenceRangeMax}] → ${flag}`
    })
    .join("\n")

  return `你是一位专业的健康体检报告解读医生。请根据以下体检报告数据，提供详细的AI解读分析。

## 报告基本信息
- 报告日期: ${report.reportDate}
- 体检机构: ${report.hospital}
- 健康评分: ${report.overallScore}/100
- 总检查项: ${report.items.length}项
- 异常项: ${abnormalItems.length}项

## 检查指标数据
${itemsText}

## 请按以下JSON格式输出（不要输出其他内容）：
{
  "summary": "整体健康状况总结（2-3句话）",
  "abnormalAnalysis": [
    {
      "name": "指标名称",
      "value": "检测值",
      "unit": "单位",
      "flag": "偏高或偏低",
      "explanation": "该指标异常的可能原因和意义（1-2句话）",
      "risk": "low/medium/high"
    }
  ],
  "healthRisks": ["健康风险1", "健康风险2"],
  "recommendations": ["改善建议1", "改善建议2"],
  "lifestyleGuidance": ["生活方式指导1", "生活方式指导2"]
}

要求：
1. 用中文回答
2. 对每个异常指标给出通俗易懂的解释
3. 建议要具体可操作
4. risk字段根据异常严重程度评估: low(轻微偏离), medium(明显偏离), high(严重偏离)
5. 如果没有异常指标，abnormalAnalysis为空数组，并给出健康维护建议`
}

// 构建 mock 响应（当 AI_PROVIDER=mock 或无 API Key 时使用）
function buildMockInterpretation(report: ReportRecord): AIInterpretation {
  const abnormalItems = report.items.filter((i) => i.resultFlag !== "normal")

  const abnormalAnalysis = abnormalItems.map((item) => {
    const isHigh = item.resultFlag === "abnormal_high"
    let explanation = ""
    let risk: "low" | "medium" | "high" = "low"

    // 根据指标名称生成针对性解释
    switch (item.itemName) {
      case "总胆固醇":
        explanation = isHigh
          ? "总胆固醇偏高可能与饮食中饱和脂肪摄入过多、缺乏运动有关。长期偏高会增加动脉硬化和心血管疾病风险。"
          : "总胆固醇偏低较为少见，可能与营养不良或肝功能异常有关。"
        risk = isHigh ? "medium" : "low"
        break
      case "甘油三酯":
        explanation = isHigh
          ? "甘油三酯偏高常与高脂饮食、饮酒、缺乏运动相关，是代谢综合征的重要指标。"
          : "甘油三酯偏低通常无临床意义，可能与近期饮食清淡有关。"
        risk = isHigh ? "medium" : "low"
        break
      case "收缩压":
        explanation = isHigh
          ? "收缩压偏高提示可能存在高血压倾向，需关注心血管健康，建议定期监测血压变化。"
          : "收缩压偏低可能与体质偏弱、血容量不足有关，如伴有头晕症状建议就医。"
        risk = isHigh ? "high" : "low"
        break
      case "舒张压":
        explanation = isHigh
          ? "舒张压偏高反映外周血管阻力增大，常见于年轻高血压患者，需注意生活方式调整。"
          : "舒张压偏低通常临床意义不大，如无不适症状无需特殊处理。"
        risk = isHigh ? "medium" : "low"
        break
      case "空腹血糖":
        explanation = isHigh
          ? "空腹血糖偏高需警惕糖尿病前期或糖尿病可能，建议进一步做糖耐量试验确认。"
          : "空腹血糖偏低可能提示低血糖倾向，建议规律进餐，避免长时间空腹。"
        risk = isHigh ? "high" : "medium"
        break
      default:
        explanation = isHigh
          ? `${item.itemName}检测值 ${item.value}${item.unit}，高于参考范围 ${item.referenceRangeMin}~${item.referenceRangeMax}，建议结合临床症状进一步检查。`
          : `${item.itemName}检测值 ${item.value}${item.unit}，低于参考范围 ${item.referenceRangeMin}~${item.referenceRangeMax}，建议关注营养状况。`
        risk = "low"
    }

    return {
      name: item.itemName,
      value: item.value,
      unit: item.unit,
      flag: isHigh ? "偏高" : "偏低",
      explanation,
      risk,
    }
  })

  // 生成健康风险
  const healthRisks: string[] = []
  if (abnormalItems.some((i) => i.itemCategory === "血脂")) {
    healthRisks.push("血脂异常可能增加动脉粥样硬化和心血管疾病风险")
  }
  if (abnormalItems.some((i) => i.itemCategory === "心血管")) {
    healthRisks.push("血压偏高需持续关注，长期高血压可损害心脑肾等靶器官")
  }
  if (abnormalItems.some((i) => i.itemCategory === "血糖")) {
    healthRisks.push("血糖异常需警惕糖尿病及其并发症风险")
  }
  if (abnormalItems.some((i) => i.itemCategory === "肝功能")) {
    healthRisks.push("肝功能指标异常需排除肝脏疾病可能")
  }
  if (healthRisks.length === 0) {
    healthRisks.push("当前各项指标基本正常，整体健康风险较低")
  }

  // 生成改善建议
  const recommendations: string[] = []
  if (abnormalItems.some((i) => i.itemCategory === "血脂")) {
    recommendations.push("建议减少饱和脂肪和反式脂肪摄入，增加富含 Omega-3 的食物如深海鱼类")
    recommendations.push("可考虑每日补充膳食纤维 25-30g，有助于降低胆固醇吸收")
  }
  if (abnormalItems.some((i) => i.itemCategory === "心血管")) {
    recommendations.push("建议每日食盐摄入控制在 5g 以下，增加富含钾的食物如香蕉、土豆")
    recommendations.push("建议每周至少进行 150 分钟中等强度有氧运动，如快走、游泳")
  }
  if (abnormalItems.some((i) => i.itemCategory === "血糖")) {
    recommendations.push("建议控制精制碳水化合物摄入，选择低升糖指数(GI)食物")
  }
  if (recommendations.length === 0) {
    recommendations.push("当前指标正常，建议保持均衡饮食，每日摄入充足的蔬菜水果")
    recommendations.push("建议每年进行一次常规体检，持续跟踪健康状况")
  }

  // 生活方式指导
  const lifestyleGuidance = [
    "保持规律作息，建议每晚 7-8 小时优质睡眠",
    "每周进行 3-5 次、每次 30 分钟以上的中等强度运动",
    "保持积极乐观的心态，适当进行放松训练如冥想或瑜伽",
    "戒烟限酒，男性每日酒精摄入不超过 25g，女性不超过 15g",
    "每日饮水 1500-1700ml，少量多次饮用",
  ]

  const summary =
    abnormalItems.length === 0
      ? `本次体检共检查 ${report.items.length} 项指标，各项指标均在正常范围内，整体健康状况良好。建议继续保持良好的生活习惯，定期体检。`
      : `本次体检共检查 ${report.items.length} 项指标，其中 ${abnormalItems.length} 项异常。健康评分 ${report.overallScore} 分。${abnormalItems.some((i) => i.itemCategory === "血脂") ? "血脂相关指标需要关注，" : ""}${abnormalItems.some((i) => i.itemCategory === "心血管") ? "血压指标偏高需持续监测，" : ""}建议结合以下分析进行针对性调整。`

  return {
    summary,
    abnormalAnalysis,
    healthRisks,
    recommendations,
    lifestyleGuidance,
    disclaimer: "本解读由 AI 辅助生成，仅供参考，不构成医疗诊断或治疗建议。具体健康问题请咨询专业医疗机构或医生。",
    model: config.ai.provider === "mock" ? "内置智能分析引擎" : config.ai.displayName,
    generatedAt: new Date().toISOString(),
  }
}

export class AIService {
  // 检查频率限制
  checkRateLimit(userId: number): boolean {
    const now = Date.now()
    const oneHourAgo = now - 60 * 60 * 1000
    const userRequests = rateLimitStore.get(userId) || []
    const recentRequests = userRequests.filter((t) => t > oneHourAgo)
    rateLimitStore.set(userId, recentRequests)
    return recentRequests.length < config.ai.rateLimitPerHour
  }

  recordRequest(userId: number) {
    const userRequests = rateLimitStore.get(userId) || []
    userRequests.push(Date.now())
    rateLimitStore.set(userId, userRequests)
  }

  // 获取报告并验证权限
  getReportForUser(userId: number, reportId: number): ReportRecord {
    const report = reports.find((r) => r.id === reportId && r.userId === userId)
    if (!report) throw AppError.notFound("报告不存在或无权访问")
    return report
  }

  // 生成 AI 解读
  async interpretReport(userId: number, reportId: number): Promise<AIInterpretation> {
    // 频率限制检查
    if (!this.checkRateLimit(userId)) {
      throw new AppError(`AI 解读次数已达上限（每小时 ${config.ai.rateLimitPerHour} 次），请稍后再试`, 429)
    }

    const report = this.getReportForUser(userId, reportId)
    const prompt = buildPrompt(report)

    // 根据 provider 决定调用方式
    if (config.ai.provider === "mock" || !config.ai.apiKey) {
      // 模拟延迟 + mock 响应
      await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))
      const result = buildMockInterpretation(report)
      this.recordRequest(userId)
      return result
    }

    // 调用 OpenAI 兼容 API
    try {
      const response = await fetch(`${config.ai.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.ai.apiKey}`,
        },
        body: JSON.stringify({
          model: config.ai.model,
          messages: [
            {
              role: "system",
              content: "你是一位专业的健康体检报告解读医生，擅长用通俗易懂的语言解释医学指标。请严格按照要求的JSON格式输出。",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: config.ai.maxTokens,
          temperature: config.ai.temperature,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("AI API error:", response.status, errorText)
        throw new AppError("AI 服务暂时不可用，请稍后重试", 502)
      }

      const data = await response.json() as any
      const content = data.choices?.[0]?.message?.content || ""

      // 尝试解析 JSON
      let parsed: any
      try {
        // 提取 JSON 部分（兼容 markdown code block）
        const jsonMatch = content.match(/\{[\s\S]*\}/)
        parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null
      } catch {
        console.error("AI response parse error, falling back to mock")
        parsed = null
      }

      // 如果解析成功，构建结果
      if (parsed && parsed.summary) {
        const result: AIInterpretation = {
          summary: parsed.summary || "",
          abnormalAnalysis: (parsed.abnormalAnalysis || []).map((item: any) => ({
            name: item.name || "",
            value: item.value || "",
            unit: item.unit || "",
            flag: item.flag || "",
            explanation: item.explanation || "",
            risk: (["low", "medium", "high"].includes(item.risk) ? item.risk : "low") as "low" | "medium" | "high",
          })),
          healthRisks: parsed.healthRisks || [],
          recommendations: parsed.recommendations || [],
          lifestyleGuidance: parsed.lifestyleGuidance || [],
          disclaimer: "本解读由 AI 辅助生成，仅供参考，不构成医疗诊断或治疗建议。具体健康问题请咨询专业医疗机构或医生。",
          model: config.ai.displayName,
          generatedAt: new Date().toISOString(),
        }
        this.recordRequest(userId)
        return result
      }

      // 解析失败则 fallback 到 mock
      console.warn("AI response not in expected format, using mock fallback")
      const mockResult = buildMockInterpretation(report)
      mockResult.model = `${config.ai.displayName}(fallback)`
      this.recordRequest(userId)
      return mockResult
    } catch (error) {
      if (error instanceof AppError) throw error
      console.error("AI API call failed:", error)
      // 网络错误时 fallback 到 mock
      const mockResult = buildMockInterpretation(report)
      mockResult.model = "内置智能分析引擎(fallback)"
      this.recordRequest(userId)
      return mockResult
    }
  }
}

export const aiService = new AIService()
