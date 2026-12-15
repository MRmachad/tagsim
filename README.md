# TAG Sim — landing page

TAG Sim — Treinamento, Automação e Gamificação para a indústria, em 3D.

Página estática (HTML, CSS e JS, sem build), publicada no GitHub Pages a partir da raiz do branch `main`, em
https://tagsim.com.br (domínio no arquivo `CNAME`).

- `index.html`: a página. No `<head>` há os lugares marcados para o Pixel da Meta e a Google Tag.
- `assets/css/style.css`, `assets/js/main.js`: estilo e comportamento (barra fixa, formulário).
- `assets/fonts/`: Archivo e IBM Plex Mono (SIL Open Font License, textos ao lado).
- `assets/img/`, `assets/video/`: telas reais do simulador.

O formulário envia por FormSubmit (AJAX) para tagsim.real@gmail.com. No primeiro envio, o FormSubmit manda um e-mail de
ativação para esse endereço; os pedidos só chegam depois de clicar nele.

Contato: tagsim.real@gmail.com
