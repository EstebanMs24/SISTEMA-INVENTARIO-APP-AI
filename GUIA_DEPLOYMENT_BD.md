# 📚 GUÍA COMPLETA: DEPLOYMENT Y BASE DE DATOS

## 📋 Índice
1. [Opción 1: Subir a Hosting Gratuito (Recomendado para comenzar)](#opción-1-hosting-gratuito)
2. [Opción 2: Servidores Pagos Profesionales](#opción-2-servidores-pagos)
3. [Integrar Base de Datos](#integrar-base-de-datos)
4. [Mejores Prácticas](#mejores-prácticas)

---

## 🚀 OPCIÓN 1: HOSTING GRATUITO (Recomendado para comenzar)

### A) Netlify (La más fácil para empezar)

**Ventajas:**
- ✅ Gratuito
- ✅ Fácil de usar
- ✅ Dominio gratis (tuapp.netlify.app)
- ✅ SSL/HTTPS incluido
- ✅ Almacenamiento en localStorage funciona perfecto

**Pasos:**

1. **Crear cuenta en Netlify**
   - Ve a https://netlify.com
   - Regístrate con GitHub, GitLab o email
   - Verifica tu email

2. **Preparar tu proyecto para Netlify**
   ```bash
   # En tu carpeta del proyecto
   cd SIST-INVENT-APP
   
   # Si aún no tienes Git inicializado
   git init
   git add .
   git commit -m "Initial commit - SIST INVENT"
   ```

3. **Crear repositorio en GitHub**
   - Ve a https://github.com/new
   - Nombre: SIST-INVENT-APP
   - Descripción: Sistema de Gestión de Inventario
   - Crea el repositorio
   
4. **Subir código a GitHub**
   ```bash
   git remote add origin https://github.com/TU_USUARIO/SIST-INVENT-APP.git
   git branch -M main
   git push -u origin main
   ```

5. **Conectar GitHub a Netlify**
   - En Netlify: Click en "New site from Git"
   - Selecciona GitHub y autoriza
   - Selecciona tu repositorio SIST-INVENT-APP
   - Las opciones por defecto están bien (publish directory: .)
   - Click "Deploy site"

6. **¡Listo!** Tu app estará en línea en pocos minutos
   - URL: https://tuapp.netlify.app

---

### B) Vercel (Alternativa a Netlify)

**Pasos similares a Netlify:**

1. Ve a https://vercel.com
2. Conecta tu GitHub
3. Importa el repositorio SIST-INVENT-APP
4. Hace deploy automáticamente

**Ventaja:** Más rápido que Netlify

---

### C) GitHub Pages (Gratis pero con limitaciones)

1. Renombra tu repositorio a `tu_usuario.github.io`
2. Sube tu código
3. Tu app estará en `https://tu_usuario.github.io`

**Limitación:** Solo alojamiento estático (localStorage funciona bien)

---

## 💼 OPCIÓN 2: SERVIDORES PAGOS PROFESIONALES

### Para aplicaciones más grandes y con base de datos real:

#### **Heroku** (Fácil, con backend)
- Costo: desde $5/mes
- Perfecto para Node.js + Base de Datos
- https://heroku.com

#### **DigitalOcean** (Recomendado)
- Costo: desde $4/mes (Droplet)
- Más control y potencia
- Incluye Linux, puedes instalar cualquier cosa
- https://digitalocean.com
- Código de referencia: obtén $100 gratis

#### **AWS** (Amazon Web Services)
- Costo: Free tier por 12 meses, luego variable
- Más complejo pero muy potente
- EC2 + RDS + S3
- https://aws.amazon.com

#### **Google Cloud** (Similar a AWS)
- https://cloud.google.com

---

## 📊 INTEGRAR BASE DE DATOS

### Opción A: FÁCIL - Base de datos en la nube (Firebase)

**¿Qué es Firebase?**
- Base de datos en tiempo real de Google
- Totalmente sincronizada
- Perfecta para aplicaciones web

**Pasos para integrar Firebase:**

1. **Crear proyecto Firebase**
   ```
   Ve a: https://console.firebase.google.com
   Click: "Crear proyecto"
   Nombre: SIST-INVENT
   Habilita Google Analytics (opcional)
   ```

2. **Obtener credenciales**
   - En Firebase: Configuración (rueda) > Proyecto
   - Click "Agregar aplicación" > Web
   - Copia el script de configuración

3. **Instalar Firebase en tu proyecto**
   ```bash
   npm install firebase
   ```

4. **Agregar a tu HTML (antes de script.js)**
   ```html
   <script src="https://www.gstatic.com/firebaseapps/9.22.0/firebase-app.js"></script>
   <script src="https://www.gstatic.com/firebaseapps/9.22.0/firebase-database.js"></script>
   
   <script>
     // Tu configuración de Firebase aquí
     const firebaseConfig = {
       apiKey: "AQUI_VA_TU_KEY",
       authDomain: "tuproyecto.firebaseapp.com",
       databaseURL: "https://tuproyecto.firebaseio.com",
       projectId: "tuproyecto",
       storageBucket: "tuproyecto.appspot.com",
       messagingSenderId: "123456",
       appId: "1:123456:web:abc123"
     };
     
     firebase.initializeApp(firebaseConfig);
     const database = firebase.database();
   </script>
   ```

5. **Modificar script.js para usar Firebase**

   Reemplaza `guardarDatos()` con:
   ```javascript
   guardarDatos() {
       const datos = {
           productos: this.productos,
           categorias: this.categorias,
           movimientos: this.movimientos,
           empleados: this.empleados,
           clientes: this.clientes
       };
       
       // Guardar en Firebase
       firebase.database().ref('inventario/' + this.currentUser.role)
           .set(datos)
           .catch(error => console.error('Error al guardar:', error));
       
       // También guardar localmente como respaldo
       localStorage.setItem('inventarioData', JSON.stringify(datos));
   }
   ```

   Reemplaza `cargarDatos()` con:
   ```javascript
   cargarDatos() {
       if (this.currentUser) {
           // Cargar de Firebase
           firebase.database().ref('inventario/' + this.currentUser.role)
               .once('value', (snapshot) => {
                   if (snapshot.val()) {
                       const datos = snapshot.val();
                       this.productos = datos.productos || [];
                       this.categorias = datos.categorias || [];
                       this.movimientos = datos.movimientos || [];
                       this.empleados = datos.empleados || [];
                       this.clientes = datos.clientes || [];
                       this.actualizarDashboard();
                   }
               });
       } else {
           // Cargar localmente si no hay usuario
           const datosStr = localStorage.getItem('inventarioData');
           if (datosStr) {
               try {
                   const datos = JSON.parse(datosStr);
                   this.productos = datos.productos || [];
                   this.categorias = datos.categorias || [];
                   this.movimientos = datos.movimientos || [];
                   this.empleados = datos.empleados || [];
                   this.clientes = datos.clientes || [];
               } catch (e) {
                   console.error('Error al cargar datos:', e);
                   this.cargarDatosInicial();
               }
           }
       }
   }
   ```

---

### Opción B: PROFESIONAL - Base de datos tradicional (MySQL/PostgreSQL)

**Requiere un backend Node.js**

1. **Crear servidor Node.js**
   ```bash
   npm init -y
   npm install express mysql2 cors dotenv
   ```

2. **Crear archivo server.js**
   ```javascript
   const express = require('express');
   const mysql = require('mysql2/promise');
   const cors = require('cors');
   const app = express();

   app.use(cors());
   app.use(express.json());

   const pool = mysql.createPool({
       host: process.env.DB_HOST,
       user: process.env.DB_USER,
       password: process.env.DB_PASSWORD,
       database: process.env.DB_NAME,
       waitForConnections: true,
       connectionLimit: 10,
       queueLimit: 0
   });

   // Endpoint para guardar datos
   app.post('/api/guardar-datos', async (req, res) => {
       try {
           const { productos, movimientos, clientes } = req.body;
           const connection = await pool.getConnection();
           
           await connection.query(
               'INSERT INTO inventario (datos, fecha) VALUES (?, NOW())',
               [JSON.stringify({productos, movimientos, clientes})]
           );
           
           connection.release();
           res.json({ success: true });
       } catch (error) {
           res.status(500).json({ error: error.message });
       }
   });

   // Endpoint para cargar datos
   app.get('/api/cargar-datos/:usuario', async (req, res) => {
       try {
           const connection = await pool.getConnection();
           const [rows] = await connection.query(
               'SELECT datos FROM inventario WHERE usuario = ? ORDER BY fecha DESC LIMIT 1',
               [req.params.usuario]
           );
           
           connection.release();
           res.json(rows[0] ? JSON.parse(rows[0].datos) : {});
       } catch (error) {
           res.status(500).json({ error: error.message });
       }
   });

   app.listen(3000, () => console.log('Servidor en puerto 3000'));
   ```

3. **Crear base de datos MySQL**
   ```sql
   CREATE DATABASE sist_invent;
   USE sist_invent;

   CREATE TABLE inventario (
       id INT PRIMARY KEY AUTO_INCREMENT,
       usuario VARCHAR(100),
       datos LONGTEXT,
       fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

4. **Desplegar servidor**
   - Heroku
   - DigitalOcean
   - 000webhost
   - Otro hosting con Node.js

---

## 🔒 MEJORES PRÁCTICAS

### 1. Seguridad en Producción

```javascript
// NO HAGAS ESTO en producción:
// ❌ const password = "contraseña";

// HAZ ESTO:
// ✅ Usa variables de entorno
const password = process.env.DB_PASSWORD;

// ✅ Encripta datos sensibles
const bcrypt = require('bcrypt');
const hashedPassword = bcrypt.hashSync(password, 10);

// ✅ Valida siempre los datos del usuario
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}
```

### 2. Copias de Seguridad

```javascript
// Hacer backup semanal
const backup = {
    fecha: new Date().toISOString(),
    datos: this.movimientos,
    version: "1.0"
};

// Descargar como JSON
function descargarBackup() {
    const blob = new Blob([JSON.stringify(backup)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().getTime()}.json`;
    a.click();
}
```

### 3. Performance

- ✅ Comprimir imágenes
- ✅ Minificar CSS/JS
- ✅ Cachear datos
- ✅ Usar CDN para librerías

### 4. Dominio personalizado

**Cómo obtener un dominio:**

1. **Comprar dominio en:**
   - Namecheap.com (recomendado)
   - GoDaddy
   - Registro.com
   - Otros registradores

2. **Apuntar dominio a Netlify:**
   - En tu registrador: configurar DNS
   - CNAME: tudominio.com → tuapp.netlify.app
   - En Netlify: Agregar el dominio

---

## 📊 COMPARATIVA DE OPCIONES

| Opción | Costo | Base de Datos | Facilidad | Escalabilidad |
|--------|-------|---------------|-----------|---------------|
| **Netlify (localStorage)** | Gratis | localStorage | ⭐⭐⭐⭐⭐ | ⭐ |
| **Firebase** | Gratis (hasta cierto punto) | Tiempo real | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **DigitalOcean** | $5+ | MySQL/PostgreSQL | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **AWS** | Variable | Completa | ⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## ✅ RESUMEN RECOMENDADO

**Para empezar (HOY):**
1. ✅ Sube a Netlify (5 mins)
2. ✅ Comparte tu URL con usuarios
3. ✅ Los datos se guardan en localStorage

**Cuando necesites escalar:**
1. Migra a Firebase (mantiene localStorage como backup)
2. O despliega con Node.js + MySQL en DigitalOcean

**Para producción empresarial:**
1. AWS/Google Cloud
2. Base de datos escalable
3. CDN global
4. CI/CD automático

---

## 🎯 PRÓXIMOS PASOS

1. Elige una opción (recomiendo Netlify para comenzar)
2. Sigue los pasos del deployment
3. Comparte la URL con tu equipo
4. Recibe feedback
5. Mejora y escala según sea necesario

¡Tu aplicación estará en línea en menos de 30 minutos! 🚀

---

**¿Preguntas?** Revisa la documentación oficial:
- Netlify: https://docs.netlify.com
- Firebase: https://firebase.google.com/docs
- DigitalOcean: https://docs.digitalocean.com
