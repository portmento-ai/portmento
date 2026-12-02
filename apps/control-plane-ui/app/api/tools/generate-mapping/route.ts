import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { upstreamSchema, outputSchema } = await req.json();

    if (!upstreamSchema || !outputSchema) {
      return NextResponse.json(
        { error: "upstreamSchema and outputSchema are required" },
        { status: 400 }
      );
    }

    const prompt = `Given a tool's upstream API response schema and a desired output schema, generate a JSON field mapping object where keys are output field names and values are dot-path expressions into the upstream response.
e.g. { "userId": "data.user.id", "email": "data.user.email" }

Upstream schema:
${JSON.stringify(upstreamSchema, null, 2)}

Desired output schema:
${JSON.stringify(outputSchema, null, 2)}

Return ONLY valid JSON, no markdown, no explanation.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 500 });
    }

    const mapping = JSON.parse(content);
    return NextResponse.json({ mapping });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "AI returned invalid JSON" }, { status: 500 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to generate mapping" }, { status: 500 });
  }
}
