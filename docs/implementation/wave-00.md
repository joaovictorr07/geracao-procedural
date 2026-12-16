# Onda 00 · Fundação e descoberta

16/12/2026 · Fundação técnica executada. Aguardando avaliação do autor. Nenhuma onda criativa iniciada.

## Entrega

Monorepo privado local sem remoto, CLI TypeScript, contratos da cena neutra, integrações Three.js, Blender e FFmpeg, inventário somente leitura, testes e cinco ADRs. O plano-base foi preservado localmente. A revisão confirmada inverte as duas primeiras provas criativas e corrige a identificação da prova autoral. Os detalhes, as discrepâncias do inventário e as fontes ficam somente na área privada. Nenhum original foi usado nas renderizações.

Escolhas técnicas desta entrega incluem cena de cubo, giro de 90 graus em meio segundo com último instante exclusivo, 320 × 180, 24 fps, 8 amostras no EEVEE, PNG sRGB e saída BT.709 sem áudio. São parâmetros de diagnóstico. Não fixam a direção artística.

## Validação

- Instalações locais aprovadas pelo autor. Conferidos os dois ZIPs por SHA-256 e o lockfile por reinstalação com npm ci --offline --ignore-scripts --no-audit --no-fund. O script de setup foi reexecutado com os ZIPs presentes. Não foi testada uma segunda máquina limpa.
- npm run check, npm test e comandos doctor, validate, smoke e verify do [README](../../README.md). Cobertura de schema, bloqueio de caminhos, sincronização absoluta a 44,1 kHz, limites de eventos, isolamento, falha de job e integridade. Ausência de ferramentas diagnosticada antes da instalação.
- O primeiro MP4 dos dois motores foi reprovado por faltar identificação de transferência e primárias. A composição passou a converter de sRGB e gravar as marcações no H.264. FFprobe confirmou stream único de vídeo, 12 quadros, 0,5 s, 24/1, yuv420p, BT.709 e dimensões esperadas. Decodificação integral com FFmpeg sem erros.
- node scripts/benchmark.ts three e node scripts/benchmark.ts blender, duas execuções sequenciais por motor após reinstalação. Estados dentro de 0,000001 radiano. Pixels decodificados de PNG e MP4 idênticos entre execuções de cada motor. Os arquivos PNG brutos coincidiram em 12/12 no Three e 0/12 no Blender. Não se exige equivalência entre motores.
- Revisão visual do assistente em grade dos 24 quadros decodificados, com equivalência conferida na rodada final. Cubo enquadrado, rotação contínua, sem quadros pretos ou perdas visíveis. No EEVEE a face superior ficou mais clara e houve leve granulação. Não há aprovação artística ou alegação de equivalência fotométrica.

## Medições da rodada final

| Motor | Job local | Total (s) | Média / p50 / p95 por quadro (ms) | RAM global amostrada (GB) | VRAM NVIDIA amostrada (MiB) |
|---|---|---:|---|---:|---:|
| Three | 9b8d33bd-262c-41f3-a9f8-eaabaed6acef | 16,32 | 26,38 / 6,60 / 231,30 | 13,90 | 64 |
| Three | 675cf436-70ea-4b8d-864b-94fd9e1ba497 | 9,63 | 26,13 / 5,70 / 251,40 | 13,98 | 64 |
| EEVEE | ea274812-6c70-41e7-aaac-d728d75d02a5 | 20,91 | 1091,24 / 294,18 / 9671,46 | 14,09 | 661 |
| EEVEE | 9e7f3395-3614-46a5-a6a2-2539320e5503 | 17,15 | 818,82 / 225,55 / 7259,06 | 14,17 | 878 |

Chrome usou ANGLE com Intel UHD Graphics em D3D11. Blender informou GeForce MX250 de 2 GiB. Os valores de memória são máximos amostrados do sistema e da NVIDIA durante o job. Não medem uso exclusivo do render nem a memória compartilhada Intel. Em 12 quadros, p95 equivale ao maior tempo. O primeiro quadro do primeiro EEVEE levou 150,01 s. O custo de inicialização varia consideravelmente.

Cena JSON, PNGs e MP4 somaram 53.014 bytes por job Three e 652.191 por job EEVEE, excluindo logs e perfil do navegador. O perfil pode acrescentar cerca de 20 MB por job. Nenhum serviço de render remoto foi usado. Energia, custo de operação humana e assinatura não foram medidos.

## Limites e próxima decisão

A estação passou nas provas mínimas. Ainda não há evidência de desempenho para cenas complexas, 1080p em produção, rig, física ou composição musical. Os testes de áudio cobrem aritmética de tempo. A recuperação atual repete o job em outro UUID. Cache incremental e aprovação editorial persistente ficam para a infraestrutura posterior. O job conserva as marcações humanas pendentes até revisão formal.

Próxima etapa proposta após autorização explícita: prova independente da frente autoral, com revisão das referências privadas, enquadramento e trajetória antes de qualquer expansão. Não alterar a montagem anterior.
