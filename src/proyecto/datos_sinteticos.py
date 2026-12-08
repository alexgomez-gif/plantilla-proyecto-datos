"""Clientes sintéticos con duplicados y entidad real conocida (semilla fija)."""

import random
from datetime import date, timedelta

NOMBRES = [
    "Alejandro",
    "Ana",
    "Andrés",
    "Camila",
    "Carlos",
    "Carolina",
    "Daniel",
    "Daniela",
    "David",
    "Diana",
    "Esteban",
    "Felipe",
    "Fernanda",
    "Gabriela",
    "Jorge",
    "José",
    "Juan",
    "Juliana",
    "Laura",
    "Luis",
    "Manuela",
    "María",
    "Mateo",
    "Miguel",
    "Natalia",
    "Paula",
    "Santiago",
    "Sara",
    "Sebastián",
    "Sofía",
    "Valentina",
    "Valeria",
    "Andrea",
    "Mónica",
    "Óscar",
    "Héctor",
    "Lucía",
    "Martín",
    "Isabel",
    "Tomás",
]
APELLIDOS = [
    "Gómez",
    "Rodríguez",
    "Martínez",
    "López",
    "González",
    "Hernández",
    "García",
    "Pérez",
    "Sánchez",
    "Ramírez",
    "Torres",
    "Díaz",
    "Vargas",
    "Rojas",
    "Moreno",
    "Muñoz",
    "Castro",
    "Ortiz",
    "Jiménez",
    "Ruiz",
    "Álvarez",
    "Romero",
    "Mejía",
    "Cárdenas",
    "Benavides",
    "Ortega",
    "Delgado",
    "Muñoz",
    "Guerrero",
    "Erazo",
    "Bolaños",
    "Chamorro",
    "Insuasty",
    "Narváez",
    "Rosero",
    "Viveros",
    "Burbano",
    "Paz",
    "Arteaga",
]
DOMINIOS = ("gmail.com", "hotmail.com", "outlook.com", "yahoo.com")
FUENTES = ("web", "tienda", "marketplace")
CIUDADES = ("Pasto", "Bogotá", "Cali", "Medellín", "Ipiales", "La Cruz", "Popayán")


def _sin_tildes(texto: str) -> str:
    return texto.translate(str.maketrans("áéíóúÁÉÍÓÚñÑ", "aeiouAEIOUnN"))


def _persona(rng: random.Random, apellidos=None, telefono=None) -> dict:
    nombres = rng.sample(NOMBRES, rng.choice((1, 2)))
    apellidos = apellidos or rng.sample(APELLIDOS, 2)
    usuario = f"{nombres[0]}.{apellidos[0]}{apellidos[1][0]}{rng.randint(1, 99_999)}"
    usuario = _sin_tildes(usuario).lower()
    nacimiento = date(1950, 1, 1) + timedelta(days=rng.randrange(20_800))
    return {
        "nombres": nombres,
        "apellidos": apellidos,
        "documento": str(rng.randint(10_000_000, 1_299_999_999)),
        "correo": f"{usuario}@{rng.choice(DOMINIOS)}",
        "telefono": telefono or "3" + "".join(rng.choices("0123456789", k=9)),
        "nacimiento": nacimiento.isoformat(),
        "ciudad": rng.choice(CIUDADES),
    }


def _errata(rng: random.Random, texto: str) -> str:
    i = rng.randrange(1, len(texto) - 1)
    return rng.choice(
        (
            texto[:i] + texto[i + 1 :],
            texto[:i] + rng.choice("aeiorsnl") + texto[i + 1 :],
            texto[:i] + texto[i + 1] + texto[i] + texto[i + 2 :],
        )
    )


def _registro(rng: random.Random, p: dict, variante: bool) -> dict:
    nombre = " ".join(p["nombres"] + p["apellidos"])
    documento, correo, telefono = p["documento"], p["correo"], p["telefono"]
    nacimiento = p["nacimiento"]
    if variante:
        if rng.random() < 0.5:
            nombre = _errata(rng, nombre)
        if rng.random() < 0.3:
            nombre = " ".join(p["apellidos"] + p["nombres"][:1])
        if rng.random() < 0.4:
            nombre = _sin_tildes(nombre).upper()
        r = rng.random()
        documento = "" if r < 0.4 else f"{int(documento):,}".replace(",", ".")
        if rng.random() < 0.05:
            documento = _errata(rng, p["documento"])
        r = rng.random()
        correo = "" if r < 0.35 else correo.upper() if r < 0.6 else correo
        if correo and rng.random() < 0.25:
            correo = correo.split("@")[0] + "@" + rng.choice(DOMINIOS)
        r = rng.random()
        if r < 0.25:
            telefono = ""
        elif r < 0.7:
            telefono = f"+57 {telefono[:3]} {telefono[3:6]} {telefono[6:]}"
        if rng.random() < 0.2:
            nacimiento = ""
    if rng.random() < 0.01:
        correo, telefono = "sincorreo@gmail.com", "3000000000"
    return {
        "nombre": nombre,
        "documento": documento,
        "correo": correo,
        "telefono": telefono,
        "nacimiento": nacimiento,
        "ciudad": p["ciudad"],
        "fuente": rng.choice(FUENTES),
    }


def generar_clientes(
    n_registros: int,
    tasa_duplicados: float = 0.15,
    tasa_hogar: float = 0.04,
    semilla: int = 12,
) -> list[dict]:
    """Registros con columna `entidad` (persona real) para medir calidad."""
    rng = random.Random(semilla)
    registros: list[dict] = []
    anterior = None
    e = 0
    while len(registros) < n_registros:
        if anterior and rng.random() < tasa_hogar:
            p = _persona(rng, anterior["apellidos"], anterior["telefono"])
        else:
            p = _persona(rng)
        copias = 1
        if rng.random() < tasa_duplicados:
            copias += rng.choice((1, 1, 1, 2, 2, 3))
        for k in range(copias):
            registros.append(_registro(rng, p, variante=k > 0) | {"entidad": f"E{e}"})
        anterior = p
        e += 1
    registros = registros[:n_registros]
    rng.shuffle(registros)
    for i, r in enumerate(registros):
        r["id"] = f"C{i + 1:06d}"
    return registros
