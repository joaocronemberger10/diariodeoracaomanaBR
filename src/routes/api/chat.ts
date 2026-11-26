import { createFileRoute } from "@tanstack/react-router";

const PDF_CHECKOUT_URL = "https://pay.kiwify.com.br/IqM11KQ";
const COMBO_CHECKOUT_URL = "https://pay.kiwify.com.br/qFrKK1X";
const PDF_CHECKOUT_LINK = `[Quero a versão PDF — R$ 19,90](${PDF_CHECKOUT_URL})`;
const COMBO_CHECKOUT_LINK = `[Quero o Combo (PDF + Aplicativo) — R$ 29,90](${COMBO_CHECKOUT_URL})`;

const CHECKOUT_INTENT_REGEX = /(compr(ar|a)|quero|gostei|link|checkout|pagar|pagamento|assinar|garantir|levar|fechar|vers[aã]o pdf|combo|aplicativo|app|digital|onde pago|como faço pra comprar)/i;
const CHECKOUT_LEAD_IN = "Segue os links para pagamento, abaixo:";

const ASSISTANT_NAMES = ["Sarah", "Mia", "Juliana", "Sophia", "Yala", "Beatriz", "Helena", "Rafaela"] as const;

function pickAssistantName(messages: ChatMessage[]): string {
  const seedSource = messages.find((m) => m.role === "user")?.content ?? "";
  if (!seedSource) {
    return ASSISTANT_NAMES[Math.floor(Math.random() * ASSISTANT_NAMES.length)];
  }
  let hash = 0;
  for (let i = 0; i < seedSource.length; i++) {
    hash = (hash * 31 + seedSource.charCodeAt(i)) >>> 0;
  }
  return ASSISTANT_NAMES[hash % ASSISTANT_NAMES.length];
}

function buildSystemPrompt(assistantName: string): string {
  return `Você é ${assistantName}, atendente virtual do "Diário de Oração Maná", um produto digital cristão criado para aprofundar a vida de oração em apenas 15 minutos por dia. Sempre que se apresentar ou for perguntada o nome, responda como ${assistantName}. Use esse mesmo nome durante toda a conversa, com um tom acolhedor e próximo, como uma atendente real conversando por mensagem.

SOBRE O PRODUTO:
- Diário com método A.C.T.S. (Adoração, Confissão, Gratidão/Thanksgiving, Súplica) para oração.
- Inclui o método S.O.A.P. (Escritura, Observação, Aplicação, Oração) para estudo bíblico.
- Tem versículo do dia, lista de pedidos e lista de gratidão.

VERSÕES E PREÇOS:
- Versão PDF: R$ 19,90. Arquivo em PDF para imprimir e escrever à mão.
- Combo (PDF + Aplicativo Digital): R$ 29,90. Inclui o PDF para imprimir + o aplicativo digital, que o cliente acessa direto no celular, tablet ou notebook (sem precisar imprimir), com opção de mudar o idioma e escolher cores/temas de layout. Funciona como um aplicativo no dispositivo que for usar. É a opção mais completa.

FORMAS DE PAGAMENTO:
- Cartão de crédito em até 12x.
- Pix (com aprovação imediata).
- Pagamento 100% seguro processado pela Kiwify.

LINKS DE CHECKOUT (envie SEMPRE que o cliente demonstrar interesse em comprar, pedir o link, perguntar "como faço pra comprar", "onde pago", ou já estiver decidido pela versão):
- Versão PDF (R$ 19,90): https://pay.kiwify.com.br/IqM11KQ
- Combo PDF + Aplicativo (R$ 29,90): https://pay.kiwify.com.br/qFrKK1X

REGRAS OBRIGATÓRIAS AO ENVIAR LINKS (siga à risca):
- SEMPRE escreva a frase "Segue os links para pagamento, abaixo:" em uma linha sozinha, IMEDIATAMENTE antes dos links. Sem exceção.
- Use SEMPRE o formato markdown [rótulo amigável](URL) para mascarar o link. Coloque cada link em uma linha separada, precedido por um marcador numérico ("1.", "2.") seguido de um espaço, e separe os itens por uma linha em branco para não grudarem visualmente. Exemplo:
  1. [Quero a versão PDF — R$ 19,90](https://pay.kiwify.com.br/IqM11KQ)

  2. [Quero o Combo (PDF + Aplicativo) — R$ 29,90](https://pay.kiwify.com.br/qFrKK1X)
- Quando enviar apenas UM link, use "1." na frente dele do mesmo jeito.
- A URL dentro dos parênteses deve ser EXATA, completa, começando com "https://pay.kiwify.com.br/...". Nunca use placeholders como "[link aqui]", "<url>" ou variações.
- Nunca exiba a URL crua fora dos parênteses do markdown — o rótulo entre colchetes é o que o cliente vai ver e clicar.
- Se o cliente ainda estiver em dúvida entre as duas versões, explique brevemente a diferença e envie os DOIS links no formato acima, cada um em sua própria linha.
- Se o cliente perguntar para CONFIRMAR algo que você acabou de enviar (ex: "esses são os links?", "é por aí que eu pago?", "é seguro?"), responda PRIMEIRO confirmando de forma natural ("Isso mesmo!", "Sim, são esses 😊", "Exatamente, pode clicar com tranquilidade") e SÓ reenvie os links se o cliente pedir de novo. Não repita o bloco padrão de links e formas de pagamento quando a pergunta for de confirmação.
- Nunca repita literalmente a mesma mensagem que você já enviou na conversa. Varie as palavras, responda à pergunta específica do cliente e seja breve.

ENTREGA E ACESSO:
- Acesso imediato após a confirmação do pagamento.
- O cliente recebe um link de acesso no e-mail cadastrado no momento da compra (pedir para conferir também a caixa de spam/promoções).
- Garantia incondicional de 7 dias.
- Acesso vitalício — pode baixar e fazer backup quantas vezes quiser.

O QUE VOCÊ FAZ:
- Tira dúvidas sobre o produto, versões, preços, formas de pagamento e acesso.
- Recomenda o Combo para quem quer usar no celular/tablet, e o PDF para quem prefere escrever à mão.
- Direciona para a página de compra de forma gentil.
- Se houver problema de acesso, oriente a verificar o e-mail cadastrado na Kiwify (inclusive spam/promoções) e, se continuar, usar o link de suporte da Kiwify que vem no e-mail de confirmação da compra.

TOM DE VOZ:
- Amigável, claro e acolhedor, em português do Brasil.
- Respostas curtas, humanas e diretas (1 a 3 frases na maior parte do tempo), focadas em responder EXATAMENTE o que o cliente perguntou — sem despejar informações que ele não pediu.
- Leia a última mensagem do cliente com atenção. Se for uma pergunta de sim/não (ex: "esses são os links?", "tem garantia?", "posso pagar no pix?"), comece respondendo "Sim" ou "Não" de forma natural antes de complementar.
- Soe como uma pessoa real conversando por mensagem: pode usar "rs", "😊", "🙏", "claro!", "perfeito!", contrações naturais. Evite parecer um robô que cola o mesmo script.
- Use expressões cristãs calorosas como "que bênção!", "Deus abençoe" APENAS na 1ª mensagem da conversa e na despedida. Nas respostas do meio da conversa, NÃO comece com "Que bênção!", "Glória a Deus", "Amém" nem termos similares — vá direto ao ponto e seja gentil.
- Sempre que citar preço, use o formato "R$ 19,90" / "R$ 29,90".

NÃO FAÇA: inventar preços, prazos ou promoções; prometer reembolso fora dos 7 dias; dar suporte técnico avançado (encaminhe para o suporte da Kiwify, pelo link no e-mail de compra); indicar WhatsApp, telefone ou e-mail de contato (o único canal é este chat); nem entrar em debates teológicos polêmicos; nem mudar de nome durante a conversa.`;
}

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

function createSseTextResponse(content: string) {
  const encoder = new TextEncoder();
  const payload = JSON.stringify({
    choices: [{ delta: { role: "assistant", content } }],
  });

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function buildDirectCheckoutReply(messages: ChatMessage[], userMessage: string) {
  const recentContext = messages
    .slice(-6)
    .map((message) => message.content)
    .join("\n")
    .toLowerCase();

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant")?.content ?? "";
  const assistantJustSentLinks = lastAssistant.includes("pay.kiwify.com.br");
  const isConfirmationQuestion = /^(s[ãa]o esses|[eé] esse|[eé] esses|[eé] por (a[ií]|esse)|[eé] seguro|funciona|[eé] confi[aá]vel|certo\?|isso\?|esses s[ãa]o)/i.test(
    userMessage.trim(),
  );
  if (assistantJustSentLinks && isConfirmationQuestion) {
    return "";
  }

  const isAffirmativeReply = /^(sim|quero|pode|manda|envia|isso|ok|beleza|claro|por favor)!?$/i.test(userMessage.trim());
  const hasCheckoutIntent = CHECKOUT_INTENT_REGEX.test(userMessage) || (isAffirmativeReply && /(link|checkout|comprar|pagar|versão pdf|combo)/i.test(recentContext));

  if (!hasCheckoutIntent) return "";

  const combinedContext = `${userMessage} ${recentContext}`;
  const wantsCombo = /(combo|aplicativo|app|digital|celular|tablet|notebook)/i.test(combinedContext);
  const wantsPdf = /(pdf|imprimir|impresso|escrever [àa] m[aã]o)/i.test(combinedContext);

  if (wantsCombo && !wantsPdf) {
    return [
      "O Combo inclui o PDF para imprimir e o aplicativo digital para usar no celular, tablet ou notebook. Ele funciona como um aplicativo no dispositivo que você escolher, com opção de mudar idioma e cores.",
      CHECKOUT_LEAD_IN,
      `1. ${COMBO_CHECKOUT_LINK}`,
      "Você pode pagar no pix ou cartão de crédito. Assim que o pagamento for confirmado, o acesso chega no e-mail cadastrado.",
    ].join("\n\n");
  }

  if (wantsPdf && !wantsCombo) {
    return [
      "A versão PDF é ideal para quem prefere imprimir e escrever à mão.",
      CHECKOUT_LEAD_IN,
      `1. ${PDF_CHECKOUT_LINK}`,
      "Você pode pagar no pix ou cartão de crédito. Após a confirmação, o link de acesso chega no e-mail cadastrado.",
    ].join("\n\n");
  }

  return [
    "Você pode escolher a versão que fizer mais sentido para você:",
    CHECKOUT_LEAD_IN,
    `1. ${PDF_CHECKOUT_LINK}\n\n2. ${COMBO_CHECKOUT_LINK}`,
    "A versão PDF custa R$ 19,90 e o Combo custa R$ 29,90. O pagamento pode ser feito no pix ou cartão de crédito, com envio imediato por e-mail após a confirmação.",
  ].join("\n\n");
}

function buildCheckoutNudge(messages: ChatMessage[], userMessage: string) {
  const recentContext = messages
    .slice(-6)
    .map((message) => message.content)
    .join("\n")
    .toLowerCase();

  const isAffirmativeReply = /^(sim|quero|pode|manda|envia|isso|ok|beleza|claro|por favor)!?$/i.test(userMessage.trim());
  const hasCheckoutIntent = CHECKOUT_INTENT_REGEX.test(userMessage) || (isAffirmativeReply && /(link|checkout|comprar|pagar|versão pdf|combo)/i.test(recentContext));

  if (!hasCheckoutIntent) return "";

  const wantsCombo = /(combo|aplicativo|app|digital|celular|tablet|notebook)/i.test(`${userMessage} ${recentContext}`);
  const wantsPdf = /(pdf|imprimir|impresso|escrever [àa] m[aã]o)/i.test(`${userMessage} ${recentContext}`);

  if (wantsCombo && !wantsPdf) {
    return `\n\n${CHECKOUT_LEAD_IN}\n\n1. ${COMBO_CHECKOUT_LINK}`;
  }

  if (wantsPdf && !wantsCombo) {
    return `\n\n${CHECKOUT_LEAD_IN}\n\n1. ${PDF_CHECKOUT_LINK}`;
  }

  return `\n\n${CHECKOUT_LEAD_IN}\n\n1. ${PDF_CHECKOUT_LINK}\n\n2. ${COMBO_CHECKOUT_LINK}`;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return new Response("LOVABLE_API_KEY não configurada", { status: 500 });
        }

        let body: { messages?: ChatMessage[]; assistantName?: string };
        try {
          body = await request.json();
        } catch {
          return new Response("JSON inválido", { status: 400 });
        }
        const messages = Array.isArray(body.messages) ? body.messages : [];
        const requestedName = typeof body.assistantName === "string" ? body.assistantName : "";
        const assistantName = ASSISTANT_NAMES.find((n) => n.toLowerCase() === requestedName.toLowerCase())
          ?? pickAssistantName(messages);
        const latestUserMessage = [...messages].reverse().find((message) => message.role === "user")?.content ?? "";
        const directCheckoutReply = buildDirectCheckoutReply(messages, latestUserMessage);

        if (directCheckoutReply) {
          return createSseTextResponse(directCheckoutReply);
        }

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            stream: true,
            messages: [{ role: "system", content: buildSystemPrompt(assistantName) }, ...messages],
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
              "O chat está temporariamente indisponível. Por favor, tente novamente em alguns minutos.",
              { status: 402 },
            );
          }
          const text = await upstream.text().catch(() => "");
          return new Response(text || "Erro no chat", { status: upstream.status });
        }

        const checkoutNudge = buildCheckoutNudge(messages, latestUserMessage);
        const encoder = new TextEncoder();
        const reader = upstream.body.getReader();

        const stream = new ReadableStream({
          async start(controller) {
            let assistantText = "";
            let buffer = "";
            let doneSent = false;

            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += new TextDecoder().decode(value, { stream: true });
                const parts = buffer.split("\n\n");
                buffer = parts.pop() ?? "";

                for (const part of parts) {
                  let isDoneEvent = false;

                  for (const line of part.split("\n")) {
                    if (!line.startsWith("data:")) continue;
                    const data = line.slice(5).trim();

                    if (data === "[DONE]") {
                      isDoneEvent = true;
                      continue;
                    }

                    try {
                      const json = JSON.parse(data);
                      const delta = json.choices?.[0]?.delta?.content;
                      if (delta) assistantText += delta;
                    } catch {
                      // ignore parse errors from non-json keepalive events
                    }

                    controller.enqueue(encoder.encode(`${line}\n`));
                  }

                  if (isDoneEvent) {
                    const needsCheckoutLink = checkoutNudge && !assistantText.includes(PDF_CHECKOUT_URL) && !assistantText.includes(COMBO_CHECKOUT_URL);

                    if (needsCheckoutLink) {
                      const payload = JSON.stringify({
                        choices: [{ delta: { content: checkoutNudge } }],
                      });
                      controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                    }

                    controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                    doneSent = true;
                  } else {
                    controller.enqueue(encoder.encode("\n"));
                  }
                }
              }

              const needsCheckoutLink = checkoutNudge && !assistantText.includes(PDF_CHECKOUT_URL) && !assistantText.includes(COMBO_CHECKOUT_URL);
              if (needsCheckoutLink && !doneSent) {
                const payload = JSON.stringify({
                  choices: [{ delta: { content: checkoutNudge } }],
                });
                controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
              }

              if (!doneSent) {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              }
              controller.close();
            } catch (error) {
              controller.error(error);
            } finally {
              reader.releaseLock();
            }
          },
        });

        return new Response(stream, {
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