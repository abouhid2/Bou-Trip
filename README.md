# 🧳 Bou Trip

Monte um roteiro de viagem respondendo perguntas e receba um **calendário visual em HTML**
(responsivo no celular, imprimível em PDF). Sem instalar nada — só Node.

Dois jeitos de usar: **no terminal** ou **conversando com o Claude**.

O HTML gerado tem até **7 abas** — 📅 Calendário · 🗒️ Roteiro · 🚆 Transportes · 📍 Lugares · 🛏️ Hospedagem · 🍽️ Restaurantes · 🗺️ Mapa — e uma **trilha da viagem** no topo, onde cada parada ocupa espaço proporcional às noites e **filtra todas as abas** (toque para ver só as cidades escolhidas; "Mostrar tudo" limpa). Cada lugar traz **descrição**, **endereço**, links de **info**, **🎟️ ingresso** e **📍 mapa**. Tem **tema claro/escuro** (segue o sistema, com toggle), **toggle de idioma** (inglês + o idioma da viagem), marca o **dia de hoje** se a viagem estiver rolando e, no Mapa, cada ponto abre no **app de mapa do celular / Google Maps / OSM**. O mapa distingue quatro tipos de ponto: **lugares** do roteiro, **🛏️ hospedagem**, **🍽️ restaurantes** e **🚉 estações/aeroportos**, e tem um **filtro por dia** (arraste ou use as setas) para ver só o que é de um dia — numa viagem longa, todos os pontos de uma vez viram sopa. As abas de texto funcionam offline; a aba **Mapa** (Leaflet + OpenStreetMap) e as fotos precisam de internet.

> A aba **Hospedagem** só existe se o `trip.json` tiver `stays` — é onde você despeja os dados da reserva (endereço, código, preço, telefone). Sem `stays`, o roteiro fica exatamente como era.
>
> A aba **Restaurantes** só existe se o `trip.json` tiver `dining` — três sugestões por cidade (alta gastronomia · meio-termo · local e barato), agrupadas por cidade e com ponto próprio no mapa. Sem `dining`, a aba não aparece.

![exemplo](examples/china-2026/preview.png)

---

## 🚀 Começar

```bash
# 1. clone (ou use "Use this template" aqui no GitHub)
git clone https://github.com/abouhid2/Bou-Trip.git
cd Bou-Trip
```

### Opção A — Terminal (assistente interativo)
```bash
node generate.mjs
```
Ele pergunta destino, datas, paradas (noites + destaques) e voos opcionais, e gera:
- **`my-trip.html`** — seu roteiro visual (abra no navegador)
- **`trip.json`** — seus dados (edite e regenere quando quiser)
- **`my-trip.kml`** — todos os pontos para ver num mapa e usar offline (se houver coordenadas)

> Precisa do [Node.js](https://nodejs.org) 18+. Confira com `node --version`.

### Opção B — Claude (conversando)
Abra a pasta no **Claude Code** (ou cole o conteúdo no **claude.ai**) e diga:

> *"Monta meu roteiro de viagem"*

O Claude faz as perguntas, escreve o `trip.json` e gera o HTML pra você.
As instruções que ele segue estão em [`CLAUDE.md`](CLAUDE.md).

---

## ✏️ Editar depois

Seu roteiro vive no `trip.json`. Mude o que quiser e regenere:
```bash
node lib/render.mjs trip.json my-trip.html
```

Para detalhar um dia específico de uma parada de várias noites, use o campo `days`
(veja o exemplo). `★` marca destaque, `→` marca deslocamento.

---

## 🔗 Links e 🗺️ mapas offline

Cada item pode virar **clicável**: `url` (página do lugar), `tickets` (🎟️ comprar ingresso)
e `coords` (📍 abre o mapa). O HTML é **self-contained e funciona offline** para leitura;
os links só precisam de internet quando você toca neles.

- **📍 dos lugares:** abrem no **Google Maps** por padrão. Em viagens à **China continental**,
  defina `"maps": "osm"` no `trip.json` — lá o Google é bloqueado e desloca as coordenadas.
- **Ver todos os pontos num mapa + offline:** o gerador cria um **`my-trip.kml`**. Importe no
  **Organic Maps** (grátis, offline, qualquer país) ou no **Google My Maps**. Passo a passo em
  **[`OFFLINE-MAPS.md`](OFFLINE-MAPS.md)**.

---

## 🧩 Formato (`trip.json`)

```jsonc
{
  "title": "Minha Viagem",
  "lang": "pt",                       // idioma principal; inglês é sempre a alternativa do toggle
  "startDate": "2026-10-10",          // 1º dia (AAAA-MM-DD) — as datas são calculadas daqui
  "maps": "google",                   // "google" (padrão) | "osm" (use na China continental)
  "stops": [
    {
      // qualquer texto pode ser bilíngue: { "en": "...", "pt": "..." }
      "city": { "pt": "Tóquio", "en": "Tokyo" }, "nights": 4,
      "days": [                        // um item por noite; objeto { note, items } dá visão geral do dia
        { "note": { "pt": "Chegada e Shibuya.", "en": "Arrival and Shibuya." }, "items": [
          { "type": "move", "text": { "pt": "Chegada Narita", "en": "Arrive Narita" } } ] },
        { "note": { "pt": "Templos.", "en": "Temples." }, "items": [
          { "type": "star", "text": "Senso-ji",
            "note": { "pt": "Templo budista mais antigo de Tóquio.", "en": "Tokyo's oldest Buddhist temple." },
            "address": "2-3-1 Asakusa, Taito City, Tokyo",
            "url": "https://...", "tickets": "https://...", "coords": [35.7148, 139.7967] } ] }
      ]
    },
    { "city": "Voo Tóquio→Kyoto", "nights": 1, "transit": true,
      "highlights": [{ "type": "move", "text": "Shinkansen 2h15" }] }
  ],
  "flights": [
    { "date": "2026-10-10", "flightNo": "JL8", "from": "GRU", "to": "NRT", "dep": "16:00", "arr": "22:00+1" }
  ]
}
```

Veja **[`trip.example.json`](trip.example.json)** para um exemplo completo (a viagem da China).

### 🀄 Estudar hanzi (opcional)

Com `"hanzi": true` o roteiro ganha a aba **Hanzi**, um app de estudo de caracteres chineses:

- **Combinar**: arraste peças até a bancada para montar a palavra (ou o caractere) de cada pista. Cada bandeja
  esconde também palavras bônus, tiradas de 65 mil combinações do CC-CEDICT.
- **Desenhar**: escreva o caractere de memória, traço a traço. Seus desenhos ficam guardados numa galeria.
- **Hoje**: nível, XP, dias seguidos, meta diária, revisão espaçada e conquistas.
- **Dicionário**: 9.574 caracteres com pinyin, som, decomposição e ordem dos traços.
- Um interruptor esconde o **pinyin** em todas as telas, para treinar sem a muleta.

Com `"focus": "study"` a página abre direto no Hanzi e as abas da viagem ficam recolhidas no botão
**Viagem**: bom para os meses em que não há viagem. Detalhes em [`CLAUDE.md`](CLAUDE.md).

---

## 📁 Estrutura

| Caminho | O que é |
|---------|---------|
| `generate.mjs` | Assistente de terminal (perguntas → `trip.json` + `my-trip.html` + `my-trip.kml`) |
| `lib/render.mjs` | Motor: transforma `trip.json` em HTML e KML (também roda via CLI) |
| `lib/hanzi*.mjs` | A aba Hanzi: núcleo, Hoje, Combinar, Desenhar, Dicionário, jogos, estilos e textos |
| `lib/hanzi-data.json`, `lib/hanzi-extra.json` | Dados da aba Hanzi (caracteres e palavras do HSK; palavras bônus do CC-CEDICT) |
| `trip.example.json` | Exemplo de entrada (viagem China 2026) |
| `CLAUDE.md` | Instruções para o modo Claude |
| `OFFLINE-MAPS.md` | Como ver os pontos num mapa e usar offline (Organic Maps / Google) |
| `examples/china-2026/` | Exemplo bem detalhado: logística, dia a dia, dicas, mapa KML, PDF |

---

Feito para a galera planejar a própria aventura. Boa viagem! ✈️
