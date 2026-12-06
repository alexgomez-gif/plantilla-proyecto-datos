"""Escribe los metadatos (autor, título, asunto) en un PDF ya generado.

Chromium no copia la etiqueta <meta name="author"> al PDF y, en los marcadores,
une sin espacio las palabras de un título que ocupa dos líneas. build.mjs llama
a este script después de imprimir cada documento: escribe los metadatos y
restituye el texto de cada marcador a partir de los encabezados del HTML.
Se conserva todo lo demás: enlaces internos y estructura etiquetada.

Uso: python src/metadatos_pdf.py archivo.pdf "Título" "Asunto" [encabezados.json]
Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
"""

import json
import re
import sys

from pypdf import PdfWriter
from pypdf.generic import NameObject, TextStringObject

AUTOR = "Alex Gómez"
CLAVES = (
    "reflexión final; autoevaluación; modelos mecánicos; cinemática; dinámica; "
    "energía; cantidad de movimiento; rotación; Física General"
)


def _clave(texto: str) -> str:
    return re.sub(r"\s+", "", texto)


def corregir_marcadores(pdf: PdfWriter, encabezados: list[str]) -> int:
    """Sustituye cada título de marcador por el encabezado HTML equivalente."""
    textos = {_clave(t): t for t in encabezados}
    raiz = pdf._root_object.get("/Outlines")
    pendientes = [raiz.get_object().get("/First")] if raiz else []
    cambios = 0
    while pendientes:
        nodo = pendientes.pop()
        if nodo is None:
            continue
        nodo = nodo.get_object()
        titulo = str(nodo.get("/Title", ""))
        nuevo = textos.get(_clave(titulo))
        if nuevo and nuevo != titulo:
            nodo[NameObject("/Title")] = TextStringObject(nuevo)
            cambios += 1
        pendientes += [nodo.get("/Next"), nodo.get("/First")]
    return cambios


def escribir(ruta: str, titulo: str, asunto: str, encabezados: str = "") -> None:
    pdf = PdfWriter(clone_from=ruta)
    if encabezados:
        with open(encabezados, encoding="utf-8") as f:
            corregir_marcadores(pdf, json.load(f))
    pdf.add_metadata(
        {
            "/Title": titulo,
            "/Author": AUTOR,
            "/Subject": asunto,
            "/Keywords": CLAVES,
            "/Creator": "HTML + KaTeX, impreso con Chromium (Playwright)",
        }
    )
    with open(ruta, "wb") as f:
        pdf.write(f)


if __name__ == "__main__":
    escribir(*sys.argv[1:5])
