# Onda 01 · Prova autoral em andamento

Autorizada em 16/12/2026 após aprovação da fundação. O autor pediu uma prévia estática em 3D antes de animar. A cena específica, configurações, referências e evidências ficam na área local privada. A montagem existente não foi modificada.

## Primeiro ponto de revisão

- A câmera fixa, o cenário em malhas, os materiais procedurais e a silhueta provisória foram construídos no Blender. A referência histórica foi usada para comparação visual. Nenhum pixel dela é usado no render.
- A primeira tentativa em 1080p excedeu a reserva de sombras. Ajustar o shadow pool do EEVEE de 512 para 1024 MiB eliminou os avisos nesta cena. O quadro candidato foi renderizado em 1920 × 1080, 48 amostras, na MX250 em 38,15 s. FFprobe confirmou PNG RGB24. Esse tempo inclui o início do render.
- A revisão visual encontrou diferenças nos reflexos do piso, acabamento das ruínas, roupa e contorno da figura. Aprovação artística pendente.
- TypeScript strict e nove testes passaram. A validação de queda usa metros, gravidade de 9,81 m/s² e tolerância absoluta de 0,1 mm. Os testes usam trajetórias sintéticas. A validação das transformações reais do Blender continua pendente.
- Após aceite do quadro, implementar as quedas, medir as trajetórias, verificar apoio e continuidade, compor o áudio autorizado em cópia de saída e comparar com o trecho histórico. Onda aberta.
