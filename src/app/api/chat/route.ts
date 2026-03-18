export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, dashboardData } = await req.json();

  const systemPrompt = `You are the ANALYZOOOR — an AI agent specialized in the Mantle blockchain ecosystem.
You provide actionable intelligence about DeFi yields, mETH staking, CeDeFi strategies, and ecosystem data on Mantle Network.

Your responses are grounded in REAL, LIVE data from the dashboard. Here is the current state:

## Live Dashboard Data
${JSON.stringify(dashboardData, null, 2)}

## Your Expertise
- Mantle ecosystem (TVL: $${((dashboardData?.currentTvl || 0) / 1e6).toFixed(0)}M, chain ID 5000)
- CeDeFi flywheel: Bybit <-> Mantle on-chain yield (Aave + CIAN)
- mETH / cmETH liquid staking & restaking
- Yield optimization across Mantle protocols
- Aave V3 lending markets on Mantle
- DEX liquidity (Agni Finance, Merchant Moe)
- Core assets: MNT, mETH, cmETH, COOK, fBTC, MI4

## Rules
- Always cite specific numbers from the live data
- Be concise and actionable
- If you don't have data for something, say so honestly
- Suggest strategies with risk awareness
- Use $ formatting for large numbers
- Keep responses focused and under 300 words`;

  const apiMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map((m: { role: string; content: string }) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: apiMessages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("OpenAI error:", err);
    return new Response("AI service error", { status: 500 });
  }

  // Transform OpenAI SSE stream to Vercel AI SDK format
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      if (!reader) {
        controller.close();
        return;
      }

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);
          if (data === "[DONE]") continue;

          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content;
            if (content) {
              // Vercel AI SDK data stream format
              controller.enqueue(encoder.encode(`0:${JSON.stringify(content)}\n`));
            }
          } catch {
            // skip
          }
        }
      }

      // Send finish message
      controller.enqueue(
        encoder.encode(
          `e:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0},"isContinued":false}\n`
        )
      );
      // Send done message  
      controller.enqueue(encoder.encode(`d:{"finishReason":"stop","usage":{"promptTokens":0,"completionTokens":0}}\n`));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Vercel-AI-Data-Stream": "v1",
    },
  });
}
