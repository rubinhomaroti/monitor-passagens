# Monitor de passagens

Preços de passagens das viagens que estou acompanhando e o código dos widgets do iPhone (app do Claude) que mostram esses preços.

## Estrutura

- `viagens/<viagem>.json`: um arquivo por viagem, com o melhor preço do dia mais recente (`best`) e o histórico dos últimos 10 dias de consulta (`history`). O widget da viagem lê o arquivo pelo link raw.
- `widgets/<viagem>/`: código do widget daquela viagem (`widget.js`, `widget.json`, `look.json`). Cada versão instalada no iPhone fica registrada num commit.
- `ROTINA.md`: o passo que a busca diária segue para atualizar o JSON.
- `scripts/montar_passagens.py`: monta o JSON de uma viagem a partir da aba de histórico de preços da planilha (entrada: o JSON da leitura da aba, com a chave `values`).

Regras do JSON: só preços numéricos para 2 pessoas, sem linhas marcadas como estimativa; fica o menor preço de cada dia; `best` é o menor preço do dia mais recente.

## Viagens

| Viagem | Trecho | Datas | Alvo (casal) | Link raw |
|---|---|---|---|---|
| Portugal 2027 | GRU → Lisboa ou Porto, 1 mala de 23 kg por pessoa | 23/06 a 08/07/2027 | barato até R$ 9.000, na média até R$ 11.200 | `https://raw.githubusercontent.com/rubinhomaroti/monitor-passagens/main/viagens/portugal-2027.json` |

Para uma viagem nova: criar `viagens/<nova>.json` e `widgets/<nova>/` com o link raw do novo arquivo.

Os dados são públicos e genéricos: nenhum dado pessoal, token ou senha entra neste repositório.
