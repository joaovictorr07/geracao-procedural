# Procedural Art Studio

Estúdio local para duas frentes independentes. Esta entrega implementa a fundação e duas provas geométricas neutras. A CLI não produz cenas autorais ou episódios de publicação nesta onda.

## Preparar no Windows x64

Usar PowerShell na raiz, Node 22.22.3, npm 10.9.8 e Chrome com WebGL 2. Conferir [dependências e aprovações](docs/dependencias.md) antes de instalar. O script confere os ZIPs e extrai somente para destinos inexistentes. Não altera PATH.

```powershell
./scripts/setup-tools.ps1
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run check
npm.cmd test
npm.cmd run studio -- doctor
npm.cmd run studio -- validate --scene tests/neutral.json
npm.cmd run studio -- smoke --renderer three
npm.cmd run studio -- smoke --renderer blender
npm.cmd run studio -- verify --job <UUID>
```

Substituir <UUID> pelo identificador emitido pelo smoke. Saída 0 indica sucesso técnico, 1 indica erro e 2 identifica dependências ausentes no doctor. Diagnóstico não substitui as provas. Para executáveis previamente aprovados em outros locais, definir no processo STUDIO_CHROME, STUDIO_BLENDER, STUDIO_FFMPEG e STUDIO_FFPROBE com caminhos absolutos confiáveis.

O manifesto de exemplo é o contrato da cena neutra. O comando validate lê JSON da área de trabalho e rejeita campos extras, referências de assets, caminhos externos e eventos fora do intervalo. Smoke usa uma especificação fixa interna. O código TypeScript roda com remoção nativa de tipos, a checagem estática é separada.

## Repetir e investigar

```powershell
node scripts/benchmark.ts three
node scripts/benchmark.ts blender
```

Cada benchmark executa duas vezes e compara estados e pixels decodificados. O tempo por quadro inclui captura PNG, sem a composição. O tempo total inclui diagnóstico. A memória amostrada inclui outros processos. Consultar renders/<UUID>/job.json, probe.json, preview.mp4 e, no benchmark, host.json e decoded.json. O perfil temporário isolado do Chrome permanece no job. Reservar espaço também para esses arquivos.

Se uma prova falhar, preservar o job e rodar doctor. Resolver a causa e executar novamente em novo UUID. Não utilizar um artefato de job reprovado como entrega. A verificação automática não concede aprovação artística.

## Acervo

Com a raiz externa autorizada disponível, executar `npm.cmd run inventory -- "<raiz externa>"`. O inventário calcula SHA-256 por arquivo e grava uma nova fotografia em .private. Não segue links e ignora .git e node_modules. A reconciliação identifica listas históricas ANTES_LIMPEZA e FINAL. Não versionar nem enviar saídas ou fontes privadas. O plano-base original também permanece local.

Consultar as [decisões](docs/adr/) e o [relatório da Onda 00](docs/implementation/wave-00.md). A próxima onda depende de aprovação explícita.
