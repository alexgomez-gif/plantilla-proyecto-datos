from dataclasses import asdict

import pandas as pd

from proyecto.datos_sinteticos import generar_clientes
from proyecto.db import conectar, consultar
from proyecto.deduplicacion import deduplicar_por_bloques, preparar


def test_sql_cuenta_los_mismos_pares_que_python():
    regs = generar_clientes(3_000, semilla=7)
    con = conectar(":memory:")
    con.register("clientes", pd.DataFrame([asdict(preparar(r)) for r in regs]))
    sql = consultar(con, "pares_candidatos.sql").set_index("regla")
    python = deduplicar_por_bloques(regs).pares_por_regla
    for regla in ("R3", "R4"):
        assert sql.loc[regla, "pares_candidatos"] == python[regla]
