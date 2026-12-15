#!/usr/bin/env python3
"""Monta o JSON de uma viagem (viagens/<viagem>.json) a partir da aba "Histórico de preços".

Entrada (stdin): o JSON que a leitura da planilha devolve, com a chave
"values" (lista de linhas, a primeira é o cabeçalho).
Saída (stdout): o JSON da viagem, no formato que o widget lê.

Regras: só linhas com total numérico para 2 pessoas; linhas marcadas como
"estimativa" ficam de fora; fica o menor preço de cada dia; o histórico guarda
os últimos 10 dias; "best" é o menor preço do dia mais recente.
"""
import json, re, sys
from datetime import date, datetime, timezone

DIAS = 10


def num(s):
    s = str(s or "").replace("R$", "").strip()
    if not re.fullmatch(r"[\d.]+(,\d+)?", s):
        return None
    return float(s.replace(".", "").replace(",", "."))


def dia(s):
    try:
        return datetime.strptime(str(s).strip(), "%d/%m/%Y").date()
    except ValueError:
        return None


def escalas(s):
    s = str(s or "").strip()
    m = re.match(r"(?i)escala\s*\((.+)\)", s)
    if m:
        return "escala em " + m.group(1)
    return "direto" if s.lower().startswith("direto") else s.lower()


def montar(values):
    cab, linhas = values[0], values[1:]
    col = {nome: i for i, nome in enumerate(cab)}
    get = lambda row, nome: row[col[nome]] if col.get(nome) is not None and col[nome] < len(row) else ""
    melhor = {}
    for row in linhas:
        if "estimativa" in " ".join(map(str, row)).lower():
            continue
        d = dia(get(row, "Data da consulta"))
        p = num(get(row, "Total para 2 pessoas (R$)"))
        if not d or p is None:
            continue
        item = {"price": round(p, 2), "airline": str(get(row, "Companhia")).strip(),
                "city": str(get(row, "Rota")).strip(),
                "stops": escalas(get(row, "Direto ou escala")), "day": d.isoformat()}
        if d not in melhor or p < melhor[d]["price"]:
            melhor[d] = item
    if not melhor:
        raise SystemExit("nenhuma linha válida na aba")
    dias = sorted(melhor)[-DIAS:]
    return {"at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "best": melhor[dias[-1]],
            "history": [{k: melhor[d][k] for k in ("day", "price", "airline", "city")} for d in dias]}


if __name__ == "__main__":
    dados = json.load(sys.stdin)
    print(json.dumps(montar(dados["values"]), ensure_ascii=False, indent=1))
