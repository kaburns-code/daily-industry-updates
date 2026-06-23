const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const path = require("path");

async function main() {
  const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });
  const today = new Date().toISOString().split("T")[0];
  const nowIso = new Date().toISOString();

  console.log(`Generating report for ${today}...`);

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
          "source": "Source name"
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

Fill in all 5 categories with 3-5 specific, informative items each.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  let jsonText = message.content[0].text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim();
  }

  const report = JSON.parse(jsonText);
  report.generatedAt = new Date().toISOString();
  report.date = today;

  const outputPath = path.join(__dirname, "..", "public", "data", "report.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  console.log(`Report saved to ${outputPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
