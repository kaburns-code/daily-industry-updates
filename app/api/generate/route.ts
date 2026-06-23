import { NextResponse } from "next/server";
import { generateReport } from "@/lib/generateReport";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST() {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY environment variable is not set" },
        { status: 500 }
      );
    }

    const report = await generateReport();

    // Persist to public/data/report.json
    const dataDir = path.join(process.cwd(), "public", "data");
    await mkdir(dataDir, { recursive: true });
    const filePath = path.join(dataDir, "report.json");

    await writeFile(filePath, JSON.stringify(report, null, 2), "utf-8");

    return NextResponse.json(report);
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate report" },
      { status: 500 }
    );
  }
}
