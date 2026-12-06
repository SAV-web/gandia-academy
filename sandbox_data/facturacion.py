# =====================================================
# MÓDULO: facturacion.py
# -----------------------------------------------------
# Este archivo actúa como un módulo independiente que contiene
# funciones financieras de cálculo de precios y facturas.
# =====================================================

def calcular_precio_final(precio_base, descuento=0.0, iva=0.21):
    """
    Calcula el precio final de un producto aplicando un descuento
    y añadiendo el tipo de IVA especificado.
    """
    # 1. Aplicar descuento sobre el precio base
    precio_con_descuento = precio_base * (1.0 - descuento)
    
    # 2. Aplicar el IVA correspondiente (1 + iva)
    precio_final = precio_con_descuento * (1.0 + iva)
    
    return round(precio_final, 2) # Redondear el resultado a 2 decimales

# Prueba autónoma si el archivo se ejecuta directamente (Módulo híbrido/ejecutable)
if __name__ == "__main__":
    print("--- Ejecutando pruebas autónomas de facturacion.py ---")
    # Prueba 1: 100€ base, sin descuento, con 21% IVA -> debe salir 121.00€
    prueba1 = calcular_precio_final(100.0)
    print(f"Prueba 1 (100€ base, sin desc, 21% IVA): {prueba1}€ | ¿Correcto?: {prueba1 == 121.0}")
    
    # Prueba 2: 100€ base, con 10% descuento, con 21% IVA -> 90 * 1.21 = 108.90€
    prueba2 = calcular_precio_final(100.0, descuento=0.10)
    print(f"Prueba 2 (100€ base, 10% desc, 21% IVA): {prueba2}€ | ¿Correcto?: {prueba2 == 108.9}")
