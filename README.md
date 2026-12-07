# Sistema de Ventas UI

Aplicación web tipo Single Page Application (SPA) desarrollada con Angular 22 para la gestión operativa de puntos de venta (POS), control de inventario y emisión de comprobantes electrónicos en entornos multitienda.

**Aplicación en producción:** [https://sistema-ventas-ui.pages.dev](https://sistema-ventas-ui.pages.dev)

---

## Características Principales

* **Punto de Venta (POS) Reactivo:**
  * Catálogo inicial de productos de mayor rotación y buscador reactivo con retraso controlado (*debounce* de 300 ms) y soporte para lector de código de barras.
  * Carrito de compras en tiempo real con validación de stock disponible, cálculo automático de subtotales, selección de método de pago (Efectivo, Yape/Plin, Tarjeta) y generación de cabecera `X-Idempotency-Key` para evitar duplicidad en transacciones.
  * Selector dinámico de comprobante (**Nota de Venta**, **Boleta** o **Factura**) gobernado por el indicador `facturacionActiva` de cada sucursal.
* **Impresión Térmica Dual (80 mm):**
  * Descarga e impresión directa del PDF oficial con código QR emitido mediante el proveedor de facturación electrónica (SUNAT).
  * Componente dedicado (`<app-ticket-interno>`) con reglas `@media print` para emitir notas de venta internas en ticketeras de 80 mm sin depender de servicios externos.
* **Historial de Ventas y Auditoría SUNAT:**
  * Vista de tarjetas expandibles con paginación y filtros combinados por rango de fechas, tipo de comprobante, método de pago y cajero.
  * Seguimiento del estado tributario (`ACEPTADO`, `PENDIENTE`, `RECHAZADO`) con opción de reenvío manual para comprobantes pendientes.
* **Gestión de Inventario y Personal:**
  * Módulo de productos con edición en línea (*inline editing*) de precios y stock, creación con reactivación automática de registros inactivos y filtros combinados por categoría y nivel de existencias.
  * Administración de usuarios por sucursal con control de acceso basado en roles (`ADMIN` y `CAJERO`) mediante guardias de ruta (*Route Guards*).

---

## Stack Tecnológico

* **Framework:** Angular 22 (Arquitectura *Standalone Components* y nuevo control de flujo `@if`, `@for`)
* **Lenguaje:** TypeScript
* **Gestión de Estado y Reactividad:** Angular Signals (`signal`, `computed`), RxJS
* **Comunicación HTTP:** `HttpClient` con interceptores funcionales para inyección automática de JWT y manejo de sesión expirada
* **Enrutamiento y Seguridad:** Angular Router con guardias funcionales (`CanActivateFn`)
* **Estilos:** CSS modular responsivo + hojas de estilo de impresión (`@media print`)
* **Despliegue:** Cloudflare Pages

---

## Estructura del Proyecto

```text
src/
├── app/
│   ├── components/          # Vistas y componentes de UI (login, home, productos, carrito, inventario, ventas-realizadas, usuarios, ticket-interno, shared)
│   ├── guards/              # Protección de rutas por autenticación y rol (authGuard)
│   ├── interceptors/        # Interceptor HTTP para adjuntar token JWT y gestionar expiración de sesión
│   ├── services/            # Servicios HTTP y gestión de estado global con Signals (auth, tienda, producto, carrito, venta, usuario, toast)
│   ├── app.config.ts        # Configuración global de proveedores (Router, HttpClient, interceptores)
│   └── app.routes.ts        # Definición de rutas y control de acceso
└── environments/
    ├── environment.ts             # Configuración de producción (URL del API en la nube)
    └── environment.development.ts # Configuración de desarrollo local (http://localhost:8080)
```

---

## Requisitos previos

* Node.js 20+ (LTS)
* npm 10+
* Angular CLI 22+ (npm install -g @angular/cli)

## Instalación
Clonar el repositorio e instalar dependencias:

```text
git clone [https://github.com/Bruce1302/sistema-ventas-ui.git](https://github.com/Bruce1302/sistema-ventas-ui.git)
```
```text
cd sistema-ventas-ui
```
```text
npm install
```
Configurar la URL del backend:
Verifica que src/environments/environment.development.ts apunte a tu instancia local de Spring Boot:
```text
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
```

Levantar el servidor de desarrollo:
```text
ng serve -o
```
La aplicación estará disponible en http://localhost:4200

---

## Proyectos Relacionados
Backend API (Spring Boot): [sistema-ventas-api](https://www.google.com/search?q=https://github.com/Bruce1302/sistema-ventas-api)
