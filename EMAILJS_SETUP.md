# 📧 Configuración de EmailJS - Envío de Facturas por Correo

## Problema Actual
El sistema intenta enviar facturas por correo pero **no las está entregando** porque usa IDs ficticios de EmailJS.

---

## ✅ Solución: Configurar EmailJS Correctamente

### 📍 Paso 1: Crear Cuenta en EmailJS

1. Ve a **https://www.emailjs.com/**
2. Haz clic en **Sign Up (Gratis)**
3. Completa el formulario de registro
4. Verifica tu correo electrónico

---

### 📍 Paso 2: Obtener tu Public Key

1. En el dashboard, ve a **Account** → **General**
2. Copia tu **Public Key** (algo como: `k3j4h5k2j4h5...`)
3. **Guarda esta clave**

---

### 📍 Paso 3: Conectar un Servicio de Email

#### Opción A: Usar Gmail (Recomendado)

1. En el dashboard, ve a **Email Services**
2. Haz clic en **"Connect new service"**
3. Selecciona **Gmail**
4. Haz clic en **"Connect with Google"**
5. Autoriza el acceso a your cuenta de Gmail
6. Se creará un servicio con ID como: `service_xxxxx`
7. **Copia este Service ID**

#### Opción B: Usar Outlook

1. En el dashboard, ve a **Email Services**
2. Selecciona **Outlook**
3. Ingresa tu email y contraseña de Outlook
4. Autoriza y copia el **Service ID**

---

### 📍 Paso 4: Crear una Plantilla de Email

1. Ve a **Email Templates**
2. Haz clic en **"Create New Template"**
3. **Completa los campos así:**

#### Campos de la Plantilla:

**Template Name:** `template_factura`

**Subject:** `Factura de Compra - {{company_name}}`

**Email Content (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; }
        .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .invoice-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .invoice-table th, .invoice-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        .invoice-table th { background: #f0f0f0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{company_name}}</h1>
            <p>Factura de Compra</p>
        </div>
        <div class="content">
            <p>Estimado/a <strong>{{to_name}}</strong>,</p>
            <p>{{message}}</p>
            
            <h3>Información del Cliente:</h3>
            <ul>
                <li><strong>Cédula:</strong> {{cedula}}</li>
                <li><strong>Teléfono:</strong> {{phone}}</li>
                <li><strong>Email:</strong> {{to_email}}</li>
            </ul>
            
            <h3>Detalle de la Compra:</h3>
            {{{invoice_html}}}
            
            <p>Gracias por su compra.</p>
        </div>
        <div class="footer">
            <p>Este es un correo automático, por favor no responda a este mensaje.</p>
        </div>
    </div>
</body>
</html>
```

4. Haz clic en **"Save Template"**
5. **Copia el Template ID** (algo como: `template_xxxxx`)

---

### 📍 Paso 5: Obtener tus IDs de EmailJS

En este punto deberías tener:
- ✅ **Public Key** (Cuenta → General)
- ✅ **Service ID** (Email Services → tu servicio Gmail/Outlook)
- ✅ **Template ID** (Email Templates → template_factura)

---

## 🔧 Paso 6: Actualizar el Código

Abre **`script.js`** y encuentra la línea **34** donde dice:

```javascript
emailjs.init('SIST_INVENT_APP_001'); // ❌ ESTO ES FALSO
```

Reemplázalo con tu **Public Key** real:

```javascript
emailjs.init('k3j4h5k2j4h5...'); // ✅ TU PUBLIC KEY REAL
```

---

Luego, **busca la línea ~2196** donde dice:

```javascript
emailjs.send('service_default', 'template_factura', templateParams)
```

Reemplázalo con:

```javascript
emailjs.send('service_xxxxx', 'template_factura', templateParams)
```

Donde `service_xxxxx` es tu **Service ID real** de Gmail/Outlook.

---

## ✅ Verificar que Funciona

1. Abre la aplicación
2. Ve a **Carrito** → **Comprar**
3. Completa los datos del cliente
4. En la pantalla de factura, haz clic en **"Enviar por Email"**
5. Ingresa el correo del cliente
6. Haz clic en **"Enviar"**
7. **Verifica que llegue el email en 1-2 minutos**

Si no llega:
- ✓ Revisa la carpeta de **Spam** del correo
- ✓ Verifica en el dashboard de EmailJS → **Email Activity** para ver errores
- ✓ Asegúrate de que los IDs sean correctos

---

## 📧 Variables Disponibles en la Plantilla

Puedes usar estas variables en tu plantilla:
- `{{to_email}}` - Email del cliente
- `{{to_name}}` - Nombre del cliente
- `{{cedula}}` - Cédula del cliente
- `{{phone}}` - Teléfono del cliente
- `{{invoice_html}}` - HTML de la factura
- `{{message}}` - Mensaje personalizado
- `{{company_name}}` - Nombre de la empresa

---

## 🚨 Problemas Comunes

### ❌ "Error al enviar email"
→ Revisa que los IDs sean correctos en `script.js`

### ❌ "Email no llega"
→ Verifica la carpeta de Spam
→ Revisa en EmailJS Dashboard → Email Activity

### ❌ "Acceso denegado a Gmail"
→ Vuelve a conectar tu cuenta de Gmail en EmailJS
→ Autoriza el acceso nuevamente

---

## 💡 Tips

- **Public Key de prueba:** No uses en producción, crea una cuenta propia
- **Límite de emails:** Cuenta gratuita = 200 emails/mes
- **Contraseña de aplicación:** Si usas 2FA en Gmail, genera una "App Password"
- **Mulitples servicios:** Puedes configurar Gmail, Outlook, Sendgrid, etc.

---

**¡Listo! Ya deberías poder enviar facturas por correo correctamente.** 🎉
