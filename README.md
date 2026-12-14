# ALTARIS — atualizações

Aqui ficam as versões do **programa ALTARIS para Windows** (mesa de transmissão ao vivo).

O programa instalado procura atualizações sozinho neste endereço:
`altaris-atualizacao.json` (na raiz deste repositório)

Arquivos:
- `versoes/ALTARIS-Instalador-X.Y.Z.exe`: o instalador de cada versão.
- `altaris-atualizacao.json`: `{"version","url","sha256","notes"}`. O programa compara a versão, baixa o instalador, confere o sha256 e instala em silêncio. Depois ele abre de novo sozinho.

Para instalar pela primeira vez, baixe o instalador mais novo da pasta **versoes**.
