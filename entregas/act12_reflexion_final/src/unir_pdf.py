"""Une los PDF de las tres fases del ACT12 en un solo archivo.

build.mjs imprime cada documento con numeración de páginas continua y con los
identificadores internos prefijados, para que los enlaces no choquen. Este
script los une en orden, conserva los marcadores de cada documento bajo uno por
fase y escribe los metadatos del conjunto.

Uso: python src/unir_pdf.py salida.pdf "Título" "Asunto" parte1.pdf "Marcador 1" ...
Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
"""

import sys

from metadatos_pdf import AUTOR, CLAVES
from pypdf import PdfWriter


def unir(salida: str, titulo: str, asunto: str, partes: list[tuple[str, str]]) -> int:
    pdf = PdfWriter()
    for ruta, marcador in partes:
        pdf.append(ruta, outline_item=marcador, import_outline=True)
    pdf.add_metadata(
        {
            "/Title": titulo,
            "/Author": AUTOR,
            "/Subject": asunto,
            "/Keywords": CLAVES,
            "/Creator": "HTML impreso con Chromium (Playwright), unido con pypdf",
        }
    )
    pdf.page_mode = "/UseOutlines"
    with open(salida, "wb") as f:
        pdf.write(f)
    return len(pdf.pages)


if __name__ == "__main__":
    salida, titulo, asunto, *resto = sys.argv[1:]
    unir(salida, titulo, asunto, list(zip(resto[::2], resto[1::2], strict=True)))
