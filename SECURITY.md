# Política de segurança

## Versões suportadas

Só a versão mais recente (branch `main` e a última release) recebe correções.

## Como reportar uma vulnerabilidade

Não abra uma issue pública. Use o recurso
[**Report a vulnerability**](https://github.com/LuizH12380/agents-md-generator/security/advisories/new)
(GitHub Security Advisories) deste repositório, descrevendo o problema, como
reproduzir e o impacto esperado. A resposta inicial é feita em até 7 dias.

## Escopo

O `agents-md` só **lê** arquivos do repositório inspecionado e executa `git log`
localmente; grava em disco apenas com `--write`. Não faz chamadas de rede nem executa
scripts do projeto inspecionado. Comportamentos que violem isso são considerados
vulnerabilidades.
