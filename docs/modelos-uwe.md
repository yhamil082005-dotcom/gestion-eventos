# Modelos UWE – EventosBo
Autor: **Yhamil William Nina Calani**

## Modelo navegacional
```mermaid
flowchart LR
  A[Inicio] --> B[Catálogo de Eventos]
  B --> C[Detalle del Evento]
  C --> D[Compra de Entradas]
  D --> E[Mis Entradas]
  A --> F[Panel Organizador]
  E --> A
```

## Modelo de proceso: compra de entradas, pago y QR
```mermaid
flowchart TD
  S((Inicio)) --> A[Buscar evento]
  A --> B[Seleccionar entradas]
  B --> C{¿Hay disponibles?}
  C -- No --> M[Mostrar mensaje] --> A
  C -- Sí --> D[Iniciar sesión]
  D --> E[Registrar compra]
  E --> F[Realizar pago]
  F --> G{¿Pago aprobado?}
  G -- No --> H[Mostrar error] --> F
  G -- Sí --> I[Generar código QR]
  I --> J[Mostrar entradas]
  J --> Z((Fin))
```

## Modelo de proceso: control de acceso
```mermaid
flowchart TD
  S((Inicio)) --> A[Escanear QR]
  A --> B{¿QR válido?}
  B -- No --> C[Rechazar acceso]
  B -- Sí --> D[Permitir ingreso]
  C --> E[Registrar acceso]
  D --> E
  E --> F[Generar reporte de asistencia]
  F --> Z((Fin))
```
