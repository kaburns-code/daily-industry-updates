import Anthropic from "@anthropic-ai/sdk";

export interface ReportItem {
  headline: string;
  summary: string;
  source: string;
}

export interface ReportCategory {
  name: string;
  icon: string;
  items: ReportItem[];
}

export interface Report {
  date: string;
  generatedAt: string;
  categories: ReportCategory[];
}

export async function generateReport(): Promise<Report> {
  const client = new Anthropic();
  const today = new Date().toISOString().split("T")[0];
  const nowIso = new Date().toISOString();

  const prompt = `Today's date is ${today}. You are a senior industry analyst. Generate a comprehensive daily briefing covering the most important recent developments in the following categories. For each category, provide 3-5 items.

Categories to cover:
1. Digital Health - healthcare technology, digital therapeutics, health AI, telehealth, FDA digital health approvals
2. Digital Media - streaming, social media, publishing, advertising tech, content platforms
3. AI Developments - LLM releases, AI tools, research breakthroughs, AI companies, funding
4. Regulatory Changes - tech regulation, healthcare policy, data privacy, antitrust, international regulations
5. Market Trends - tech sector financials, startup funding, M&A activity, IPOs, macro trends affecting tech

Return ONLY a valid JSON object with this exact structure (no markdown code fences, no explanation, just raw JSON):
{
  "date": "${today}",
  "generatedAt": "${nowIso}",
  "categories": [
    {
      "name": "Digital Health",
      "icon": "🏥",
      "items": [
        {
          "headline": "Short headline (max 10 words)",
          "summary": "2-3 sentence summary of the development and its significance.",
          "source": "Source name (e.g., STAT News, Fierce Healthcare, Reuters)"
        }
      ]
    },
    {
      "name": "Digital Media",
      "icon": "📺",
      "items": []
    },
    {
      "name": "AI Developments",
      "icon": "🤖",
      "items": []
    },
    {
      "name": "Regulatory Changes",
      "icon": "⚖️",
      "items": []
    },
    {
      "name": "Market Trends",
      "icon": "📈",
      "items": []
    }
  ]
}

Base the content on the most recent and significant developments you know about up to your knowledge cutoff. Ensure headlines are specific and informative, not generic. Fill in all 5 categories with 3-5 items each.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  // Extract JSON from the response (handle potential markdown wrapping)
  let jsonText = content.text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim();
  }

  const report: Report = JSON.parse(jsonText);
  // Ensure timestamps are current
  report.generatedAt = new Date().toISOString();
  report.date = today;

  return report;
}
