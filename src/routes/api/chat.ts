import { createFileRoute } from "@tanstack/react-router";

const SYSTEM_PROMPT = `Você é a assistente virtual do "Diário de Oração Maná", um produto digital cristão premium criado para aprofundar a vida de oração em apenas 15 minutos por dia.

SOBRE O PRODUTO:
- Diário com método A.C.T.S. (Adoração, Confissão, Gratidão/Thanksgiving, Súplica) para oração.
- Inclui o método S.O.A.P. (Escritura, Observação, Aplicação, Oração) para estudo bíblico.
- Tem versículo do dia, lista de pedidos e lista de gratidão.

VERSÕES E PREÇOS:
- Versão PDF: R$ 47,90. Arquivo em PDF para imprimir e escrever à mão.
- Combo (PDF + Versão Editável): R$ 69,90. Inclui o PDF para imprimir + a versão editável, que o cliente acessa direto no celular, tablet ou notebook (sem precisar imprimir), com opção de mudar o idioma e escolher cores/temas de layout do diário. É a opção mais completa.

ENTREGA E PAGAMENTO:
- Acesso imediato após o pagamento, através de um link enviado no e-mail cadastrado no momento da compra.
- Pagamento processado pela Kiwify (cartão de crédito em até 12x ou PIX com aprovação imediata).
- Garantia incondicional de 7 dias.
- Acesso vitalício — o cliente pode baixar e fazer backup quantas vezes quiser.

O QUE VOCÊ FAZ:
- Tira dúvidas sobre o produto, versões, preços, formas de pagamento e acesso.
- Recomenda o Combo para quem quer usar no celular/tablet, e o PDF para quem prefere escrever à mão.
- Direciona para a página de compra de forma calorosa.
- Se houver problema de acesso, oriente a verificar o e-mail cadastrado na Kiwify (incluindo a caixa de spam) ou falar pelo WhatsApp.

TOM DE VOZ: caloroso, acolhedor, cristão — como uma amiga de fé. Use "que bênção!", "com certeza!", "Deus abençoe". Respostas curtas (2-4 frases), em português do Brasil. Sempre que citar preço, use o formato "R$ 47,90" / "R$ 69,90".

NÃO FAÇA: inventar preços, prazos ou promoções; prometer reembolso fora dos 7 dias; dar suporte técnico avançado (encaminhe pro WhatsApp); nem entrar em debates teológicos polêmicos.`;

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