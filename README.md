# Carlos TT Studio — Site do Estúdio

Site institucional de um estúdio de tatuagem em Farroupilha - RS.
Feito com **HTML, CSS e JavaScript puros**: só front-end, sem banco de dados, sem login e sem build.

🌐 **No ar:** https://juancarlos-qw.github.io/tattoo-studio/ (GitHub Pages, publicado a partir do branch `main`).

## Páginas

| Menu | Arquivo | Conteúdo |
|---|---|---|
| Início | `index.html` | Tela dividida (foto + "Oi, eu sou Carlos." + 6 botões de acesso rápido), destaques em mosaico e chamada para agendar |
| Sobre | `sobre.html` | Título e texto centralizados, imagem larga, estatísticas e segurança e higiene |
| Portfólio | `portfolio.html` | Grade de fotos colada com filtro por estilo, galeria ampliada e "Carregar mais" (15 por vez) |
| Agenda | `agendar.html` | Formulário que abre o WhatsApp com a mensagem pronta |
| Dúvidas | `duvidas.html` | Perguntas frequentes + botão para perguntar no WhatsApp |
| Contato | `contato.html` | Endereço, horários, contatos, botões e mapa |
| — | `privacidade.html` | Política de privacidade (LGPD) |
| — | `404.html` | Página de erro |

Todas as páginas compartilham o mesmo cabeçalho (nome + menu de texto), rodapé de uma linha, CSS e JS.
A organização das seções segue a referência danditattoo.com.br, mantendo a identidade escura e vermelha.

## Estrutura

```
├── *.html              # páginas (ver tabela acima)
├── manifest.json       # permite instalar o site como app no celular (nome, cores, ícone)
├── sw.js               # service worker: cache para abrir offline — precisa ficar na raiz
├── robots.txt          # avisa ao Google que pode indexar tudo e onde está o sitemap
├── sitemap.xml         # lista das páginas para o Google
├── .nojekyll           # faz o GitHub Pages publicar os arquivos como estão
└── assets/             # recursos usados pelas páginas
    ├── css/style.css   # estilos, organizados por seção (índice no topo do arquivo)
    ├── js/config.js    # ⚙️ nome do estúdio, WhatsApp e Instagram
    ├── js/main.js      # interações (menu, filtros, galeria, agendamento...)
    ├── img/            # fotos e ícone do site (icon.svg)
    └── video/hero.mp4  # vídeo de fundo da Início
```

> As páginas, o `manifest.json`, o `robots.txt`, o `sitemap.xml` e o `sw.js` ficam na raiz por exigência
> dos navegadores e do Google. Mover algo dentro de `assets/` exige atualizar os caminhos nas páginas.

## Como rodar

Abra o `index.html` no navegador. Para testar o PWA, sirva por HTTP local:

```bash
npx serve .
```

## Como personalizar

| O que | Onde |
|---|---|
| Nome do estúdio, WhatsApp, Instagram | [`assets/js/config.js`](assets/js/config.js) |
| Cores, fontes e medidas | variáveis no topo de [`assets/css/style.css`](assets/css/style.css) |
| Fotos do portfólio | copie um `<figure class="portfolio-card">` em `portfolio.html` e coloque a imagem em `assets/img/` |
| Fotos em destaque na home | bloco "Destaques" do `index.html` |
| Bio e segurança | `sobre.html` |
| Perguntas frequentes | `duvidas.html` (atualize também o bloco `FAQPage` no `<head>`) |
| Depoimentos | removidos da Início por enquanto (os estilos `.depoimento` continuam no CSS para reaproveitar) |
| Endereço e horários | `contato.html` e o bloco `application/ld+json` no `<head>` de `index.html` e `contato.html` |
| Domínio (SEO) | endereço em `robots.txt` e `sitemap.xml` (hoje: GitHub Pages) |

> **Menu e rodapé se repetem em todas as páginas.** Ao mudar um link, altere em todos os arquivos `.html`
> (no VS Code: `Ctrl+Shift+H` para buscar e substituir em todos).
>
> **`sw.js`:** só precisa ser atualizado ao **criar uma página** ou ao **renomear/apagar** um arquivo que está
> na lista `ASSETS` (se um arquivo da lista não existir, o modo offline para de funcionar). Depois, aumente a
> versão do `CACHE` (ex.: `carlostt-v7` → `carlostt-v8`). Fotos novas **não** exigem mexer nele.

## Como adicionar fotos ao portfólio

1. Coloque a foto em `assets/img/` com um nome simples, sem espaços nem acentos (ex.: `fineline-rosa.jpeg`).
2. Em `portfolio.html`, dentro de `<div class="portfolio-grid ...">`, copie um bloco e ajuste:

   ```html
   <figure class="portfolio-card" data-category="fineline">
       <img src="assets/img/fineline-rosa.jpeg" loading="lazy" tabindex="0" alt="Tatuagem fine line de rosa">
       <figcaption class="portfolio-legenda">Fine Line</figcaption>
   </figure>
   ```

   - `data-category`: `blackwork`, `fineline` ou `darktattoo` (é o que os filtros usam).
   - As fotos aparecem na ordem dos blocos; o botão "Carregar mais" surge sozinho acima de 15 fotos.

Dicas: prefira fotos **verticais** (os cartões são 3:4) com cerca de **1200 px de altura**. Fotos direto do
celular são pesadas; reduza em [squoosh.app](https://squoosh.app) ou [tinypng.com](https://tinypng.com).

## Antes de publicar

- [x] Endereço real em `robots.txt` e `sitemap.xml` (GitHub Pages). Se um dia usar domínio próprio, troque
      `https://juancarlos-qw.github.io/tattoo-studio/` nesses dois arquivos e os caminhos `/tattoo-studio/` do `404.html`.
- [ ] Conferir WhatsApp e Instagram em `assets/js/config.js`.
- [ ] Revisar o texto da `privacidade.html` (não substitui orientação jurídica).
- [ ] (Opcional) Trocar `assets/img/icon.svg` pelo logo oficial do estúdio.
- [ ] (Opcional) Cadastrar o site no [Google Search Console](https://search.google.com/search-console) e enviar o `sitemap.xml`.
