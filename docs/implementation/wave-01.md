# Onda 01 · Prova autoral em andamento

Autorizada em 16/12/2026 após aprovação da fundação. O autor pediu uma prévia estática em 3D antes de animar. A cena específica, configurações, referências e evidências ficam na área local privada. A montagem existente não foi modificada.

## Primeiro ponto de revisão

- A câmera fixa, o cenário em malhas, os materiais procedurais e a silhueta provisória foram construídos no Blender. A referência histórica foi usada para comparação visual. Nenhum pixel dela é usado no render.
- A primeira tentativa em 1080p excedeu a reserva de sombras. Ajustar o shadow pool do EEVEE de 512 para 1024 MiB eliminou os avisos nesta cena. O quadro candidato foi renderizado em 1920 × 1080, 48 amostras, na MX250 em 38,15 s. FFprobe confirmou PNG RGB24. Esse tempo inclui o início do render.
- A revisão visual encontrou diferenças nos reflexos do piso, acabamento das ruínas, roupa e contorno da figura. Aprovação artística pendente.
- TypeScript strict e nove testes passaram. A validação de queda usa metros, gravidade de 9,81 m/s² e tolerância absoluta de 0,1 mm. Os testes usam trajetórias sintéticas. A validação das transformações reais do Blender continua pendente.
- Após aceite do quadro, implementar as quedas, medir as trajetórias, verificar apoio e continuidade, compor o áudio autorizado em cópia de saída e comparar com o trecho histórico. Onda aberta.

## Segunda revisão estática

Em 16/12/2026 foram avaliados ajustes de postura, materiais, relevo e profundidade atmosférica. O autor autorizou um teste de textura estática gerada somente por descrição. Nenhum arquivo do acervo foi enviado. A variante de controle é independente da textura. Ambas mantêm câmera, geometria e luz em comum.

Dois PNGs RGB24 de 1920 × 1080 foram verificados com FFprobe, com hashes conferidos e inspeção visual em conjunto e em detalhe. O EEVEE usou 32 amostras, com passe separado de reflexão a seis amostras. O controle levou 46,83 s e a variante 47,42 s somando os dois passes, sem avisos de sombras. Recalcular reflexos após mudanças de cena. Fontes, artefatos, procedência e relatório detalhado permanecem locais. Aceite artístico pendente, sem animação.

## Terceira revisão estática

O autor pediu aprofundar o ambiente e o piso com materiais estáticos. Foram geradas duas imagens de superfície por descrição, sem envio de referências privadas. A revisão acrescentou relevo, fraturas, camadas de profundidade, luz rasante e reflexão recalculada. O primeiro ensaio parou por referência a um nó de geometria removido durante a reconstrução do material. A versão final cria a entrada explicitamente.

O Blender produziu o reflexo em 26,70 s e a imagem em 57,70 s, com 12 e 48 amostras respectivamente. FFprobe confirmou PNG RGB24 em 1920 × 1080. A reabertura da cena confirmou a câmera, a pose das 22 malhas da figura, quatro imagens incorporadas e ausência de animação nos objetos. As comparações e fontes específicas permanecem privadas. A reflexão é própria do quadro estático. A aprovação artística segue pendente.

## Primeira prova animada

O autor aprovou a terceira revisão estática e autorizou a animação em 16/12/2026. A aprovação da imagem não se estende ao vídeo. A composição foi produzida em cópia, preservando a cena aprovada e os originais.

- A câmera, os apoios e a figura provisória permaneceram fixos. A inspeção inicial encontrou fragmentos ocultos. A cópia passou a destacar partes da superfície visível na região prevista.
- As transformações medidas no Blender passaram na verificação independente de queda livre em todos os quadros. A composição preserva áreas imóveis e reutiliza o último estado após cada queda. O ambiente refletido é estático. O efeito de reflexão diminui nas placas em queda.
- Verificados os quadros RGB decodificados do master e o PCM de todas as entregas contra as fontes. A compressão AAC experimental excedeu o limite digital. As versões de avaliação usam PCM no MOV e FLAC no MP4, sem redução de ganho. O áudio FLAC em MP4 exige suporte do reprodutor.
- TypeScript strict e nove testes passaram. A comparação visual local com a montagem anterior é silenciosa, alinhada pela entrada de cada take. Não houve validação por escuta ou aceite artístico do vídeo. Os arquivos, comandos e hashes permanecem no relatório privado. Onda aberta.
