# ALTARIS — atualizações

Aqui ficam as versões do **programa ALTARIS para Windows** (mesa de transmissão ao vivo).

O programa instalado procura atualizações sozinho neste endereço:
`releases/latest/download/altaris-atualizacao.json`

Cada versão (Release) tem dois arquivos:
- `ALTARIS-Instalador-X.Y.Z.exe`: o instalador.
- `altaris-atualizacao.json`: `{"version","url","sha256","notes"}`. O programa compara a versão, baixa o instalador, confere o sha256 e instala em silêncio. Depois ele abre de novo sozinho.

Para instalar pela primeira vez, baixe o instalador da versão mais nova em **Releases**.
