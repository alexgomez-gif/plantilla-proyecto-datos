"""Mediciones de la propuesta ACT12. Uso: python -m proyecto.medicion [--millon]"""

import json
import sys
import time
import tracemalloc
from collections import Counter
from dataclasses import asdict

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import pandas as pd  # noqa: E402

from proyecto.config import FIGURES_DIR, REPORTS_DIR  # noqa: E402
from proyecto.datos_sinteticos import generar_clientes  # noqa: E402
from proyecto.db import conectar, consultar  # noqa: E402
from proyecto.deduplicacion import (  # noqa: E402
    REGLAS,
    VERSION_REGLAS,
    IndiceClientes,
    calidad,
    deduplicar_por_bloques,
    deduplicar_todos_los_pares,
    preparar,
    solo_digitos,
)

N_BASE = 120_000
NUEVOS_POR_DIA = 1_500


def cronometrar(funcion, *args, **kwargs):
    inicio = time.perf_counter()
    resultado = funcion(*args, **kwargs)
    return resultado, time.perf_counter() - inicio


def entidades(registros):
    return {r["id"]: r["entidad"] for r in registros}


def comparar_linea_base(tamanos=(250, 500, 1_000, 1_500)):
    filas = []
    for n in tamanos:
        regs = generar_clientes(n)
        base, t_base = cronometrar(deduplicar_todos_los_pares, regs)
        corto, t_corto = cronometrar(
            deduplicar_todos_los_pares, regs, cortocircuito=True
        )
        bloq, t_bloq = cronometrar(deduplicar_por_bloques, regs)
        filas.append(
            {
                "n": n,
                "base_s": t_base,
                "base_pares": base.pares_evaluados,
                "base_similitudes": base.similitudes,
                "corto_s": t_corto,
                "corto_pares": corto.pares_evaluados,
                "corto_similitudes": corto.similitudes,
                "bloques_s": t_bloq,
                "bloques_pares": bloq.pares_evaluados,
                "bloques_similitudes": bloq.similitudes,
                "misma_particion": base.particion()
                == corto.particion()
                == bloq.particion(),
            }
        )
        print(f"línea base n={n}: {t_base:.2f}s · {t_corto:.2f}s · {t_bloq:.3f}s")
    return filas


def medir_escala(tamanos=(5_000, 15_000, 30_000, 60_000, N_BASE, 240_000)):
    filas = []
    for n in tamanos:
        regs = generar_clientes(n)
        res, t = cronometrar(deduplicar_por_bloques, regs)
        q = calidad(res, entidades(regs))
        grupos = len(res.grupos())
        filas.append(
            {
                "n": n,
                "segundos": t,
                "pares_todos": n * (n - 1) // 2,
                "pares_evaluados": res.pares_evaluados,
                "similitudes": res.similitudes,
                "grupos": grupos,
                "duplicados_unidos": n - grupos,
                "precision": q["precision"],
                "exhaustividad": q["exhaustividad"],
            }
        )
        print(f"escala n={n}: {t:.2f}s · {res.pares_evaluados:,} pares")
    return filas


def extrapolar(linea_base, n=N_BASE):
    ultima = linea_base[-1]
    us_base = ultima["base_s"] / ultima["base_pares"] * 1e6
    us_corto = ultima["corto_s"] / ultima["corto_pares"] * 1e6
    pares = n * (n - 1) // 2
    return {
        "n": n,
        "pares": pares,
        "us_por_par_base": us_base,
        "us_por_par_corto": us_corto,
        "horas_base": pares * us_base / 1e6 / 3600,
        "horas_corto": pares * us_corto / 1e6 / 3600,
    }


def medir_incremental(n=N_BASE, nuevos=NUEVOS_POR_DIA):
    regs = generar_clientes(n)
    indice = IndiceClientes()
    indice.agregar_lote(regs[:-nuevos])
    _, t_inc = cronometrar(indice.agregar_lote, regs[-nuevos:])
    completo, t_total = cronometrar(deduplicar_por_bloques, regs)
    return {
        "base": n - nuevos,
        "nuevos": nuevos,
        "incremental_s": t_inc,
        "reproceso_s": t_total,
        "misma_particion": indice.res.particion() == completo.particion(),
        "us_por_registro_nuevo": t_inc / nuevos * 1e6,
    }


def medir_memoria(n=N_BASE):
    regs = generar_clientes(n)
    tracemalloc.start()
    deduplicar_por_bloques(regs)
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return {"n": n, "pico_mb": pico / 2**20, "bytes_por_registro": pico / n}


def bloques_sql(regs):
    con = conectar(":memory:")
    con.register("clientes", pd.DataFrame([asdict(preparar(r)) for r in regs]))
    return consultar(con, "pares_candidatos.sql")


def comodines(regs):
    crudos = Counter(solo_digitos(r["telefono"])[-10:] for r in regs if r["telefono"])
    clave, k = crudos.most_common(1)[0]
    return {"telefono": clave, "registros": k, "pares_evitados": k * (k - 1) // 2}


def revision(res, ent):
    grupos = res.en_revision()
    return {
        "grupos": len(grupos),
        "registros": sum(map(len, grupos)),
        "mezclas_reales": sum(1 for g in grupos if len({ent[x] for x in g}) > 1),
        "total_grupos": len(res.grupos()),
    }


def ejemplo_explicado(res):
    for grupo in res.grupos():
        evidencias = res.explicar(grupo[0])
        if len(grupo) >= 3 and len({e.regla for e in evidencias}) >= 2:
            return {
                "grupo": grupo,
                "tecnica": [e.tecnica() for e in evidencias],
                "usuario": [e.usuario() for e in evidencias],
                "auditoria": [e.fila("2026-12-08") for e in evidencias],
            }
    return {}


def figura(linea_base, escala, extrap):
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9})
    rojo, ambar, azul = "#c2410c", "#d97706", "#1d4ed8"
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(7.2, 3.1), dpi=200)
    ns = [f["n"] for f in escala]
    a1.loglog(ns, [f["pares_todos"] for f in escala], "-", color=rojo, lw=2.2)
    a1.loglog(
        ns, [f["pares_evaluados"] for f in escala], "-o", color=azul, lw=2.2, ms=4
    )
    a1.text(5.5e3, 1e10, "todos los pares: n(n−1)/2", color=rojo)
    a1.text(2e4, 4.5e3, "por bloques (medido)", color=azul)
    a1.set_title("Pares comparados", loc="left", fontweight="bold")
    a1.set_xlabel("registros (n)")
    nb = [f["n"] for f in linea_base]
    a2.loglog(
        nb,
        [f["base_s"] for f in linea_base],
        "o-",
        color=rojo,
        lw=2,
        ms=4,
        label="similitud en cada par",
    )
    a2.loglog(
        nb,
        [f["corto_s"] for f in linea_base],
        "s-",
        color=ambar,
        lw=2,
        ms=4,
        label="con cortocircuito",
    )
    azules = nb + ns
    tiempos = [f["bloques_s"] for f in linea_base] + [f["segundos"] for f in escala]
    a2.loglog(
        azules, tiempos, "o-", color=azul, lw=2.2, ms=4, label="índice de bloqueo"
    )
    n_fin = extrap["n"]
    for clave, color in (("base", rojo), ("corto", ambar)):
        a2.loglog(
            [nb[-1], n_fin],
            [linea_base[-1][f"{clave}_s"], extrap[f"horas_{clave}"] * 3600],
            ":",
            color=color,
        )
    t_bloques = next(f["segundos"] for f in escala if f["n"] == n_fin)
    a2.text(
        n_fin * 0.8,
        extrap["horas_base"] * 3600,
        f"≈{extrap['horas_base']:.0f} h",
        ha="right",
        va="center",
        color=rojo,
    )
    a2.text(
        n_fin * 0.8,
        extrap["horas_corto"] * 3600,
        f"≈{extrap['horas_corto'] * 60:.0f} min",
        ha="right",
        va="center",
        color=ambar,
    )
    a2.text(
        n_fin * 0.8,
        t_bloques * 3,
        f"{t_bloques:.1f} s".replace(".", ","),
        ha="right",
        color=azul,
    )
    a2.legend(frameon=False, fontsize=7.5, loc="upper left")
    a2.set_ylim(1e-3, 1e6)
    a2.set_title("Segundos por lote completo", loc="left", fontweight="bold")
    a2.set_xlabel("registros (n) · punteado = extrapolado")
    for eje in (a1, a2):
        eje.spines[["top", "right"]].set_visible(False)
        eje.grid(True, which="major", color="#e5e7eb", lw=0.6)
    fig.tight_layout()
    FIGURES_DIR.mkdir(parents=True, exist_ok=True)
    ruta = FIGURES_DIR / "escalabilidad.png"
    fig.savefig(ruta)
    return ruta


def medir_millon(n=1_000_000):
    """Punto de un millón (unos 2 min y 1,5 GB de RAM); se guarda aparte."""
    regs = generar_clientes(n)
    res, t = cronometrar(deduplicar_por_bloques, regs)
    fila = {"n": n, "segundos": t, "pares_evaluados": res.pares_evaluados}
    fila |= {"similitudes": res.similitudes}
    fila |= {"pares_por_regla": dict(res.pares_por_regla)}
    fila |= calidad(res, entidades(regs))
    REPORTS_DIR.mkdir(exist_ok=True)
    (REPORTS_DIR / "medicion_millon.json").write_text(json.dumps(fila, indent=1))
    return fila


def main():
    if "--millon" in sys.argv:
        print(medir_millon())
        return
    linea_base = comparar_linea_base()
    escala = medir_escala()
    extrap = extrapolar(linea_base)
    incremental = medir_incremental()
    memoria = medir_memoria()
    regs = generar_clientes(N_BASE)
    res = deduplicar_por_bloques(regs)
    sql = bloques_sql(regs)
    reglas = Counter(e.regla for e in res.bitacora)
    ent = entidades(regs)
    falsos = Counter(e.regla for e in res.bitacora if ent[e.a] != ent[e.b])
    salida = {
        "version_reglas": VERSION_REGLAS,
        "reglas": REGLAS,
        "linea_base": linea_base,
        "escala": escala,
        "extrapolacion": extrap,
        "incremental": incremental,
        "memoria": memoria,
        "bloques": sql.to_dict(orient="records"),
        "uniones_por_regla": dict(sorted(reglas.items())),
        "uniones_falsas_por_regla": dict(sorted(falsos.items())),
        "comodin": comodines(regs),
        "revision": revision(res, ent),
        "ejemplo": ejemplo_explicado(res),
    }
    REPORTS_DIR.mkdir(exist_ok=True)
    (REPORTS_DIR / "mediciones.json").write_text(
        json.dumps(salida, ensure_ascii=False, indent=1, default=int), encoding="utf-8"
    )
    pd.DataFrame(escala).to_csv(REPORTS_DIR / "mediciones_escala.csv", index=False)
    pd.DataFrame(linea_base).to_csv(
        REPORTS_DIR / "mediciones_linea_base.csv", index=False
    )
    pd.DataFrame([e.fila("2026-12-08") for e in res.bitacora[:200]]).to_csv(
        REPORTS_DIR / "bitacora_muestra.csv", index=False
    )
    print("figura:", figura(linea_base, escala, extrap))
    print(
        json.dumps(
            {k: salida[k] for k in ("extrapolacion", "incremental", "memoria")},
            indent=1,
        )
    )


if __name__ == "__main__":
    main()
