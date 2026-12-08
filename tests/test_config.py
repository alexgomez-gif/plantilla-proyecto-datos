from proyecto.config import RAIZ, leer_sql


def test_raiz_contiene_pyproject():
    assert (RAIZ / "pyproject.toml").exists()


def test_leer_sql():
    assert "GROUP BY" in leer_sql("pares_candidatos.sql").upper()
