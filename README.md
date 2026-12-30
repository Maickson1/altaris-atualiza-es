# ALTARIS — atualizações

Site do programa: **https://maickson1.github.io/altaris-atualiza-es/**

Aqui ficam as versões do **programa ALTARIS para Windows** (mesa de transmissão ao vivo).

O programa instalado procura atualizações sozinho neste endereço:
`altaris-atualizacao.json` (na raiz deste repositório)

Arquivos:
- `versoes/ALTARIS-Instalador-X.Y.Z.exe`: o instalador de cada versão.
- `altaris-atualizacao.json`: `{"version","url","sha256","notes"}`. O programa compara a versão, baixa o instalador, confere o sha256 e instala em silêncio. Depois ele abre de novo sozinho.

Para instalar pela primeira vez, baixe o instalador mais novo da pasta **versoes**.

## Site

O site do programa fica na pasta `docs` (GitHub Pages). Ele lê `altaris-atualizacao.json` e `apps/versoes.json`, então mostra sozinho a versão mais nova.

A cada versão publicada:
- mantenha o `.exe` e o `.zip` da versão atual em `versoes/` (o site aponta para os dois);
- se os apps mudaram, troque `apps/Altaris.apk`, `apps/AltarisController.apk` e os números em `apps/versoes.json`.
