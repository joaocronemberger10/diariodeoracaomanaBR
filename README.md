<div align="center">

# Diário de Oração Maná

**Página de vendas de um produto digital cristão.**

Landing page rápida e focada em celular, com atendente virtual por IA e checkout na Kiwify.

![HTML](https://img.shields.io/badge/HTML-CSS%20%2B%20JS-E34F26?logo=html5&logoColor=white) ![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![TanStack](https://img.shields.io/badge/TanStack-Start-FF4154)

[**Ver a página**](https://diariodeoracaomana.lovable.app) · [Recursos](#recursos) · [Estrutura](#estrutura) · [Rodar localmente](#rodar-localmente)

</div>

---

<table>
  <tr>
    <td width="76%"><img src="docs/screenshots/desktop.jpg" alt="Página do Diário Maná no computador" /></td>
    <td width="24%"><img src="docs/screenshots/mobile.jpg" alt="Página do Diário Maná no celular" /></td>
  </tr>
</table>

## Em movimento

<p align="center"><img src="docs/screenshots/demo.gif" alt="Rolagem da página de vendas do Diário Maná" width="100%" /></p>

## Sobre

O Diário Maná organiza a oração e o estudo bíblico em cerca de 15 minutos por dia, em PDF ou aplicativo. Este repositório contém a página de vendas e o atendimento por chat.

> **In English:** sales page for a Christian prayer journal sold in Brazil. Mobile-first, with a streaming AI assistant and Kiwify checkout.

## Recursos

- **Página estática e leve:** imagens em AVIF e WebP, em tamanhos diferentes para celular e computador.
- **Atendente virtual com IA:** respostas em tempo real (streaming) sobre o produto, com link de compra quando há interesse.
- **Chave protegida:** o modelo é chamado pelo servidor, então a chave de IA não chega ao navegador.
- **Privacidade:** aviso de cookies com configuração e páginas de termos, privacidade e reembolso.
- **Medição:** Google Ads e Meta Pixel.

## Estrutura

| Caminho | Função |
| --- | --- |
| `public/mana.html` | Página de vendas |
| `public/img/` | Imagens otimizadas |
| `src/routes/api/chat.ts` | Atendente virtual |
| `src/routes/index.tsx` | Entrada, que leva à página de vendas |

## Rodar localmente

```bash
git clone https://github.com/joaocronemberger10/diariodeoracaomanaBR.git
cd diariodeoracaomanaBR
bun install
bun run dev
```

O chat precisa da variável `LOVABLE_API_KEY` no servidor. O restante da página funciona sem ela.

## Autor

**João Cronemberger**, engenheiro civil, pós-graduado em IA e Machine Learning e fundador da [StudioUIX](https://studiouix.com).

[Site](https://joaocronemberger.app) · [GitHub](https://github.com/joaocronemberger10) · [Instagram @joao_cronemberger](https://instagram.com/joao_cronemberger) · [Instagram @studiouix_](https://instagram.com/studiouix_) · [contato@studiouix.com](mailto:contato@studiouix.com)

## Licença

© 2026 João Cronemberger. Todos os direitos reservados. O código está público para fins de portfólio; uso, cópia ou redistribuição dependem de autorização.
