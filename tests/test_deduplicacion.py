import pytest

from proyecto.datos_sinteticos import generar_clientes
from proyecto.deduplicacion import (
    IndiceClientes,
    calidad,
    deduplicar_por_bloques,
    deduplicar_todos_los_pares,
    enmascarar,
    normalizar_correo,
    normalizar_documento,
    normalizar_nombre,
    normalizar_telefono,
)


def cliente(id_, nombre, documento="", correo="", telefono="", nacimiento=""):
    return {
        "id": id_,
        "nombre": nombre,
        "documento": documento,
        "correo": correo,
        "telefono": telefono,
        "nacimiento": nacimiento,
    }


@pytest.mark.parametrize(
    ("funcion", "entrada", "esperado"),
    [
        (normalizar_telefono, "+57 310 555 0101", "3105550101"),
        (normalizar_telefono, "3000000000", ""),
        (normalizar_documento, "1.085.123.456", "1085123456"),
        (normalizar_documento, "11111111", ""),
        (normalizar_correo, " Ana.Diaz@Gmail.com ", "ana.diaz@gmail.com"),
        (normalizar_correo, "sincorreo@gmail.com", ""),
        (normalizar_correo, "@gmail.com", ""),
        (normalizar_nombre, "PÉREZ  Gómez, Ana", "ana gomez, perez"),
    ],
)
def test_normalizacion(funcion, entrada, esperado):
    assert funcion(entrada) == esperado


def test_reglas_y_vetos():
    regs = [
        cliente("a", "Ana María Díaz", documento="52.111.222", telefono="3105550101"),
        cliente("b", "ANA MARIA DIAZ", documento="52111222"),
        cliente("c", "Diaz Ana Maria", telefono="+57 310 555 0101"),
        cliente("d", "Ana Mario Díaz", documento="79999888", telefono="3105550101"),
    ]
    res = deduplicar_por_bloques(regs[:3] + [regs[3] | {"telefono": ""}])
    assert res.particion() == {frozenset("abc"), frozenset("d")}
    assert {e.regla for e in res.explicar("a")} == {"R1", "R3"}
    assert res.en_revision() == []


def test_encadenamiento_queda_en_revision():
    regs = [
        cliente("a", "Ana María Díaz", documento="52111222", telefono="3105550101"),
        cliente("c", "Diaz Ana Maria", telefono="3105550101"),
        cliente("d", "Ana Mario Díaz", documento="79999888", telefono="3105550101"),
    ]
    res = deduplicar_por_bloques(regs)
    assert ("a", "d", "R3") not in {(e.a, e.b, e.regla) for e in res.bitacora}
    assert res.en_revision() == [["a", "c", "d"]]


@pytest.mark.parametrize("cortocircuito", [False, True])
def test_bloques_equivalen_a_todos_los_pares(cortocircuito):
    regs = generar_clientes(300, semilla=3)
    base = deduplicar_todos_los_pares(regs, cortocircuito=cortocircuito)
    bloques = deduplicar_por_bloques(regs)
    assert base.particion() == bloques.particion()
    assert bloques.pares_evaluados < base.pares_evaluados / 50


def test_incremental_equivale_a_reprocesar():
    regs = generar_clientes(2_000, semilla=5)
    indice = IndiceClientes()
    indice.agregar_lote(regs[:1_800])
    indice.agregar_lote(regs[1_800:])
    assert indice.res.particion() == deduplicar_por_bloques(regs).particion()


def test_calidad_sobre_datos_sinteticos():
    regs = generar_clientes(5_000)
    q = calidad(deduplicar_por_bloques(regs), {r["id"]: r["entidad"] for r in regs})
    assert q["precision"] > 0.98
    assert q["exhaustividad"] > 0.90


def test_bitacora_explica_y_enmascara():
    res = deduplicar_por_bloques(
        [
            cliente("a", "Luis Paz", correo="luis@x.co"),
            cliente("b", "Luis Paz", correo="LUIS@x.co"),
        ]
    )
    (evidencia,) = res.bitacora
    assert evidencia.regla == "R2"
    assert "mismo correo" in evidencia.usuario()
    assert evidencia.fila()["clave"] == "lu•••@x.co"
    assert enmascarar("1085123456") == "••••••3456"
