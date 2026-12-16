# Ferramentas da Onda 00

Aprovação individual registrada na conversa de 16/12/2026 para os seis itens propostos, inclusive dependências npm obrigatórias. Instalação local em Windows x64. As versões da estação já presentes não foram alteradas.

| Ferramenta e origem | Licença | Uso e compatibilidade | Integridade e espaço |
|---|---|---|---|
| [Node 22.22.3](https://nodejs.org/dist/v22.22.3/) | MIT e componentes | Execução TS nativa, node:test, Windows x64 | Presente, versão lida pelo doctor, sem instalação |
| [npm 10.9.8](https://registry.npmjs.org/npm/10.9.8) | Artistic-2.0 | Workspaces e lockfile v3 | Presente, npm --version |
| [Chrome 159.0.8154.59](https://www.google.com/chrome/) | Termos do Google Chrome | WebGL 2 headless, captura do canvas por servidor local | Presente, versão do executável |
| [TypeScript 5.9.3](https://registry.npmjs.org/typescript/5.9.3) | Apache-2.0 | Verificação strict no Node 22 | SHA-512 no lock, 23,63 MB |
| [@types/node 22.19.1](https://registry.npmjs.org/@types%2fnode/22.19.1) | MIT | Tipos da linha 22 | SHA-512 no lock, 2,42 MB |
| [Three 0.180.0](https://registry.npmjs.org/three/0.180.0) | MIT | ES modules e WebGL 2 | SHA-512 no lock, 30,76 MB |
| [Ajv 8.18.0](https://registry.npmjs.org/ajv/8.18.0) | MIT | JSON Schema draft-07 | SHA-512 no lock, 1,03 MB |
| [Blender 4.5.18 LTS](https://download.blender.org/release/Blender4.5/) | GPL | EEVEE e Python embarcado | ZIP 398,36 MB, extraído 923,15 MB |
| [FFmpeg e FFprobe 9.1 Essentials](https://www.gyan.dev/ffmpeg/builds/) | GPL v3 da distribuição | H.264, conversão de cor, inspeção e decodificação | ZIP 119,47 MB, extraído 345,18 MB |

Tamanhos decimais dos pacotes npm descompactados, sem transitivas. O lockfile inclui as versões, licenças e integridades das transitivas. Os SHA-256 dos ZIPs estão em scripts/setup-tools.ps1. Fontes de conferência do [Blender](https://download.blender.org/release/Blender4.5/blender-4.5.18.sha256) e da [Gyan](https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip.sha256). O endereço de checksum da Gyan acompanha a versão atual e pode mudar. Manter o hash fixado. Distribuição Windows indicada na [página do FFmpeg](https://ffmpeg.org/download.html).

Para os programas preexistentes verificou-se a versão em uso, sem autenticar o instalador original. Nenhuma redistribuição de binários. Novas versões e origens exigem revisão.
