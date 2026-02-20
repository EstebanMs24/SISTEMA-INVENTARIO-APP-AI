# 📦 SIST INVENT - Sistema de Gestión de Inventario Empresarial

**Versión:** 1.1.0  
**Última actualización:** 12 de Febrero, 2026  
**Autor:** Desarrollador Senior Frontend  
**Tecnologías:** HTML5 | CSS3 | JavaScript Vanilla | Bootstrap 5 | localStorage | EmailJS

---

## 🎯 Descripción General

**SIST INVENT** es una aplicación web completa de gestión de inventario empresarial desarrollada con tecnologías web estándar. Permite a empresas controlar sus inventarios de productos, registrar movimientos de entrada/salida, generar reportes de ventas y exportar datos en múltiples formatos.

**Características principales:**
- ✅ Sistema completo de CRUD para productos
- ✅ Registro de movimientos de inventario en tiempo real
- ✅ Control automático de stock
- ✅ Gestión de categorías
- ✅ Reportes avanzados con análisis de ventas
- ✅ Dashboard interactivo con estadísticas
- ✅ 🆕 Gráficas visuales con Chart.js (Ventas, Productos, Stock)
- ✅ 🆕 Panel de Estadísticas con 5 gráficos interactivos
- ✅ 🆕 Facturación con asociación a clientes por cédula
- ✅ 🆕 Envío de facturas electrónicas por Email (EmailJS)
- ✅ Exportación a JSON, CSV y Excel
- ✅ Sistema de roles (Administrador y Empleado)
- ✅ Persistencia total en localStorage
- ✅ Diseño responsivo y profesional

---

## 🏗️ Estructura del Proyecto

```
SIST-INVENT-APP/
├── index.html          # Estructura HTML y componentes UI
├── styles.css          # Estilos CSS profesionales
├── script.js           # Lógica de la aplicación (500+ líneas)
└── README.md           # Este archivo
```

---

## 🎮 Cómo Usar la Aplicación

### Paso 1: Iniciar Sesión
1. Abre `index.html` en tu navegador
2. Selecciona un rol:
   - **Administrador**: Acceso total a todas las funciones
   - **Empleado**: Solo registro de movimientos y consulta

### Paso 2: Navegación
El menú lateral contiene 5 opciones:
- **Dashboard**: Estadísticas en tiempo real
- **Productos**: Gestión de inventario
- **Movimientos**: Registrar entradas y salidas
- **Categorías**: Crear y gestionar categorías (Admin only)
- **Reportes**: Análisis y exportación de datos (Admin only)

### Paso 3: Operaciones Principales

#### 📦 Crear Producto
1. Ve a **Productos** → **Nuevo Producto**
2. Completa los campos (código, nombre, categoría, stock, precio)
3. Haz clic en **Guardar**

#### ➕ Registrar Movimiento
1. Ve a **Movimientos**
2. Selecciona tipo (Entrada/Salida)
3. Elige producto, cantidad y añade notas opcional
4. Haz clic en **Registrar Movimiento**
5. ✅ El sistema actualiza automáticamente el stock

#### 📊 Ver Reportes
1. Ve a **Reportes**
2. **Tab "Reportes"** - Ver análisis de:
   - Productos más movidos
   - Ingresos por ventas
   - Ventas por categoría
   - Detalle de todas las ventas
3. **Tab "Estadísticas" (NUEVO)** - Visualizar gráficas:
   - 📈 **Ventas por Fecha**: Tendencia de ingresos a lo largo del tiempo
   - 🥧 **Ventas por Categoría**: Distribución de ingresos por categoría
   - 📊 **Top 5 Productos**: Productos más vendidos
   - 📦 **Stock por Categoría**: Disponibilidad por área
   - 💰 **Ingresos vs Movimientos**: Comparativa general

#### 💾 Exportar Datos
1. Ve a **Reportes** → **Exportar Datos**
2. Selecciona formato:
   - **JSON**: Exportación completa con estructura
   - **CSV**: Tabla para Excel
   - **Excel**: Reporte formateado profesional

---

## 👥 Sistema de Roles

### 🔐 Administrador
**Permisos:**
- ✅ Crear, editar, eliminar productos
- ✅ Crear, editar, eliminar categorías
- ✅ Registrar movimientos (entrada y salida)
- ✅ Ver reportes completos
- ✅ Exportar datos
- ✅ Limpiar todo el sistema

**Acceso a:**
- Dashboard completo
- Gestión de productos
- Registro de movimientos
- Gestión de categorías
- Reportes avanzados

### 👤 Empleado
**Permisos:**
- ✅ Registrar movimientos (entrada y salida)
- ✅ Consultar inventario
- ✅ Ver dashboard básico
- ❌ No puede crear/editar/eliminar productos
- ❌ No puede gestionar categorías
- ❌ No puede exportar datos

**Acceso a:**
- Dashboard (lectura)
- Productos (solo consulta)
- Movimientos (crear)

---

## 📊 Funcionalidades Detalladas

### 1️⃣ Dashboard
**Tarjetas de Estadísticas:**
- Total de productos registrados
- Stock total disponible
- Productos bajo stock
- Ingresos totales por ventas

**Secciones:**
- **Productos Más Movidos**: Top 5 con mayor cantidad de transacciones
- **Mayor Ingreso por Venta**: Top 5 productos más rentables

### 2️⃣ Gestión de Productos
**Operaciones CRUD:**
- 📝 Crear: Nuevo producto con todos los detalles
- 📖 Leer: Listar con búsqueda y filtrado
- ✏️ Editar: Modificar desde la tabla
- 🗑️ Eliminar: Remover del sistema (Admin only)

**Validaciones:**
- Código único por producto
- Campos obligatorios
- Stock mínimo personalizable
- Precios con validación numérica

**Filtros:**
- Búsqueda por nombre
- Filtrado por categoría

### 3️⃣ Registro de Movimientos
**Tipos de Movimientos:**
- **Entrada (Compra)**: Aumenta el stock
- **Salida (Venta/Pérdida)**: Disminuye el stock

**Información Capturada:**
- Tipo de movimiento
- Producto
- Cantidad
- Notas adicionales
- Fecha y hora (automática)
- Usuario que registra
- 💰 **Monto de venta** (solo para salidas)
- Stock anterior y nuevo

**Validaciones:**
- Stock insuficiente (no permite vender más que lo disponible)
- Cantidad positiva
- Producto seleccionado

**Historial:**
- Muestra últimos 20 movimientos
- Indicador visual de tipo (entrada/salida)
- Detalles completos del movimiento
- 💚 Muestra monto en secciones de venta

### 4️⃣ Gestión de Categorías
**Operaciones:**
- Crear nuevas categorías
- Ver todas las categorías con cantidad de productos
- Eliminar categorías (solo si no tienen productos)

**Categorías Predeterminadas:**
- Electrónica
- Ropa
- Alimentos
- Muebles
- Otros

### 5️⃣ Reportes Avanzados

#### Análisis de Productos
- Total de productos en sistema
- Stock total disponible
- Valor total del inventario
- Productos bajo stock
- Precio promedio

#### Análisis de Movimientos
- Total de movimientos registrados
- Total unidades entrada
- Total unidades salida
- Balance neto
- Movimientos por usuario

#### Análisis de Ventas General
- Total de ventas registradas
- Total unidades vendidas
- **Ingresos totales en $**
- Venta promedio
- Venta mayor

#### Ventas por Categoría
Tabla con:
| Categoría | Ventas | Unidades | Ingresos |
|-----------|--------|----------|----------|

#### Detalle de Todas las Ventas
Tabla completa de cada transacción:
| Fecha | Producto | Código | Categoría | Cantidad | Precio | Monto |

**Total General** al pie de la tabla

### 6️⃣ Exportación de Datos

#### JSON
- Estructura completa de datos
- Resumen de ventas integrado
- Metadatos de exportación

**Contenido:**
```json
{
  "productos": [...],
  "categorias": [...],
  "movimientos": [...],
  "resumenVentas": {
    "totalVentas": 3,
    "totalUnidades": 13,
    "ingresosTotales": 3590000
  },
  "fechaExportacion": "12/2/2026, 20:47:00"
}
```

#### CSV
- Formato texto delimitado por comas
- Compatible con Excel, Google Sheets
- Incluye todos los movimientos con detalles

**Columnas:**
TIPO, FECHA, PRODUCTO, CODIGO, CATEGORIA, CANTIDAD, PRECIO_UNITARIO, MONTO, STOCK_ANTERIOR, STOCK_NUEVO

#### Excel (.xls)
**4 Secciones incluidas:**

1. **Resumen General** - Estadísticas clave
2. **Registro de Productos** - Inventario completo
3. **Registro de Movimientos** - Historial detallado
4. **Resumen de Ventas por Categoría** - Análisis por categoría

**Formato profesional:**
- ✅ Tablas con bordes
- ✅ Encabezados formateados
- ✅ Colores alternados
- ✅ Datos numéricos formateados
- ✅ Timestamp en título

---

## 💾 Persistencia de Datos - localStorage

### Cómo Funciona
Todos los datos se guardan automáticamente en el **localStorage del navegador** bajo la clave `inventarioData`.

**Estructura almacenada:**
```javascript
{
  "productos": [...],
  "categorias": [...],
  "movimientos": [...]
}
```

### Características
- 🔄 Sincronización automática después de cada operación
- 📱 Datos persisten entre sesiones
- 🛡️ Validación de integridad
- 🗑️ Opción de limpiar todo (con confirmación)

### Limitaciones
- Máximo ~5-10MB por navegador
- Específico del navegador y dominio
- Se borra si se limpia el caché

---

## 🎨 Diseño y UX

### Paleta de Colores
- **Primario**: #3498db (Azul)
- **Éxito**: #27ae60 (Verde)
- **Advertencia**: #f39c12 (Naranja)
- **Peligro**: #e74c3c (Rojo)
- **Info**: #16a085 (Turquesa)

### Componentes UI
- Cards con sombras y hover effects
- Badges para estados
- Tablas responsivas
- Modales para operaciones
- Notificaciones automáticas
- Menú sticky sidebar
- Navbar fijo

### Responsividad
- ✅ Desktop (1024px+)
- ✅ Tablet (768px - 1023px)
- ✅ Móvil (576px - 767px)
- ✅ Extra pequeño (<576px)

---

## 🔧 Especificaciones Técnicas

### Stack Tecnológico
| Componente | Tecnología |
|-----------|-----------|
| FrontEnd | HTML5 + CSS3 + JavaScript ES6 |
| UI Framework | Bootstrap 5.3 |
| Iconos | Bootstrap Icons |
| Persistencia | localStorage API |
| Compatibilidad | Todos los navegadores modernos |

### Navegadores Soportados
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Archivos y Tamaño
| Archivo | Tamaño | Líneas |
|---------|--------|--------|
| index.html | ~25KB | 300+ |
| styles.css | ~20KB | 500+ |
| script.js | ~35KB | 600+ |
| **Total** | **~80KB** | **1400+** |

---

## 📋 Funcionalidades por Rol

### ✅ Disponible para Admin
- [x] Crear productos
- [x] Editar productos
- [x] Eliminar productos
- [x] Crear categorías
- [x] Eliminar categorías
- [x] Registrar movimientos entrada
- [x] Registrar movimientos salida
- [x] Ver dashboard completo
- [x] Ver reportes
- [x] Exportar datos (JSON, CSV, Excel)
- [x] Limpiar todo sistema

### ✅ Disponible para Empleado
- [x] Ver productos (lectura)
- [x] Registrar movimientos entrada
- [x] Registrar movimientos salida
- [x] Ver dashboard básico
- [ ] Crear productos
- [ ] Editar productos
- [ ] Eliminar productos
- [ ] Gestionar categorías
- [ ] Ver reportes completos
- [ ] Exportar datos

---

## 🚀 Casos de Uso

### Caso 1: Recepción de Mercancía
1. Empleado inicia sesión
2. Ve a Movimientos
3. Selecciona "Entrada"
4. Elige producto y cantidad
5. Registra el movimiento
6. Stock se actualiza automáticamente

### Caso 2: Venta de Producto
1. Empleado registra salida
2. Sistema calcula monto: cantidad × precio
3. Historial muestra monto de venta
4. Stock se decrementa

### Caso 3: Auditoría Mensual
1. Admin va a Reportes
2. Visualiza análisis de ventas
3. Ve ingresos por categoría
4. Exporta Excel para acta
5. Comparte con gerencia

### Caso 4: Control de Stock Bajo
1. Admin revisa dashboard
2. Ve productos bajo stock
3. Genera orden de compra
4. Registra entrada cuando llega
5. Sistema alerta cuando vuelve a normal

### Caso 5: Análisis de Rentabilidad
1. Admin accede a reportes
2. Ve productos más rentables
3. Identifica categorías con mejor ingreso
4. Toma decisiones de inventario
5. Exporta reporte en Excel

---

## ⚠️ Validaciones Implementadas

### Seguridad
- ✅ Validación de rol en cada operación
- ✅ Prevención de stock negativo
- ✅ Confirmación antes de eliminar
- ✅ Códigos únicos de producto
- ✅ Notas de auditoría en movimientos

### Integridad de Datos
- ✅ Validación de campos obligatorios
- ✅ Validación de tipos numéricos
- ✅ Escape de caracteres especiales
- ✅ Sincronización automática
- ✅ Recuperación ante errores

### UX/UI
- ✅ Mensajes de confirmación
- ✅ Notificaciones automáticas
- ✅ Validación de entrada en tiempo real
- ✅ Deshabilitación de botones cuando no aplica
- ✅ Indicadores visuales de estado

---

## 🐛 Detalles Técnicos Importantes

### localStorage
- Clave: `inventarioData`
- Formato: JSON stringificado
- Actualización: Automática después de cada cambio
- Capacidad: ~5-10MB por dominio

### Cálculos Automáticos
- **Monto de venta**: `cantidad × precio unitario`
- **Stock automático**: Se actualiza en tiempo real
- **Totales en reportes**: Suma validada de ventas con monto numérico
- **Valores de inventario**: `stock × precio`

### Manejo de Errores
- Try-catch en funciones críticas
- Validación de tipos de datos
- Mensajes de error descriptivos
- Recuperación ante localStorage lleno

### Performance
- Operaciones O(n) optimizadas
- Filtrado en cliente
- Renderizado eficiente
- Validación antes de operaciones costosas

---

## 📝 Historial de Cambios

### v1.0.0 - 12 de Febrero 2026
**Características Principales:**
- ✅ Sistema CRUD productos completo
- ✅ Gestión de categorías
- ✅ Registro de movimientos
- ✅ Dashboard con estadísticas
- ✅ Reportes avanzados
- ✅ Sistema de roles
- ✅ Exportación multi-formato
- ✅ Persistencia en localStorage
- ✅ UI responsiva profesional
- ✅ Validaciones completas

**Mejoras Implementadas:**
- Corrección de error $NaN en cálculos
- Validación robusta de datos faltantes
- Exportación a Excel formateada
- Menú sticky mejorado
- Notificaciones visuales

### v1.0.1 - 12 de Febrero 2026 (ACTUALIZACIÓN)
**Nuevas Características:**
- 🆕 Integración Chart.js para visualización de datos
- 🆕 Tab de Estadísticas con 5 gráficas interactivas
- 🆕 Gráfica de Ventas por Fecha (Línea temporal)
- 🆕 Gráfica de Ventas por Categoría (Dona)
- 🆕 Top 5 Productos Vendidos (Barras horizontal)
- 🆕 Stock por Categoría (Barras vertical)
- 🆕 Ingresos vs Movimientos (Gráfico comparativo)
- 🆕 Estilos CSS mejorados para tabs con animaciones

**Funcionalidades Agregadas:**
- 5 nuevas funciones de generación de gráficas
- Destrucción de gráficas previas para evitar conflictos
- Estilos con transiciones smooth
- Colores consistentes con el diseño empresarial

---

## 💡 Mejoras Futuras Sugeridas

### Funcionalidades
- [x] ✅ Gráficos y dashboards interactivos (Implementado v1.0.1)
- [ ] Login con credenciales (base de datos)
- [ ] Múltiples usuarios simultáneos
- [ ] Historial de auditoría detallado
- [ ] Búsqueda avanzada con filtros complejos
- [ ] Alertas automáticas de bajo stock
- [ ] Predicción de demanda
- [ ] Integración con sistema de compras
- [ ] Código de barras/QR
- [ ] Múltiples almacenes/sucursales

### Técnicas
- [ ] Backend (Node.js/Express)
- [ ] Base de datos (MongoDB/PostgreSQL)
- [ ] Sincronización en tiempo real (WebSocket)
- [ ] API RESTful
- [ ] Autenticación JWT
- [ ] PWA (Progressive Web App)
- [ ] Modo offline mejorado
- [ ] Compresión de datos

---

## 🆘 Solución de Problemas

### Problema: Datos desaparecen
**Solución:** Los datos se almacenan en localStorage. Limpiar caché los elimina.
- Usa "Exportar a JSON" regularmente para backup
- Verifica que no haya llenado el localStorage (límite ~5-10MB)

### Problema: $NaN en ingresos
**Solución:** Ya fue corregido. El sistema valida que monto sea número.
- Actualiza el navegador (F5)
- Registra nuevas ventas para ver cambios

### Problema: Botones no responden
**Solución:** 
- Verifica rol actual (algunos botones son solo Admin)
- Recarga la página
- Abre consola (F12) y busca errores

### Problema: No se guardan cambios
**Solución:**
- Verifica que localStorage esté habilitado
- Intenta vaciar caché del navegador
- Usa navegador diferente

---

## 📞 Soporte y Contacto

**Para reportar bugs o sugerencias:**
1. Documenta el paso a paso del problema
2. Incluye capturas de pantalla
3. Especifica navegador y versión
4. Anexa los datos exportados si es relevante

---

## � Configuración de Envío de Facturas por Email (IMPORTANTE)

La aplicación incluye funcionalidad para enviar facturas electrónicas por correo usando **EmailJS**. Para activar esta función, sigue estos pasos:

### 1️⃣ Crear una Cuenta en EmailJS
1. Ve a https://www.emailjs.com/
2. Regístrate con tu cuenta de Google, GitHub o email
3. Completa la verificación de email

### 2️⃣ Configurar un Servicio de Email
1. En el panel de EmailJS, ve a **Email Services**
2. Haz clic en "Create New Service"
3. Selecciona **Gmail** (recomendado) o tu proveedor preferido
4. Sigue las instrucciones para conectar tu cuenta de email
5. **Guarda el Service ID** (ej: `service_abc123xyz`)

### 3️⃣ Crear un Email Template
1. En el panel, ve a **Email Templates**
2. Haz clic en "Create New Template"
3. Configura el template con los siguientes campos:
```
Nombre del Template: Template Facturas
(ej: template_factura_12345)

Contenido del Email:
Subject: Factura de Compra - {{company_name}}

From Email: tu-email@gmail.com

To Email: {{to_email}}

Template Content (HTML):
<h2>Estimado/a {{to_name}}</h2>
<p>Adjunto encontrará su factura de compra.</p>

<h3>Detalles de la Factura:</h3>
<ul>
  <li><strong>Cédula:</strong> {{cedula}}</li>
  <li><strong>Teléfono:</strong> {{phone}}</li>
</ul>

<h3>Factura:</h3>
{{{invoice_html}}}

<p>{{message}}</p>

<p><strong>SIST INVENT</strong> - Sistema de Gestión de Inventario</p>
```

4. Guarda el template y **copia el Template ID**

### 4️⃣ Obtener la Public Key
1. Ve a **Account** → **API Keys**
2. Copia tu **Public Key** (comienza con "pk_" o similar)

### 5️⃣ Actualizar los IDs en la Aplicación

Abre el archivo `script.js` y busca la línea 29:

```javascript
emailjs.init('SIST_INVENT_APP_001'); // Reemplaza con tu Public Key
```

Reemplázala con:
```javascript
emailjs.init('tu_public_key_aqui');
```

Luego busca el método `enviarFacturaPorEmail()` (línea ~1780) y actualiza:

```javascript
emailjs.send('service_default', 'template_factura', templateParams)
```

Con tus IDs reales:
```javascript
emailjs.send('service_abc123xyz', 'template_factura_12345', templateParams)
```

### 6️⃣ Prueba la Funcionalidad
1. Registra una venta con cliente (con email válido)
2. Ve a la sección **Facturas por Cliente**
3. Busca al cliente por cédula
4. Verifica que aparezca un campo de email
5. Haz clic en **Enviar Factura** ✉️

**Nota:** EmailJS ofrece un plan gratuito con límite de 200 emails/mes. Para más información sobre planes, visita https://www.emailjs.com/pricing/

---

## �📄 Licencia

Este proyecto es de uso educativo y empresarial.  
Puedes usarlo, modificarlo y distribuirlo libremente.

---

## 🙏 Agradecimientos

Desarrollado con:
- ❤️ JavaScript Vanilla (sin frameworks innecesarios)
- 🎨 Bootstrap 5 para UI profesional
- 📊 Lógica de negocio robusta
- ✅ Validaciones exhaustivas
- 🔒 Consideraciones de seguridad

---

**Última actualización:** 12 de Febrero, 2026  
**Versión:** 1.1.0  
**Estado:** ✅ Producción
**Cambios Recientes:** 
- 🆕 Facturación electrónica con cliente por cédula
- 🆕 Envío de facturas por Email (EmailJS integrado)
- 🆕 Campo de email en registro de clientes
- ✨ Búsqueda de facturas por cédula del cliente
- ✨ Impresión individual y múltiple de facturas
