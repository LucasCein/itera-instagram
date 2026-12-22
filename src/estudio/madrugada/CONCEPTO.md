# «03:12 · Madrugada» — concepto y storyboard (sin producir; traspasado al hilo de la vidriera)

Rehacer «03:12» (automatización de pedidos) con el estándar: depósito/oficina real de una distribuidora,
modelado en Blender, de noche. Nadie en cuadro: las cosas pasan solas. Voz ya generada: locucion/tres.json
(public/locucion/tres/t1–t4; tiempos: t1@0.4, t2@3.6, t3@9.4, t4@13.9; total ~19 s).

| Plano | Tiempo | Tamaño · lente | Movimiento | Qué pasa | Transición |
|---|---|---|---|---|---|
| 1 | 0–2.0 | general · 24→28 mm f/4 | grúa baja de estanterías al escritorio | oficina dormida, luna fría por la ventana, reloj de pared 3:12, notebook entreabierta brilla | el brillo de la pantalla |
| 2 | 2.0–3.5 | detalle · 70 mm f/2.4 | dolly in | notificación «Nuevo pedido #2048» en el sistema (MadPantalla) | el blanco de la UI → LED de la impresora |
| 3 | 3.5–4.65 | macro rasante · 85 mm f/2 | deslizamiento | sale la factura impresa (MadFactura) hacia el lente | el papel tapa el cuadro |
| 4 | 4.65–6.0 | medio · 50 mm f/2.8 | dolly lateral por estantería metálica, rack focus | cajas de cartón; etiqueta e-ink cambia 340→328 (MadEtiqueta) | barrido por un parante |
| 5 | 6.0–7.6 | detalle bajo · 60 mm f/2.4 | travelling sobre el teclado | chat al cliente enviado ✓✓ (MadPantalla modo chat) | la luz de la pantalla |
| 6 | 7.6–9.2 | medio 3/4 · 40 mm f/3.2 | dolly in | mesa de embalaje: impresora de rótulos saca el rótulo (MadRotulo), caja cerrada con cinta | — |
| 7 | 9.2–13.6 | general · 28 mm f/4 | grúa hacia atrás, silla vacía | «Y nadie movió un dedo»; la luz pasa de luna a amanecer y el reloj corre 3:12→9:00 | la luz cuenta el tiempo |
| 8 | 13.6–19 | medio · 45 mm f/2.8 | dolly in | mañana: mate y termo, cajas listas, notebook con el resumen (modo resumen); cierre Ítera «Automatización de procesos» | — |

Texturas (datos demo): src/estudio/madrugada/Texturas.tsx → MadPantalla, MadFactura, MadEtiqueta, MadRotulo, MadReloj.
