# 003 · Tempo e repetibilidade

Quadros em [0,N), FPS num/den. A posição absoluta em amostras é frame × Hz × den / num, arredondada ao inteiro mais próximo com empate para cima, em BigInt. A duração de um intervalo é a diferença entre posições. O quadro N é virtual para loops.

A prova gira o cubo por ângulo absoluto, sem aleatoriedade. Comparar cada estado com o modelo e entre execuções com tolerância de 0,000001 radiano. Comparar hashes dos PNG como diagnóstico local. Não exigir identidade binária entre ambientes. Para futura física, fixar algoritmo, seed, ticks e estados antes do render. Sem cache reutilizável nesta onda.
