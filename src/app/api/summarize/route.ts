import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { notes } = await req.json();

        if (!notes || notes.trim().length === 0) {
            return NextResponse.json(
                { error: "No notes provided." },
                { status: 400 }
            );
        }

        const response = await openai.responses.create({
            model: "gpt-4.1-mini",
            input: `
You are an AI study assistant for students.

Turn these class notes into:
1. A short summary
2. Key concepts
3. 5 quiz questions

Keep it clear, helpful, and student-friendly.

Notes:
${notes}
      `,
        });

        return NextResponse.json({
            summary: response.output_text,
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "Failed to generate summary." },
            { status: 500 }
        );
    }
}