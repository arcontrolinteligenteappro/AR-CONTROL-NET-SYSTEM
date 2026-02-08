# AR Control Net System

**AR Control Net System** es una aplicación web progresiva (PWA) diseñada para la gestión integral de proveedores de servicios de internet (ISP/WISP). Ofrece una solución completa para administrar clientes, facturación, tickets de soporte, operaciones de red y finanzas, con un enfoque en arquitecturas que utilizan Starlink, MikroTik y Ubiquiti.

 <!-- Placeholder: Se recomienda reemplazar con una captura de pantalla real de la aplicación -->

## Tabla de Contenidos

1.  [Instalación (Plataforma Web)](#1-instalación-plataforma-web)
2.  [Instalación (Plataforma Android - Conceptual)](#2-instalación-plataforma-android---conceptual)
3.  [Manual de Uso por Módulo](#3-manual-de-uso-por-módulo)
    *   [Dashboard](#dashboard)
    *   [Clientes](#clientes)
    *   [Ventas (POS)](#ventas-pos)
    *   [Operaciones](#operaciones)
    *   [Finanzas](#finanzas)
    *   [Ajustes](#ajustes)
    *   [Registros del Sistema](#registros-del-sistema)
4.  [Guía de Integración Real (Backend)](#4-guía-de-integración-real-backend---crítico)
5.  [Checklist de Funcionamiento (QA)](#5-checklist-de-funcionamiento-qa)
6.  [Diseño de Icono y Splash Screen](#6-diseño-de-icono-y-splash-screen)

---

## 1. Instalación (Plataforma Web)

La aplicación está diseñada para funcionar como una PWA sin un backend complejo en su estado actual (simulado).

### Prerrequisitos

*   Un navegador web moderno (Chrome, Firefox, Edge).
*   [Node.js](https://nodejs.org/) para disponer del comando `npx` (utilizado para el servidor de desarrollo).

### Dependencias

Las dependencias de frontend (React, jsPDF, etc.) se cargan dinámicamente a través de un `importmap` desde `esm.sh`. No es necesario ejecutar `npm install` para las dependencias del cliente.

### Variables de Entorno

Para que las funcionalidades de Inteligencia Artificial (Asistente de Operaciones) funcionen, es **obligatorio** que el entorno de ejecución provea una variable de entorno:

*   `API_KEY`: Tu clave de API de Google Gemini.

En un entorno real, esta clave **no debe** estar en el código del frontend. Debe ser gestionada por el servidor que aloja la aplicación.

### Ejecutar en Desarrollo

Como no hay un proceso de `build` complejo, puedes servir los archivos estáticos con cualquier servidor web. La forma más sencilla es usar `serve`:

```bash
# Instalar serve globalmente (solo una vez)
npm install -g serve

# Desde la raíz del proyecto, iniciar el servidor
serve -s .
```

O usando `npx` sin instalación global:

```bash
# Desde la raíz del proyecto
npx serve -s .
```

La aplicación estará disponible en `http://localhost:3000`.

### Build para Producción

En su estado actual, el "build" consiste en los archivos estáticos (`index.html`, `index.tsx`, etc.). Para un despliegue en producción, simplemente se deben subir estos archivos a un servicio de hosting estático (como Vercel, Netlify, AWS S3, o un servidor propio con Nginx/Apache).

---

## 2. Instalación (Plataforma Android - Conceptual)

Para convertir la PWA en una aplicación Android nativa, se recomienda usar un wrapper como [Capacitor](https://capacitorjs.com/).

### Pasos Conceptuales

1.  **Inicializar Capacitor**: En el directorio del proyecto, se ejecutarían los comandos para añadir Capacitor y la plataforma Android.
2.  **Configurar `capacitor.config.ts`**: Se definiría el `appId`, `appName` y `webDir` (directorio de los archivos estáticos).
3.  **Añadir Plugins Nativos**:
    *   **Compartir**: `@capacitor/share` para la función de compartir comprobantes.
    *   **Cámara**: `@capacitor/camera` para subir documentos firmados.
    *   **Impresora Térmica**: Un plugin de terceros (ej. `cordova-plugin-brother-label-printer` o uno genérico para Bluetooth) para la impresión de tickets de 58mm.

### Permisos Necesarios (`AndroidManifest.xml`)

La aplicación requerirá los siguientes permisos:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
```

### Pruebas Reales en Android

*   **Impresión de Tickets**: La función de impresión nativa debe conectarse a una impresora térmica de 58mm vía Bluetooth. El código debe enviar comandos ESC/POS o texto plano, dependiendo del plugin.
*   **Compartir PDF**: El sistema generará el comprobante como PDF (usando jsPDF) o como texto plano, y lo pasará al plugin `@capacitor/share` para abrir el diálogo nativo de Android.

---

## 3. Manual de Uso por Módulo

### Dashboard

*   **Función**: Pantalla principal que ofrece una vista general del estado del sistema.
*   **Características**:
    *   **Estado del Sistema**: Indicadores visuales (Conectado, Error, etc.) para los componentes clave de la red (Starlink, MikroTik, Ubiquiti).
    *   **Métricas Principales**: Contadores de clientes activos, suspendidos, reportes abiertos y contratos por vencer.
    *   **Acciones Rápidas**:
        *   **Probar Conexión Ahora**: Ejecuta un diagnóstico manual completo del ecosistema de red.
        *   **Procesar Vencimientos**: Suspende automáticamente a todos los clientes cuya fecha de corte ha pasado.
    *   **Accesos Rápidos**: Enlaces directos a los módulos más importantes.

### Clientes

*   **Función**: Gestión completa del ciclo de vida de los clientes.
*   **Características**:
    *   **Vista Dual**: Cambia entre una vista de "tarjetas" (compacta) ideal para tablets y una vista de "lista" (detallada) para escritorio.
    *   **Búsqueda y Filtros**: Busca por cualquier campo del cliente y filtra por estado (Todos, Activos, Por Vencer, Vencidos, Suspendidos).
    *   **CRUD**: Crea, edita y elimina clientes.
    *   **Acciones Directas**: Desde la lista puedes suspender/reactivar servicios y registrar pagos.
    *   **Detalle de Cliente**: Al seleccionar un cliente, se accede a una vista con pestañas:
        *   **Monitoreo**: Datos en tiempo real (simulados) del estado de conexión del cliente.
        *   **Seguimiento**: Historial completo de eventos, creación de notas y tickets.
        *   **Información**: Datos de contacto y contractuales.
        *   **Equipos y Documentos**: Gestiona los equipos asignados y sube documentos.
        *   **Control**: Ajusta límites de velocidad y datos (simulado).

### Ventas (POS)

*   **Función**: Punto de venta unificado para registrar pagos de mensualidades y vender fichas de internet por tiempo.
*   **Características**:
    *   **Pagos de Clientes**: Selecciona un cliente de la lista para abrir el modal de registro de pago.
    *   **Vender Fichas**: Selecciona un plan por tiempo (ej. 1 Hora, 1 Día) para generar un ticket con usuario y contraseña únicos.
    *   **Comprobantes**: Ambas acciones generan un comprobante imprimible y compartible.

### Operaciones

*   **Función**: Central para el monitoreo y gestión técnica de la red.
*   **Características**:
    *   **Fichas Activas**: Visualiza todas las fichas de hotspot vendidas y su estado actual (Conectado, Expirado, etc.). Permite añadir notas a cada ficha.
    *   **Monitoreo de Red**: Vista global de todos los CPEs de clientes, mostrando su estado de conexión y métricas clave en tiempo real (simulado).
    *   **Gestión de Proveedores**: Administra tus proveedores de internet (ej. Starlink), incluyendo detalles de contrato y costos.
    *   **Asistente IA**: Herramienta basada en Google Gemini para generar scripts de MikroTik, obtener soluciones a problemas de red, crear textos de marketing y más.

### Finanzas

*   **Función**: Control de todos los ingresos y egresos del negocio.
*   **Características**:
    *   **Movimientos**: Lista todas las transacciones, con filtros por fecha y búsqueda global.
    *   **Corte de Caja**: Calcula el efectivo esperado basado en los registros, permite ingresar el efectivo contado y muestra la diferencia (sobrante/faltante).
    *   **Reportes PDF**: Genera un reporte financiero del período seleccionado.
    *   **Comprobantes**: Cada movimiento puede ser visualizado como un comprobante individual.

### Ajustes

*   **Función**: Configuración global de la aplicación.
*   **Características**:
    *   **Empresa/Negocio**: Define el nombre, logo, dirección, y otros datos que aparecerán en los comprobantes y contratos.
    *   **Textos y Tickets**: Personaliza las instrucciones que se imprimen en los tickets de pago y fichas.
    *   **Promociones**: Crea y gestiona códigos de descuento.
    *   **Contrato**: Edita las cláusulas que aparecerán en el contrato de servicio.
    *   **Sistema (Pestañas Internas)**:
        *   **Planes y Notas**: Administra los planes de internet mensuales y por tiempo.
        *   **Conectividad**: Muestra el estado de los componentes del sistema y permite ejecutar el diagnóstico manual.
        *   **Respaldos**: Realiza respaldos locales, restaura desde un archivo y gestiona el recordatorio de seguridad al salir.
        *   **Datos de Sistema**: Contiene la opción para **eliminar todos los datos de ejemplo** y empezar con un sistema limpio.

### Registros del Sistema

*   **Función**: Bitácora de auditoría inmutable de solo lectura.
*   **Características**:
    *   Registra cada acción crítica: creación de clientes, pagos, suspensiones, cambios en la configuración, etc.
    *   Permite filtrar por fecha, usuario y tipo de evento para facilitar la auditoría.

---

## 4. Guía de Integración Real (Backend) - CRÍTICO

El estado actual de la aplicación **simula** la interacción con el hardware de red. Para una operación real, es **necesario** implementar un servidor backend (ej. Node.js con Express) que actúe como intermediario seguro entre el frontend y tus equipos de red.

### Pasos para la Implementación Real

1.  **Crear un Servidor Backend**:
    *   Utiliza un framework como Express.js en Node.js.
    *   Este servidor alojará la API que el frontend consumirá.
    *   Manejará las variables de entorno de forma segura, incluyendo la `API_KEY` de Gemini y las credenciales para MikroTik y UISP.

2.  **Integrar con MikroTik**:
    *   En el backend, usa una librería como `node-routeros`.
    *   Crea endpoints en tu API, por ejemplo:
        *   `GET /api/mikrotik/hotspot/active`: Para obtener los usuarios activos del Hotspot (reemplaza la simulación en `TicketsActivos.tsx`).
        *   `GET /api/mikrotik/interface/traffic`: Para obtener el tráfico en tiempo real (reemplaza la simulación en `GlobalTrafficMonitor.tsx`).
        *   `GET /api/mikrotik/ppp/secrets/:user`: Para obtener el estado de un cliente PPPoE.
        *   `POST /api/mikrotik/ppp/secrets/:user/disable`: Para suspender un cliente.
    *   En el frontend, modifica los `// TODO:` en los componentes correspondientes para que llamen a estos nuevos endpoints con `fetch`.

3.  **Integrar con UISP/Ubiquiti**:
    *   En el backend, usa `fetch` para comunicarte con la API REST de UISP.
    *   Crea endpoints en tu API:
        *   `GET /api/uisp/devices`: Para obtener la lista de dispositivos de clientes.
        *   `GET /api/uisp/devices/:id/statistics`: Para obtener datos en tiempo real de un CPE (señal, CCQ, throughput). Reemplaza la simulación en `ClientMonitor.tsx`.
    *   En el frontend, modifica los `// TODO:` para llamar a estos endpoints.

4.  **Implementar Ping Real**:
    *   En el backend, crea un endpoint (ej. `POST /api/tools/ping`) que reciba una IP y ejecute un comando `ping` del sistema operativo.
    *   Usa librerías como `ping` en Node.js.
    *   El frontend llamará a este endpoint durante la validación técnica en `TechnicalValidation.tsx`.

---

## 5. Checklist de Funcionamiento (QA)

| Funcionalidad                 | Estado                               | Notas                                                                 |
| ----------------------------- | ------------------------------------ | --------------------------------------------------------------------- |
| **Plataforma Web**            | ✅ **OK**                            | La aplicación es completamente funcional en navegadores de escritorio.    |
| **Plataforma Android**        | ⚠️ **Conceptual**                    | El README provee la guía para el empaquetado, pero no está hecho.     |
| **Impresión de Comprobantes** | ✅ **OK**                            | Funciona a través del diálogo de impresión del navegador.             |
| **Compartir Comprobantes**    | ✅ **OK**                            | Utiliza la API nativa del navegador `navigator.share` o el portapapeles. |
| **Respaldo/Restauración Local** | ✅ **OK**                            | Exporta e importa el estado completo de la aplicación en formato JSON.  |
| **Respaldo en Google Drive**  | ⚠️ **Simulado**                      | La interfaz existe, pero la lógica de OAuth y API no está implementada. |
| **API MikroTik**              | ⚠️ **Simulado**                      | Las interacciones están simuladas. Ver guía de integración real.       |
| **API UISP**                  | ⚠️ **Simulado**                      | Las interacciones están simuladas. Ver guía de integración real.       |
| **Diagnóstico de Conexión**   | ⚠️ **Simulado**                      | Las pruebas de ping y conexión son simuladas. Ver guía de integración.  |
| **Eliminar Datos de Ejemplo** | ✅ **OK**                            | Funcional desde `Ajustes > Sistema > Datos de Sistema`.               |

---

## 6. Diseño de Icono y Splash Screen

### Icono APK

El diseño del icono se basa en un prompt específico para generar una imagen de alta tecnología, minimalista y con estética cyberpunk. El objetivo es un monograma "AR" fino y elegante, rodeado de elementos de red con un brillo de neón, sobre un fondo negro sólido.

**Prompt Base para Generación de Icono:**
`A high-tech minimalist APK icon logo for 'AR Control Net System' on a solid pitch-black background. The central focus is a large, bold, yet elegant and thin stylized 'AR' monogram in clean white. Integrated around the letters are subtle neon-glow icons: a Wi-Fi symbol, a globe, a padlock, and a server rack. The design features thin, electric purple and cyan neon circuit board trace lines connecting the elements. Cyberpunk aesthetic, futuristic UI style, sharp edges, no geometric borders, 4K resolution.`

### Splash Screen

La pantalla de carga está diseñada para ser profesional y limpia, evitando la saturación.

*   **Logo Central**: Anima su brillo y tamaño sutilmente.
*   **Barra de Progreso**: El progreso es real y refleja la carga de los componentes iniciales.
*   **Texto "Typing"**: Tres líneas de texto aparecen con un efecto de máquina de escribir para presentar la aplicación.
*   **Visibilidad**: La pantalla permanece visible por 2.5 segundos después de que la carga se completa para asegurar una transición suave.

