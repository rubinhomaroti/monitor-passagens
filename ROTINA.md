# Passo final da busca diária (Portugal 2027)

Repositório: rubinhomaroti/monitor-passagens, branch main. Arquivo: viagens/portugal-2027.json.

1. Depois de gravar os preços do dia, leia a aba "Histórico de preços" inteira (A1:H) da planilha "Viagem Portugal 2027 - Decisões" (1nQ3krJS-QfeuYW3fqcooZ6SQamd50-VcvT8mm3n7ce0). Só leitura.
2. Salve o resultado da leitura como JSON com a chave "values" (lista de linhas, a primeira é o cabeçalho) e rode:
   python3 scripts/montar_passagens.py < leitura.json > viagens/portugal-2027.json
   Regras do script: só totais numéricos para 2 pessoas, sem linhas com "estimativa"; menor preço de cada dia; history = últimos 10 dias; best = menor preço do dia mais recente; at = hora UTC.
3. Se só o campo "at" mudou, não faça commit. Senão: commit na main só desse arquivo, com a mensagem "Preços de DD/MM/AAAA", e push.
4. Se algo falhar, não poste só por isso; mencione numa linha se já for postar por outro motivo.

Formato:
{"at": "2026-12-15T13:09:00Z",
 "best": {"price": 10339.24, "airline": "Royal Air Maroc", "city": "Lisboa", "stops": "escala em Casablanca", "day": "2026-12-15"},
 "history": [{"day": "2026-12-11", "price": 10982.0, "airline": "British Airways", "city": "Lisboa"},
             {"day": "2026-12-15", "price": 10339.24, "airline": "Royal Air Maroc", "city": "Lisboa"}]}
price = total do casal em reais (número); day = AAAA-MM-DD; history em ordem crescente de data.
