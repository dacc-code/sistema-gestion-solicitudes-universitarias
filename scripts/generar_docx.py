"""Genera docs/INFORME_FINAL.docx a partir de docs/INFORME_FINAL.md.

Uso: python3 scripts/generar_docx.py
Requiere python-docx.
"""

import re
import sys
from pathlib import Path

from docx import Document
from docx.shared import Pt

BASE = Path(__file__).resolve().parent.parent
ORIGEN = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / "docs" / "INFORME_FINAL.md"
DESTINO = Path(sys.argv[2]) if len(sys.argv) > 2 else ORIGEN.with_suffix(".docx")


def limpiar(texto: str) -> str:
    return texto.replace("`", "").strip()


def agregar_con_negritas(parrafo, texto: str) -> None:
    for i, parte in enumerate(texto.split("**")):
        if not parte:
            continue
        run = parrafo.add_run(limpiar(parte))
        run.bold = i % 2 == 1


def es_separador(linea: str) -> bool:
    return bool(re.match(r"^\s*\|?[\s:\-|]+\|?\s*$", linea)) and "|" in linea


def main() -> None:
    lineas = ORIGEN.read_text(encoding="utf-8").splitlines()
    doc = Document()
    estilo = doc.styles["Normal"]
    estilo.font.name = "Calibri"
    estilo.font.size = Pt(11)

    i = 0
    en_codigo = False
    while i < len(lineas):
        linea = lineas[i]
        if linea.strip().startswith("```"):
            en_codigo = not en_codigo
            i += 1
            continue
        if en_codigo:
            p = doc.add_paragraph()
            run = p.add_run(linea)
            run.font.name = "Consolas"
            run.font.size = Pt(9)
            i += 1
            continue
        if not linea.strip() or linea.strip() == "---":
            i += 1
            continue
        if linea.lstrip().startswith("|") and i + 1 < len(lineas) and es_separador(lineas[i + 1]):
            filas = []
            while i < len(lineas) and lineas[i].lstrip().startswith("|"):
                if not es_separador(lineas[i]):
                    celdas = [limpiar(c) for c in lineas[i].strip().strip("|").split("|")]
                    filas.append(celdas)
                i += 1
            if filas:
                tabla = doc.add_table(rows=1, cols=len(filas[0]))
                tabla.style = "Light Grid Accent 1"
                for j, valor in enumerate(filas[0]):
                    tabla.rows[0].cells[j].text = valor
                for fila in filas[1:]:
                    celdas = tabla.add_row().cells
                    for j, valor in enumerate(fila[: len(celdas)]):
                        celdas[j].text = valor
            continue
        cabecera = re.match(r"^(#{1,6})\s+(.*)", linea)
        if cabecera:
            doc.add_heading(limpiar(cabecera.group(2)), level=min(len(cabecera.group(1)), 4))
            i += 1
            continue
        if re.match(r"^\s*-\s+", linea):
            agregar_con_negritas(doc.add_paragraph(style="List Bullet"), re.sub(r"^\s*-\s+", "", linea))
        elif re.match(r"^\s*\d+\.\s+", linea):
            agregar_con_negritas(doc.add_paragraph(style="List Number"), re.sub(r"^\s*\d+\.\s+", "", linea))
        else:
            agregar_con_negritas(doc.add_paragraph(), linea)
        i += 1

    doc.save(DESTINO)
    print(f"Generado: {DESTINO}")


if __name__ == "__main__":
    main()
