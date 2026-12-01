# Retrospectiva 2026 — King Marketing

Site de retrospectiva anual por cliente, estilo Spotify Wrapped. Um template alimentado por planilhas (CSV); o build gera uma página estática por cliente.

**Repositório público, só com dados fictícios.** Nunca commitar dados, logos ou prints de clientes reais aqui.

Prévia para aprovação: https://felipekaranb-hub.github.io/retrospectivaking/

## Pastas

- `BRIEFING.md`: escopo completo, roteiro de textos e especificação técnica (fonte de verdade)
- `dados/`: `clientes.csv`, `atendimentos.csv` e `slugs.json` (links fixos de cada cliente — **sempre commitar**)
- `imagens/`: `elementos/` (objetos 3D prontos), `atendimentos/` (selfies/avatares), `clientes/` (logos), `posts/` (prints)
- `marca/`: logo e fontes da King (vazio por enquanto → usa logo em texto)
- `src/`: site em Astro (`src/lib/dados.mjs` tem todas as regras de exibição)
- `scripts/`: validação, geração de `links.csv` e das imagens fictícias

## Comandos

```bash
npm install
npm run validar   # confere planilhas e imagens e lista o que aparece em cada cliente
npm run dev       # site local
npm run build     # valida + gera dist/ + saida/links.csv
```

## Variáveis de ambiente

| Variável | Aprovação (Pages) | Produção (King) |
|---|---|---|
| `BASE_PATH` | `/retrospectivaking/` | `/retro/` (padrão) |
| `SITE_URL` | `https://felipekaranb-hub.github.io` | `https://kingmarketing.com.br` (padrão) |
| `MODO` | `aprovacao` (liga a lista de clientes na página inicial) | vazio (página inicial genérica) |

Podem vir de um arquivo `.env` (ver `.env.example`).

`saida/links.csv` (nome, atendimento, link) fica fora de `dist/` de propósito, para a lista de links nunca ser publicada.
