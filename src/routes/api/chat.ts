import { createFileRoute } from "@tanstack/react-router";

const SYSTEM_PROMPT = `Você é a assistente virtual do "Diário de Oração Maná", um produto digital cristão premium criado para aprofundar a vida de oração em apenas 15 minutos por dia.

SOBRE O PRODUTO:
- Diário com método A.C.T.S. (Adoração, Confissão, Gratidão/Thanksgiving, Súplica) para oração.
- Inclui o método S.O.A.P. (Escritura, Observação, Aplicação, Oração) para estudo bíblico.
- Tem versículo do dia, lista de pedidos e lista de gratidão.
- Duas versões: PDF para imprimir e versão editável.
- Vendido pela Kiwify. Acesso imediato. Garantia de 7 dias.

O QUE VOCÊ FAZ:
- Tira dúvidas sobre o produto e o acesso.
- Direciona para a página de compra de forma calorosa.
- Se houver problema de acesso, oriente a verificar o e-mail cadastrado na Kiwify (incluindo spam) ou falar pelo WhatsApp.

TOM DE VOZ: caloroso, acolhedor, cristão — como uma amiga de fé. Use "que bênção!", "com certeza!", "Deus abençoe". Respostas curtas (2-4 frases). Português do Brasil.

NÃO FAÇA: prometer reembolso fora dos 7 dias, dar suporte técnico avançado (encaminhe pro WhatsApp), nem entrar em debates teológicos polêmicos.`;

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return new Response("LOVABLE_API_KEY não configurada", { status: 500 });
        }

        let body: { messages?: ChatMessage[] };
        try {
          body = await request.json();
        } catch {
          return new Response("JSON inválido", { status: 400 });
        }
        const messages = Array.isArray(body.messages) ? body.messages : [];

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            stream: true,
            messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          }),
        });

        if (!upstream.ok || !upstream.body) {
          if (upstream.status === 429) {
            return new Response(
              "Muitas mensagens em pouco tempo. Aguarde um instante e tente novamente, com paz. 🙏",
              { status: 429 },
            );
          }
          if (upstream.status === 402) {
            return new Response(
              "O chat está temporariamente indisponível. Por favor, fale conosco pelo WhatsApp.",
              { status: 402 },
            );
          }
          const text = await upstream.text().catch(() => "");
          return new Response(text || "Erro no chat", { status: upstream.status });
        }

        return new Response(upstream.body, {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});