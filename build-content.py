#!/usr/bin/env python3
"""Converte o Manual do Brasileiro no Japão (montagem markdown dos 12 capítulos)
para o formato de dados do app Salro Manual: content/book.json.

Uso: python3 build-content.py
Rerodável: atualizações futuras da montagem usam o mesmo script.
"""
import html
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
SOURCE = Path.home() / "workspace/goals/novas-fontes-de-renda-online/files/manual-completo-revisado.md"
OUTPUT = BASE / "content" / "book.json"
CONTENT_VERSION = "1.0"
UPDATED_AT = "2026-12-03"

MOMENTS = {
    1: ["brasil"], 2: ["cheguei"], 3: ["cheguei"], 4: ["emprego"],
    5: ["emprego"], 6: ["emprego", "vida"], 7: ["vida"], 8: ["vida"],
    9: ["cheguei"], 10: ["brasil", "familia"], 11: ["brasil", "familia"],
    12: ["sempre"],
}

CHECKLIST_META = [
    ("embarcar", "Antes de embarcar", "Capítulo 1", "Antes de embarcar"),
    ("semana", "Primeira semana no Japão", "Capítulo 2", "Primeira semana no Japão"),
    ("emprego", "Primeiro emprego e primeiro holerite", "Capítulos 4 e 5", "Primeiro emprego e primeiro holerite"),
    ("todo-mes", "Todo mês", "Capítulos 3, 5, 10 e 11", "Todo mês"),
]


# ---------- texto puro ----------
def plain(text: str) -> str:
    """Remove markdown inline e devolve texto puro."""
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = text.replace("**", "").replace("*", "")
    text = text.replace('\\"', '"')
    return text.strip()


# ---------- markdown -> HTML (subset) ----------
def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    # links [t](url)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    return text


def md_to_html(md: str) -> str:
    lines = md.splitlines()
    out = []
    i = 0
    para = []

    def flush_para():
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()

    while i < len(lines):
        line = lines[i].rstrip()
        stripped = line.strip()
        if not stripped:
            flush_para()
            i += 1
            continue
        if stripped == "---":
            flush_para()
            out.append("<hr>")
            i += 1
            continue
        if stripped.startswith("### "):
            flush_para()
            out.append("<h4>" + inline(stripped[4:].strip()) + "</h4>")
            i += 1
            continue
        if stripped.startswith("> "):
            flush_para()
            quote = []
            while i < len(lines) and lines[i].strip().startswith("> "):
                quote.append(lines[i].strip()[2:])
                i += 1
            out.append("<blockquote>" + inline(" ".join(quote)) + "</blockquote>")
            continue
        if stripped.startswith("|"):
            flush_para()
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(lines[i].strip())
                i += 1
            rows = [r for r in rows if not re.match(r"^\|[\s:\-|]+\|$", r)]
            if rows:
                cells = [[c.strip() for c in r.strip("|").split("|")] for r in rows]
                tbl = ["<table><thead><tr>"]
                tbl += [f"<th>{inline(c)}</th>" for c in cells[0]]
                tbl.append("</tr></thead><tbody>")
                for row in cells[1:]:
                    tbl.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>")
                tbl.append("</tbody></table>")
                out.append("".join(tbl))
            continue
        m_cb = re.match(r"^- \[ \] (.*)$", stripped)
        m_ul = re.match(r"^- (.*)$", stripped)
        if m_cb or m_ul:
            flush_para()
            items = []
            while i < len(lines):
                s = lines[i].strip()
                mm = re.match(r"^- (?:\[ \] )?(.*)$", s)
                if not mm:
                    break
                items.append(mm.group(1))
                i += 1
            out.append("<ul>" + "".join(f"<li>{inline(it)}</li>" for it in items) + "</ul>")
            continue
        if re.match(r"^\d+\. ", stripped):
            flush_para()
            items = []
            while i < len(lines):
                mm = re.match(r"^\d+\. (.*)$", lines[i].strip())
                if not mm:
                    break
                items.append(mm.group(1))
                i += 1
            out.append("<ol>" + "".join(f"<li>{inline(it)}</li>" for it in items) + "</ol>")
            continue
        para.append(stripped)
        i += 1
    flush_para()
    return "".join(out)


# ---------- divisão em capítulos / seções ----------
def split_chapters(text: str):
    parts = re.split(r"^# Capítulo (\d+) — (.+)$", text, flags=re.M)
    # parts: [prefixo, n1, titulo1, corpo1, n2, ...]
    chapters = []
    for idx in range(1, len(parts), 3):
        chapters.append((int(parts[idx]), parts[idx + 1].strip(), parts[idx + 2]))
    return chapters


def split_sections(body: str):
    """Devolve [(heading|None, md)] dividindo nos títulos '## '."""
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    sections = []
    if parts[0].strip():
        sections.append((None, parts[0]))
    for idx in range(1, len(parts), 2):
        sections.append((parts[idx].strip(), parts[idx + 1]))
    return sections


# ---------- Cap. 12: glossário, checklists, folha ----------
def get_parte(body: str, titulo: str) -> str:
    m = re.search(rf"^## {re.escape(titulo)}\s*$(.*?)(?=^## |\Z)", body, flags=re.S | re.M)
    return m.group(1) if m else ""


def extract_glossary(cap12_body: str, cap1_text_lower: str):
    parte1 = get_parte(cap12_body, "Parte 1 — Glossário")
    glossary = []

    def cap1_flag(name: str) -> bool:
        return name.lower() in cap1_text_lower

    # (a) tabela dos seguros: "| kanji — **romaji** | desc |"
    for line in parte1.splitlines():
        s = line.strip()
        if not s.startswith("|") or "---" in s or "Termo" in s:
            continue
        cells = [c.strip() for c in s.strip("|").split("|")]
        if len(cells) < 2:
            continue
        m = re.match(r"^(.*?)\s*—\s*\*\*(.+?)\*\*$", cells[0])
        if not m:
            continue
        reading, name = m.group(1).strip(), m.group(2).strip()
        glossary.append({"name": name, "reading": reading, "desc": plain(cells[1]),
                         "family": "seguros", "cap1": cap1_flag(name)})
    # (b) nenkin e kōsei nenkin, do parágrafo seguinte à tabela
    m = re.search(r"\*\*nenkin\*\* \(年金 — ([^)]+)\)", parte1)
    if m:
        glossary.append({"name": "nenkin", "reading": "年金", "desc": plain(m.group(1)),
                         "family": "seguros", "cap1": cap1_flag("nenkin")})
    m = re.search(r"厚生年金 — \*\*kōsei nenkin\*\* \(([^)]+)\)", parte1)
    if m:
        glossary.append({"name": "kōsei nenkin", "reading": "厚生年金", "desc": plain(m.group(1)),
                         "family": "seguros", "cap1": cap1_flag("kōsei nenkin")})
    # (c) lista A–Z
    az = re.search(r"^### Os demais termos, de A a Z\s*$(.*?)\Z", parte1, flags=re.S | re.M)
    if az:
        for line in az.group(1).splitlines():
            s = line.strip()
            if not s.startswith("- "):
                continue
            item = s[2:].strip().replace('\\"', '"')
            m = re.match(r"^\*\*(.+?)\*\*\s*(?:\(([^)]*)\))?\s*—\s*(.*)$", item)
            if not m:
                raise ValueError(f"Item A–Z fora do padrão esperado: {item!r}")
            name, reading, desc = m.group(1).strip(), (m.group(2) or "").strip(), m.group(3).strip()
            # variação: leitura dentro do nome, ex.: "**残業60h超 (zangyō 60h chō)**"
            inner = re.match(r"^(.*?)\s*\(([^)]*)\)\s*$", name)
            if inner and not reading:
                name, reading = inner.group(1).strip(), inner.group(2).strip()
            glossary.append({"name": name, "reading": reading, "desc": plain(desc),
                             "family": None, "cap1": cap1_flag(name)})
    return glossary


def extract_checklists(cap12_body: str):
    parte2 = get_parte(cap12_body, "Parte 2 — Checklists rápidos")
    blocks = {}
    parts = re.split(r"^### (.+)$", parte2, flags=re.M)
    for idx in range(1, len(parts), 2):
        blocks[parts[idx].strip()] = parts[idx + 1]
    checklists = []
    for cid, title, ref, heading_prefix in CHECKLIST_META:
        block = next((v for k, v in blocks.items() if k.startswith(heading_prefix)), "")
        items = []
        for line in block.splitlines():
            m = re.match(r"^- \[ \] (.*)$", line.strip())
            if m:
                items.append({"id": f"{cid}-{len(items) + 1}", "text": plain(m.group(1))})
        checklists.append({"id": cid, "title": title, "ref": ref, "items": items})
    return checklists


def extract_folha(cap12_body: str):
    parte3 = get_parte(cap12_body, "Parte 3 — A folha do avião")
    intro = ""
    lines = []
    for raw in parte3.splitlines():
        s = raw.strip()
        if not s:
            continue
        m = re.match(r"^\*\*(.+)\*\*$", s)
        if m:
            lines.append(plain(m.group(1)))
        elif not intro:
            intro = plain(s)
    return {"intro": intro, "lines": lines}


def cap12_sections(body: str):
    """Seções especiais do Cap. 12: só textos corridos selecionados."""
    opening = re.split(r"^## ", body, flags=re.M)[0]
    parte1 = get_parte(body, "Parte 1 — Glossário")
    parte2 = get_parte(body, "Parte 2 — Checklists rápidos")
    parte3 = get_parte(body, "Parte 3 — A folha do avião")

    # Parte 1: parágrafos antes da tabela + parágrafo "Guarde a lógica..."
    p1_paras = []
    for raw in parte1.splitlines():
        s = raw.strip()
        if s.startswith("|"):
            break
        if s and not s.startswith("###"):
            p1_paras.append(s)
    m = re.search(r"^(Guarde a lógica:.*)$", parte1, flags=re.M)
    if m:
        p1_paras.append(m.group(1).strip())

    def first_para(parte: str) -> str:
        for raw in parte.splitlines():
            if raw.strip():
                return raw.strip()
        return ""

    texts = [
        (None, opening),
        ("Parte 1 — Glossário", "\n\n".join(p1_paras)),
        ("Parte 2 — Checklists rápidos", first_para(parte2)),
        ("Parte 3 — A folha do avião", first_para(parte3)),
    ]
    return [{"id": f"cap12-s{k}", "heading": h, "html": md_to_html(md)}
            for k, (h, md) in enumerate(texts, start=1)]


# ---------- main ----------
def main():
    text = SOURCE.read_text(encoding="utf-8")
    raw_chapters = split_chapters(text)
    cap1_lower = next(body for n, _t, body in raw_chapters if n == 1).lower()
    cap12_body = next(body for n, _t, body in raw_chapters if n == 12)

    chapters = []
    for n, title, body in raw_chapters:
        if n == 12:
            sections = cap12_sections(body)
        else:
            sections = [{"id": f"cap{n}-s{k}", "heading": h, "html": md_to_html(md)}
                        for k, (h, md) in enumerate(split_sections(body), start=1)]
        chapters.append({
            "n": n, "id": f"cap{n}", "title": title,
            "free": n == 1, "moments": MOMENTS[n], "sections": sections,
        })

    book = {
        "contentVersion": CONTENT_VERSION,
        "updatedAt": UPDATED_AT,
        "chapters": chapters,
        "glossary": extract_glossary(cap12_body, cap1_lower),
        "checklists": extract_checklists(cap12_body),
        "folha": extract_folha(cap12_body),
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(book, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: {OUTPUT} ({OUTPUT.stat().st_size} bytes)")
    print(f"capítulos: {len(chapters)}")
    for ch in chapters:
        print(f"  cap{ch['n']}: {len(ch['sections'])} seções")
    print(f"glossário: {len(book['glossary'])} termos (cap1=true: {sum(1 for g in book['glossary'] if g['cap1'])})")
    for cl in book["checklists"]:
        print(f"  checklist {cl['id']}: {len(cl['items'])} itens")
    print(f"folha: {len(book['folha']['lines'])} linhas")


if __name__ == "__main__":
    main()
