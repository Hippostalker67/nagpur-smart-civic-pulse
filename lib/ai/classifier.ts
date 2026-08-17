export interface AIClassificationResult {
  category: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  severityScore: number; // 0 - 100
  department: string;
  reason: string;
  modelUsed: string;
  confidence: number;
  rawResponse?: string;
}

export const CIVIC_CATEGORIES = [
  "Road & Potholes",
  "Garbage & Sanitation",
  "Electricity & Streetlights",
  "Water Supply",
  "Drainage & Sewage",
  "Traffic & Public Safety",
  "Public Infrastructure",
  "Other"
] as const;

export type CivicCategory = (typeof CIVIC_CATEGORIES)[number];

export const DEPARTMENT_MAPPINGS: Record<CivicCategory, string> = {
  "Road & Potholes": "Road & Civil Infrastructure Maintenance",
  "Garbage & Sanitation": "Solid Waste & Sanitation Department",
  "Electricity & Streetlights": "Electrical & Streetlight Engineering",
  "Water Supply": "Nagpur Water Supply & OCW Operations",
  "Drainage & Sewage": "Sewage, Stormwater & Drainage Works",
  "Traffic & Public Safety": "Traffic Police & City Safety Authority",
  "Public Infrastructure": "Town Planning & Public Works Department",
  "Other": "General Municipal Grievance Cell"
};

/**
 * Intelligent deterministic fallback classifier if LM Studio is offline
 */
export function classifyWithHeuristicRules(
  title: string,
  description: string,
  area?: string,
  landmark?: string
): AIClassificationResult {
  const contentText = `${title} ${description}`.toLowerCase();
  const contextText = `${title} ${description} ${area || ""} ${landmark || ""}`.toLowerCase();

  let category: CivicCategory = "Other";
  let urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "MEDIUM";
  let severityScore = 55;
  let reason = "Classified based on civic grievance context and urban impact.";

  // 1. Electricity & Streetlights (High Danger Priority)
  if (
    contentText.includes("electric") ||
    contentText.includes("transformer") ||
    contentText.includes("spark") ||
    contentText.includes("live wire") ||
    contentText.includes("hanging wire") ||
    contentText.includes("pole") ||
    contentText.includes("shock") ||
    contentText.includes("blackout") ||
    contentText.includes("street light") ||
    contentText.includes("streetlight") ||
    contentText.includes("dark spot") ||
    contentText.includes("short circuit")
  ) {
    category = "Electricity & Streetlights";
    if (
      contentText.includes("spark") ||
      contentText.includes("hanging wire") ||
      contentText.includes("live wire") ||
      contentText.includes("shock") ||
      contentText.includes("fire") ||
      contentText.includes("transformer")
    ) {
      urgency = "CRITICAL";
      severityScore = 95;
      reason = "Exposed or sparking electrical infrastructure presents acute electrocution danger to pedestrians and livestock.";
    } else if (contentText.includes("entire street") || contentText.includes("dark") || contentText.includes("safety at night")) {
      urgency = "HIGH";
      severityScore = 72;
      reason = "Multiple streetlights non-functional creating public safety vulnerability and low visibility at night.";
    } else {
      urgency = "MEDIUM";
      severityScore = 52;
      reason = "Single faulty streetlight fixture requiring bulb/sensor replacement.";
    }
  }
  // 2. Drainage & Sewage
  else if (
    contentText.includes("sewage") ||
    contentText.includes("drain") ||
    contentText.includes("gutter") ||
    contentText.includes("overflow") ||
    contentText.includes("manhole") ||
    contentText.includes("waterlog") ||
    contentText.includes("choke") ||
    contentText.includes("nullah") ||
    contentText.includes("stagnant")
  ) {
    category = "Drainage & Sewage";
    if (contentText.includes("open manhole") || contentText.includes("flooding") || contentText.includes("hospital")) {
      urgency = "CRITICAL";
      severityScore = 92;
      reason = "Open manhole or heavy sewage backflow detected near high-density traffic/residential zone; severe biological hazard and drowning risk.";
    } else if (contentText.includes("smell") || contentText.includes("overflowing") || contentText.includes("monsoon")) {
      urgency = "HIGH";
      severityScore = 78;
      reason = "Active sewage overflow poses immediate health risk of water-borne diseases in the locality.";
    } else {
      urgency = "MEDIUM";
      severityScore = 60;
      reason = "Blocked drainage line causing inconvenience and localized water stagnation.";
    }
  }
  // 3. Water Supply (Drinking water / OCW)
  else if (
    contentText.includes("pipeline") ||
    contentText.includes("pipe") ||
    contentText.includes("drinking water") ||
    contentText.includes("water supply") ||
    contentText.includes("leakage") ||
    contentText.includes("contaminated water") ||
    contentText.includes("dirty water") ||
    contentText.includes("no water") ||
    contentText.includes("ocw") ||
    contentText.includes("tap")
  ) {
    category = "Water Supply";
    if (contentText.includes("burst") || contentText.includes("gushing") || contentText.includes("dirty water supply") || contentText.includes("contaminated")) {
      urgency = "HIGH";
      severityScore = 86;
      reason = "Major drinking water pipeline burst causing substantial potable water loss and pressure drop in distribution grid.";
    } else if (contentText.includes("no supply") || contentText.includes("3 days") || contentText.includes("low pressure")) {
      urgency = "HIGH";
      severityScore = 74;
      reason = "Severe disruption in municipal tap water distribution affecting household essential needs.";
    } else {
      urgency = "MEDIUM";
      severityScore = 54;
      reason = "Localized pipeline seepage requiring joint repair.";
    }
  }
  // 4. Road & Potholes (Specific road deterioration)
  else if (
    contentText.includes("pothole") ||
    contentText.includes("crater") ||
    contentText.includes("asphalt") ||
    contentText.includes("tar") ||
    contentText.includes("trench") ||
    contentText.includes("cave-in") ||
    contentText.includes("caved in") ||
    contentText.includes("speed breaker") ||
    contentText.includes("divider") ||
    contentText.includes("broken road") ||
    contentText.includes("damaged road") ||
    contentText.includes("road surface")
  ) {
    category = "Road & Potholes";
    if (
      contentText.includes("accident") ||
      contentText.includes("deep") ||
      contentText.includes("cave-in") ||
      contentText.includes("highway") ||
      contentText.includes("flyover") ||
      contentText.includes("two-wheeler fall") ||
      contentText.includes("skid")
    ) {
      urgency = "CRITICAL";
      severityScore = 88;
      reason = "Dangerous road cavity or crater posing immediate threat of vehicular accidents and severe injury for two-wheelers.";
    } else if (contentText.includes("main road") || contentText.includes("junction") || contentText.includes("traffic jam")) {
      urgency = "HIGH";
      severityScore = 75;
      reason = "Multiple potholes on a prominent arterial road impairing vehicle movement and traffic flow.";
    } else {
      urgency = "MEDIUM";
      severityScore = 58;
      reason = "Surface road deterioration requiring asphalt patching and leveling.";
    }
  }
  // 5. Garbage & Sanitation
  else if (
    contentText.includes("garbage") ||
    contentText.includes("trash") ||
    contentText.includes("dump") ||
    contentText.includes("waste") ||
    contentText.includes("kachra") ||
    contentText.includes("sanitation") ||
    contentText.includes("bin") ||
    contentText.includes("dead animal") ||
    contentText.includes("foul smell")
  ) {
    category = "Garbage & Sanitation";
    if (contentText.includes("dead animal") || contentText.includes("hospital") || contentText.includes("school") || contentText.includes("burning")) {
      urgency = "HIGH";
      severityScore = 84;
      reason = "Accumulated bio-waste or illegal trash burning near sensitive public establishment affecting air quality and hygiene.";
    } else if (contentText.includes("uncollected for days") || contentText.includes("huge heap") || contentText.includes("overflowing bin")) {
      urgency = "HIGH";
      severityScore = 70;
      reason = "Unattended municipal garbage dump obstructing footpath and breeding pests.";
    } else {
      urgency = "MEDIUM";
      severityScore = 50;
      reason = "Garbage accumulation requiring routine compactor truck pickup and disinfection.";
    }
  }
  // 6. Traffic & Public Safety
  else if (
    contentText.includes("traffic") ||
    contentText.includes("signal") ||
    contentText.includes("encroachment") ||
    contentText.includes("parking") ||
    contentText.includes("stray dog") ||
    contentText.includes("safety") ||
    contentText.includes("accident prone") ||
    contentText.includes("hawker") ||
    contentText.includes("gridlock") ||
    contentText.includes("jam")
  ) {
    category = "Traffic & Public Safety";
    if (contentText.includes("signal not working") || contentText.includes("collision") || contentText.includes("blind turn") || contentText.includes("dog bite")) {
      urgency = "HIGH";
      severityScore = 80;
      reason = "Defective traffic signaling at intersection creating vehicle gridlock and high risk of collisions.";
    } else {
      urgency = "MEDIUM";
      severityScore = 58;
      reason = "Traffic flow impediment or unregulated parking requiring traffic enforcement inspection.";
    }
  }
  // 7. Public Infrastructure
  else if (
    contentText.includes("park") ||
    contentText.includes("bench") ||
    contentText.includes("footpath") ||
    contentText.includes("bus stop") ||
    contentText.includes("building") ||
    contentText.includes("bridge") ||
    contentText.includes("metro") ||
    contentText.includes("garden") ||
    contentText.includes("railing")
  ) {
    category = "Public Infrastructure";
    if (contentText.includes("broken bridge") || contentText.includes("collapse") || contentText.includes("damaged railing over nullah")) {
      urgency = "HIGH";
      severityScore = 85;
      reason = "Structural damage to public safety barriers or pedestrian walkway causing physical hazard.";
    } else {
      urgency = "LOW";
      severityScore = 40;
      reason = "Damaged civic furniture or park equipment scheduled for routine maintenance.";
    }
  }

  // Factor in urgency modifiers from text keywords
  if (contextText.includes("danger") || contextText.includes("urgent") || contextText.includes("emergency") || contextText.includes("critical")) {
    if (urgency === "LOW") urgency = "MEDIUM";
    else if (urgency === "MEDIUM") urgency = "HIGH";
    severityScore = Math.min(100, severityScore + 10);
  }

  const department = DEPARTMENT_MAPPINGS[category];

  return {
    category,
    urgency,
    severityScore,
    department,
    reason,
    modelUsed: "smart-fallback-heuristic-v1",
    confidence: 0.94
  };
}

/**
 * Classifies a civic grievance using LM Studio OpenAI-compatible endpoint or smart heuristic fallback
 */
export async function classifyCivicComplaint(params: {
  title: string;
  description: string;
  area?: string;
  landmark?: string;
  hasImage?: boolean;
}): Promise<AIClassificationResult> {
  const lmStudioUrl = process.env.LM_STUDIO_URL || "http://127.0.0.1:1234/v1";
  const lmStudioModel = process.env.LM_STUDIO_MODEL || "qwen/qwen3-4b-2507";

  const systemPrompt = `You are "Nagpur Smart Civic-Pulse AI", the official municipal urban intelligence system for Nagpur Municipal Corporation (NMC) and Wanadongri.
Analyze the citizen grievance report and return a strictly valid JSON object.

Allowed Categories:
- "Road & Potholes"
- "Garbage & Sanitation"
- "Electricity & Streetlights"
- "Water Supply"
- "Drainage & Sewage"
- "Traffic & Public Safety"
- "Public Infrastructure"
- "Other"

Allowed Urgency Levels:
- "LOW"
- "MEDIUM"
- "HIGH"
- "CRITICAL"

Responsible Municipal Departments:
- "Road & Civil Infrastructure Maintenance"
- "Solid Waste & Sanitation Department"
- "Electrical & Streetlight Engineering"
- "Nagpur Water Supply & OCW Operations"
- "Sewage, Stormwater & Drainage Works"
- "Traffic Police & City Safety Authority"
- "Town Planning & Public Works Department"
- "General Municipal Grievance Cell"

Respond ONLY with this exact JSON structure (no surrounding markdown or preamble):
{
  "category": "Road & Potholes",
  "urgency": "HIGH",
  "severityScore": 85,
  "department": "Road & Civil Infrastructure Maintenance",
  "reason": "Large pothole creating severe road safety hazard on arterial corridor."
}`;

  const userPrompt = `Civic Grievance:
- Title: ${params.title}
- Description: ${params.description}
- Area / Zone: ${params.area || "Nagpur Urban Zone"}
- Landmark: ${params.landmark || "Not specified"}
- Photo Attached: ${params.hasImage ? "Yes" : "No"}

Classify this grievance and output valid JSON only.`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout for local LLM inference

    console.log(`[AI Service] Calling LM Studio at ${lmStudioUrl}/chat/completions with model ${lmStudioModel} ...`);

    const response = await fetch(`${lmStudioUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: lmStudioModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.1,
        max_tokens: 350,
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`[AI Service] LM Studio returned status ${response.status}. Using smart fallback.`);
      return classifyWithHeuristicRules(params.title, params.description, params.area, params.landmark);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      console.warn("[AI Service] Empty content from LM Studio. Using smart fallback.");
      return classifyWithHeuristicRules(params.title, params.description, params.area, params.landmark);
    }

    // Extract JSON from potential code fences or raw text
    let jsonStr = content.trim();
    if (jsonStr.includes("```json")) {
      jsonStr = jsonStr.split("```json")[1].split("```")[0].trim();
    } else if (jsonStr.includes("```")) {
      jsonStr = jsonStr.split("```")[1].split("```")[0].trim();
    } else {
      // Find the first { and last }
      const firstBrace = jsonStr.indexOf("{");
      const lastBrace = jsonStr.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
      }
    }

    const parsed = JSON.parse(jsonStr);

    // Validate category
    let validCategory: CivicCategory = "Other";
    if (parsed.category) {
      const match = (CIVIC_CATEGORIES as readonly string[]).find(
        (c) => c.toLowerCase() === parsed.category.toLowerCase()
      );
      if (match) {
        validCategory = match as CivicCategory;
      }
    }

    // Validate urgency
    let validUrgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "MEDIUM";
    if (parsed.urgency && ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(parsed.urgency.toUpperCase())) {
      validUrgency = parsed.urgency.toUpperCase() as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    }

    // Validate severityScore
    let severityScore = 65;
    if (typeof parsed.severityScore === "number") {
      severityScore = Math.max(0, Math.min(100, Math.round(parsed.severityScore)));
    } else if (typeof parsed.severity === "number") {
      severityScore = Math.max(0, Math.min(100, Math.round(parsed.severity)));
    }

    const department = parsed.department || DEPARTMENT_MAPPINGS[validCategory];
    const reason = parsed.reason || parsed.impact || `Classified as ${validCategory} with ${validUrgency} urgency by LM Studio.`;

    console.log(`[AI Service] Successfully classified via LM Studio (${lmStudioModel}): Category=${validCategory}, Urgency=${validUrgency}, Severity=${severityScore}`);

    return {
      category: validCategory,
      urgency: validUrgency,
      severityScore,
      department,
      reason,
      modelUsed: `lm-studio:${lmStudioModel}`,
      confidence: 0.98,
      rawResponse: jsonStr
    };
  } catch (error) {
    console.warn("[AI Service] LM Studio error or timeout. Engaging intelligent fallback:", (error as Error).message);
    return classifyWithHeuristicRules(params.title, params.description, params.area, params.landmark);
  }
}
