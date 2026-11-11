"""
Configuración global de tests - Sumac Sonqo

Aísla la base de datos de PRUEBAS de la base de datos de DESARROLLO.

Los archivos test_*.py usan el engine global de app.database, que por defecto
apunta a sumac_sonqo.db. Sin este archivo, cada corrida de pytest borraba las
tablas de la BD de desarrollo (drop_all en los fixtures) y la dejaba vacía.

Al fijar DATABASE_URL ANTES de que se importe cualquier módulo de la app,
el engine de los tests apunta a test_sumac_sonqo.db y la BD local queda
intacta.
"""

import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_sumac_sonqo.db")
