"""Deduplicación de clientes: línea base por todos los pares e índice de bloqueo."""

from __future__ import annotations

import re
import unicodedata
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from difflib import SequenceMatcher

VERSION_REGLAS = "2026.12-v1"
UMBRAL_TELEFONO = 0.80
UMBRAL_NACIMIENTO = 0.88

REGLAS = {
    "R1": "mismo documento",
    "R2": "mismo correo",
    "R3": f"mismo teléfono, nombre ≥ {UMBRAL_TELEFONO:.2f}, sin conflicto",
    "R4": f"misma fecha de nacimiento, nombre ≥ {UMBRAL_NACIMIENTO:.2f}, sin conflicto",
}
COMODINES = {"sincorreo", "notiene", "ninguno", "correo", "na", "no"}
PATRON_CORREO = re.compile(r"^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$")


def normalizar_texto(texto: str | None) -> str:
    if not texto:
        return ""
    sin_tildes = unicodedata.normalize("NFKD", texto)
    sin_tildes = "".join(c for c in sin_tildes if not unicodedata.combining(c))
    return " ".join(sin_tildes.lower().split())


def solo_digitos(texto: str | None) -> str:
    return "".join(c for c in (texto or "") if c.isdigit())


def _repetido(digitos: str) -> bool:
    return len(set(digitos[-7:])) <= 1


def normalizar_documento(texto: str | None) -> str:
    digitos = solo_digitos(texto)
    return digitos if len(digitos) >= 6 and not _repetido(digitos) else ""


def normalizar_correo(texto: str | None) -> str:
    correo = normalizar_texto(texto).replace(" ", "")
    if not PATRON_CORREO.match(correo) or correo.split("@")[0] in COMODINES:
        return ""
    return correo


def normalizar_telefono(texto: str | None) -> str:
    digitos = solo_digitos(texto)[-10:]
    return digitos if len(digitos) == 10 and not _repetido(digitos) else ""


def normalizar_nombre(texto: str | None) -> str:
    return " ".join(sorted(normalizar_texto(texto).replace("-", " ").split()))


def similitud(a: str, b: str) -> float:
    return SequenceMatcher(None, a, b).ratio()


def enmascarar(valor: str) -> str:
    if "@" in valor:
        usuario, dominio = valor.split("@", 1)
        return f"{usuario[:2]}•••@{dominio}"
    if "-" in valor:
        return "••••" + valor[4:]
    return "•" * max(len(valor) - 4, 0) + valor[-4:] if valor[:1].isdigit() else valor


@dataclass(frozen=True, slots=True)
class Cliente:
    id: str
    nombre: str
    documento: str
    correo: str
    telefono: str
    nacimiento: str


def preparar(registro: dict) -> Cliente:
    return Cliente(
        id=str(registro["id"]),
        nombre=normalizar_nombre(registro.get("nombre")),
        documento=normalizar_documento(registro.get("documento")),
        correo=normalizar_correo(registro.get("correo")),
        telefono=normalizar_telefono(registro.get("telefono")),
        nacimiento=(registro.get("nacimiento") or "").strip(),
    )


@dataclass(slots=True)
class Evidencia:
    a: str
    b: str
    regla: str
    valor: str
    puntaje: float | None = None

    def tecnica(self) -> str:
        detalle = f"{self.regla} {REGLAS[self.regla]} · clave={enmascarar(self.valor)}"
        if self.puntaje is not None:
            detalle += f" · similitud={self.puntaje:.2f}"
        return f"{self.a} ↔ {self.b}: {detalle}"

    def fila(self, lote: str = "") -> dict:
        return {
            "lote": lote,
            "version_reglas": VERSION_REGLAS,
            "registro_a": self.a,
            "registro_b": self.b,
            "regla": self.regla,
            "clave": enmascarar(self.valor),
            "similitud": None if self.puntaje is None else round(self.puntaje, 3),
            "explicacion": self.usuario(),
        }

    def usuario(self) -> str:
        motivo = {
            "R1": "tienen el mismo número de documento",
            "R2": "usan el mismo correo electrónico",
            "R3": "comparten teléfono y el nombre es casi idéntico",
            "R4": "comparten fecha de nacimiento y el nombre es casi idéntico",
        }[self.regla]
        return f"Unimos los registros {self.a} y {self.b} porque {motivo}."


class UnionFind:
    def __init__(self) -> None:
        self.padre: dict[str, str] = {}
        self.tamano: dict[str, int] = {}

    def agregar(self, x: str) -> None:
        if x not in self.padre:
            self.padre[x] = x
            self.tamano[x] = 1

    def encontrar(self, x: str) -> str:
        raiz = x
        while self.padre[raiz] != raiz:
            raiz = self.padre[raiz]
        while self.padre[x] != raiz:
            self.padre[x], x = raiz, self.padre[x]
        return raiz

    def unir(self, a: str, b: str) -> bool:
        ra, rb = self.encontrar(a), self.encontrar(b)
        if ra == rb:
            return False
        if self.tamano[ra] < self.tamano[rb]:
            ra, rb = rb, ra
        self.padre[rb] = ra
        self.tamano[ra] += self.tamano[rb]
        return True


@dataclass
class Resultado:
    uf: UnionFind
    bitacora: list[Evidencia] = field(default_factory=list)
    pares_evaluados: int = 0
    similitudes: int = 0
    pares_por_regla: Counter = field(default_factory=Counter)
    documentos: dict[str, str] = field(default_factory=dict)

    def grupos(self) -> list[list[str]]:
        por_raiz: dict[str, list[str]] = defaultdict(list)
        for x in self.uf.padre:
            por_raiz[self.uf.encontrar(x)].append(x)
        return sorted(sorted(g) for g in por_raiz.values())

    def particion(self) -> set[frozenset[str]]:
        return {frozenset(g) for g in self.grupos()}

    def en_revision(self) -> list[list[str]]:
        """Grupos unidos por encadenamiento que mezclan documentos distintos."""
        return [
            g for g in self.grupos() if len({self.documentos[x] for x in g} - {""}) > 1
        ]

    def explicar(self, id_cliente: str) -> list[Evidencia]:
        raiz = self.uf.encontrar(id_cliente)
        return [e for e in self.bitacora if self.uf.encontrar(e.a) == raiz]


def sin_conflicto(a: Cliente, b: Cliente, regla: str) -> bool:
    if a.documento and b.documento and a.documento != b.documento:
        return False
    fechas_distintas = a.nacimiento and b.nacimiento and a.nacimiento != b.nacimiento
    return not (regla == "R3" and fechas_distintas)


def _evaluar_par(
    a: Cliente, b: Cliente, sim: float | None
) -> tuple[Evidencia | None, bool]:
    calculada = False
    if a.documento and a.documento == b.documento:
        return Evidencia(a.id, b.id, "R1", a.documento), calculada
    if a.correo and a.correo == b.correo:
        return Evidencia(a.id, b.id, "R2", a.correo), calculada
    for regla, clave_a, clave_b, umbral in (
        ("R3", a.telefono, b.telefono, UMBRAL_TELEFONO),
        ("R4", a.nacimiento, b.nacimiento, UMBRAL_NACIMIENTO),
    ):
        if clave_a and clave_a == clave_b and sin_conflicto(a, b, regla):
            if sim is None:
                sim, calculada = similitud(a.nombre, b.nombre), True
            if sim >= umbral:
                return Evidencia(a.id, b.id, regla, clave_a, sim), calculada
    return None, calculada


def deduplicar_todos_los_pares(
    registros: list[dict], cortocircuito: bool = False
) -> Resultado:
    """Proceso actual: compara cada registro con todos los demás, O(n²)."""
    clientes = [preparar(r) for r in registros]
    res = Resultado(UnionFind())
    for c in clientes:
        res.uf.agregar(c.id)
        res.documentos[c.id] = c.documento
    for i, a in enumerate(clientes):
        for b in clientes[i + 1 :]:
            res.pares_evaluados += 1
            sim = None
            if not cortocircuito:
                sim = similitud(a.nombre, b.nombre)
                res.similitudes += 1
            evidencia, calculada = _evaluar_par(a, b, sim)
            res.similitudes += calculada
            if evidencia and res.uf.unir(a.id, b.id):
                res.bitacora.append(evidencia)
    return res


class IndiceClientes:
    """Índices hash por clave: cada registro solo se compara con su bloque."""

    def __init__(self) -> None:
        self.res = Resultado(UnionFind())
        self.bloques: dict[str, dict[str, list[Cliente]]] = {
            r: defaultdict(list) for r in REGLAS
        }

    def agregar(self, registro: dict) -> None:
        c = preparar(registro)
        res = self.res
        res.uf.agregar(c.id)
        res.documentos[c.id] = c.documento
        claves = {
            "R1": c.documento,
            "R2": c.correo,
            "R3": c.telefono,
            "R4": c.nacimiento,
        }
        for regla, clave in claves.items():
            if not clave:
                continue
            bloque = self.bloques[regla][clave]
            if regla in ("R1", "R2"):
                if bloque:
                    res.pares_evaluados += 1
                    res.pares_por_regla[regla] += 1
                    if res.uf.unir(bloque[0].id, c.id):
                        res.bitacora.append(Evidencia(bloque[0].id, c.id, regla, clave))
            else:
                umbral = UMBRAL_TELEFONO if regla == "R3" else UMBRAL_NACIMIENTO
                for otro in bloque:
                    res.pares_evaluados += 1
                    res.pares_por_regla[regla] += 1
                    if res.uf.encontrar(otro.id) == res.uf.encontrar(c.id):
                        continue
                    if not sin_conflicto(otro, c, regla):
                        continue
                    sim = similitud(otro.nombre, c.nombre)
                    res.similitudes += 1
                    if sim >= umbral and res.uf.unir(otro.id, c.id):
                        res.bitacora.append(Evidencia(otro.id, c.id, regla, clave, sim))
            bloque.append(c)

    def agregar_lote(self, registros: list[dict]) -> Resultado:
        for r in registros:
            self.agregar(r)
        return self.res


def deduplicar_por_bloques(registros: list[dict]) -> Resultado:
    return IndiceClientes().agregar_lote(registros)


def calidad(resultado: Resultado, entidad: dict[str, str]) -> dict[str, float]:
    """Precisión y exhaustividad por pares frente a la entidad real conocida."""

    def pares(conteos) -> int:
        return sum(k * (k - 1) // 2 for k in conteos)

    reales: dict[str, int] = defaultdict(int)
    cruce: dict[tuple[str, str], int] = defaultdict(int)
    tamanos: list[int] = []
    for grupo in resultado.grupos():
        tamanos.append(len(grupo))
        for x in grupo:
            cruce[(grupo[0], entidad[x])] += 1
    for x in entidad.values():
        reales[x] += 1
    aciertos = pares(cruce.values())
    predichos = pares(tamanos)
    verdaderos = pares(reales.values())
    return {
        "precision": aciertos / predichos if predichos else 1.0,
        "exhaustividad": aciertos / verdaderos if verdaderos else 1.0,
        "pares_predichos": predichos,
        "pares_reales": verdaderos,
    }
