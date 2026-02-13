// =============================================
// SISTEMA DE GESTIÓN DE INVENTARIO
// CRUD + localStorage + Validaciones
// =============================================

class InventarioApp {
    constructor() {
        this.currentUser = null;
        this.productos = [];
        this.movimientos = [];
        this.categorias = [];
        this.productoEditando = null;
        this.init();
    }

    // =============================================
    // INICIALIZACIÓN
    // =============================================

    init() {
        try {
            // Validar que Bootstrap esté disponible
            if (typeof bootstrap === 'undefined') {
                throw new Error('Bootstrap no está cargado');
            }

            // Cargar datos del localStorage
            this.cargarDatos();
            
            // Configurar eventos
            this.configurarEventos();
            
            // Mostrar pantalla de login
            this.mostrarLogin();
        } catch (error) {
            console.error('Error en inicialización:', error);
            alert('Error al inicializar la aplicación: ' + error.message);
        }
    }

    configurarEventos() {
        try {
            // Formularios
            const productoForm = document.getElementById('productoForm');
            if (productoForm) {
                productoForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.guardarProducto();
                });
            }

            const movimientoForm = document.getElementById('movimientoForm');
            if (movimientoForm) {
                movimientoForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.registrarMovimiento();
                });
            }

            const categoriaForm = document.getElementById('categoriaForm');
            if (categoriaForm) {
                categoriaForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.guardarCategoria();
                });
            }

            // Logout
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    this.logout();
                });
            }
        } catch (error) {
            console.error('Error configurando eventos:', error);
        }
    }

    // =============================================
    // AUTENTICACIÓN
    // =============================================

    login(role) {
        try {
            this.currentUser = {
                role: role,
                loginTime: new Date().toLocaleString()
            };

            // Actualizar UI según rol
            this.actualizarUISegunRol();
            
            // Cerrar modal de login correctamente
            const loginModalElement = document.getElementById('loginModal');
            const loginModalInstance = bootstrap.Modal.getInstance(loginModalElement);
            if (loginModalInstance) {
                loginModalInstance.hide();
            }
            
            // Mostrar contenedor principal
            document.getElementById('mainContainer').style.display = 'block';
            
            // Mostrar rol en navbar
            const rolDisplay = role === 'admin' ? 'Administrador' : 'Empleado';
            document.getElementById('userRoleBadge').textContent = rolDisplay;

            // Pequeño delay para asegurar que el modal se cerró
            setTimeout(() => {
                this.showView('dashboard');
                this.actualizarDashboard();
                this.mostrarNotificacion(`Bienvenido ${rolDisplay}`, 'success');
            }, 300);
        } catch (error) {
            console.error('Error en login:', error);
            this.mostrarNotificacion('Error al iniciar sesión', 'danger');
        }
    }

    logout() {
        if (confirm('¿Deseas cerrar sesión?')) {
            try {
                this.currentUser = null;
                document.getElementById('mainContainer').style.display = 'none';
                
                // Cerrar modal actual si existe
                const openModals = document.querySelectorAll('.modal.show');
                openModals.forEach(modal => {
                    const modalInstance = bootstrap.Modal.getInstance(modal);
                    if (modalInstance) {
                        modalInstance.hide();
                    }
                });
                
                // Mostrar modal de login
                setTimeout(() => {
                    this.mostrarLogin();
                    this.mostrarNotificacion('Sesión cerrada', 'info');
                }, 300);
            } catch (error) {
                console.error('Error en logout:', error);
            }
        }
    }

    actualizarUISegunRol() {
        const isAdmin = this.currentUser.role === 'admin';
        const adminElements = document.querySelectorAll('.admin-only');
        
        adminElements.forEach(el => {
            el.style.display = isAdmin ? 'block' : 'none';
        });
    }

    // =============================================
    // GESTIÓN DE VISTAS
    // =============================================

    showView(viewName) {
        try {
            // Ocultar todas las vistas
            document.querySelectorAll('.view-section').forEach(view => {
                view.style.display = 'none';
            });

            // Mostrar la vista seleccionada
            const viewId = viewName + 'View';
            const view = document.getElementById(viewId);
            if (view) {
                view.style.display = 'block';
            }

            // Actualizar menú activo de forma segura
            document.querySelectorAll('.list-group-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Marcar como activo el botón que corresponde
            const buttons = document.querySelectorAll('.list-group-item');
            buttons.forEach(btn => {
                if (btn.textContent.toLowerCase().includes(viewName.toLowerCase())) {
                    btn.classList.add('active');
                }
            });

            // Cargar datos según la vista
            if (viewName === 'productos') {
                setTimeout(() => this.cargarProductos(), 100);
            } else if (viewName === 'movimientos') {
                setTimeout(() => {
                    this.cargarMovimientos();
                    this.cargarSelectProductos();
                }, 100);
            } else if (viewName === 'categorias') {
                setTimeout(() => this.cargarCategorias(), 100);
            } else if (viewName === 'reportes') {
                setTimeout(() => this.generarReportes(), 100);
            }
        } catch (error) {
            console.error('Error al cambiar de vista:', error);
            this.mostrarNotificacion('Error al cargar la vista', 'danger');
        }
    }

    // =============================================
    // CRUD PRODUCTOS
    // =============================================

    cargarProductos() {
        const tbody = document.getElementById('productosTableBody');
        tbody.innerHTML = '';

        if (this.productos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Sin productos registrados</td></tr>';
            return;
        }

        this.productos.forEach((prod, index) => {
            const estadoBadge = prod.stock <= prod.stockMinimo ? 
                '<span class="badge bg-danger">Bajo Stock</span>' : 
                '<span class="badge bg-success">Normal</span>';

            const acciones = `
                <button class="btn btn-sm btn-info me-2" onclick="app.abrirEdicionProducto(${index})">
                    <i class="bi bi-pencil"></i>
                </button>
                ${this.currentUser.role === 'admin' ? `
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarProducto(${index})">
                        <i class="bi bi-trash"></i>
                    </button>
                ` : ''}
            `;

            tbody.innerHTML += `
                <tr>
                    <td><strong>${prod.codigo}</strong></td>
                    <td>${prod.nombre}</td>
                    <td><span class="badge bg-secondary">${prod.categoria}</span></td>
                    <td><strong>${prod.stock}</strong></td>
                    <td>$${prod.precio.toFixed(2)}</td>
                    <td>${estadoBadge}</td>
                    <td>${acciones}</td>
                </tr>
            `;
        });

        this.actualizarFiltros();
    }

    openProductModal() {
        this.productoEditando = null;
        document.getElementById('productoForm').reset();
        document.getElementById('productoModalTitle').textContent = 'Nuevo Producto';
        this.cargarCategoriaSelect();
        const modal = new bootstrap.Modal(document.getElementById('productoModal'));
        modal.show();
    }

    abrirEdicionProducto(index) {
        this.productoEditando = index;
        const prod = this.productos[index];
        
        document.getElementById('productoCodigo').value = prod.codigo;
        document.getElementById('productoNombre').value = prod.nombre;
        document.getElementById('productoDescripcion').value = prod.descripcion;
        document.getElementById('productoCategoria').value = prod.categoria;
        document.getElementById('productoStock').value = prod.stock;
        document.getElementById('productoPrecio').value = prod.precio;
        document.getElementById('productoStockMinimo').value = prod.stockMinimo;

        document.getElementById('productoModalTitle').textContent = 'Editar Producto';
        this.cargarCategoriaSelect();
        const modal = new bootstrap.Modal(document.getElementById('productoModal'));
        modal.show();
    }

    guardarProducto() {
        const codigo = document.getElementById('productoCodigo').value.trim();
        const nombre = document.getElementById('productoNombre').value.trim();
        const descripcion = document.getElementById('productoDescripcion').value.trim();
        const categoria = document.getElementById('productoCategoria').value;
        const stock = parseInt(document.getElementById('productoStock').value);
        const precio = parseFloat(document.getElementById('productoPrecio').value);
        const stockMinimo = parseInt(document.getElementById('productoStockMinimo').value);

        // Validaciones
        if (!codigo || !nombre || !categoria) {
            this.mostrarNotificacion('Completa todos los campos obligatorios', 'warning');
            return;
        }

        if (this.productoEditando !== null) {
            // Editar existente
            this.productos[this.productoEditando] = {
                codigo,
                nombre,
                descripcion,
                categoria,
                stock,
                precio,
                stockMinimo,
                fechaCreacion: this.productos[this.productoEditando].fechaCreacion,
                fechaActualizacion: new Date().toLocaleString()
            };
            this.mostrarNotificacion('Producto actualizado correctamente', 'success');
        } else {
            // Nuevo producto
            if (this.productos.some(p => p.codigo === codigo)) {
                this.mostrarNotificacion('El código de producto ya existe', 'danger');
                return;
            }

            this.productos.push({
                codigo,
                nombre,
                descripcion,
                categoria,
                stock,
                precio,
                stockMinimo,
                fechaCreacion: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            });
            this.mostrarNotificacion('Producto creado correctamente', 'success');
        }

        this.guardarDatos();
        this.cargarProductos();
        bootstrap.Modal.getInstance(document.getElementById('productoModal')).hide();
    }

    eliminarProducto(index) {
        if (confirm(`¿Deseas eliminar "${this.productos[index].nombre}"?`)) {
            this.productos.splice(index, 1);
            this.guardarDatos();
            this.cargarProductos();
            this.mostrarNotificacion('Producto eliminado correctamente', 'success');
        }
    }

    filterProductos() {
        const search = document.getElementById('searchProductos').value.toLowerCase();
        const categoria = document.getElementById('filterCategoria').value;

        document.querySelectorAll('#productosTableBody tr').forEach(row => {
            const nombre = row.cells[1].textContent.toLowerCase();
            const cat = row.cells[2].textContent;
            
            const matchSearch = nombre.includes(search);
            const matchCategoria = !categoria || cat.includes(categoria);

            row.style.display = (matchSearch && matchCategoria) ? '' : 'none';
        });
    }

    actualizarFiltros() {
        const select = document.getElementById('filterCategoria');
        const categoriasFiltro = [...new Set(this.productos.map(p => p.categoria))];
        const actualCategoria = select.value;

        select.innerHTML = '<option value="">Todas las categorías</option>';
        categoriasFiltro.forEach(cat => {
            select.innerHTML += `<option value="${cat}">${cat}</option>`;
        });

        select.value = actualCategoria;
    }

    // =============================================
    // CRUD CATEGORÍAS
    // =============================================

    cargarCategorias() {
        if (this.categorias.length === 0) {
            this.inicializarCategorias();
        }

        const container = document.getElementById('categoriasContainer');
        container.innerHTML = '';

        this.categorias.forEach((cat, index) => {
            const productosEnCat = this.productos.filter(p => p.categoria === cat.nombre).length;
            container.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="categoria-card">
                        <h6>${cat.nombre}</h6>
                        <p class="text-muted small">${cat.descripcion || 'Sin descripción'}</p>
                        <div class="categoria-badge mb-2">
                            ${productosEnCat} productos
                        </div>
                        <button class="btn btn-sm btn-danger mt-2" onclick="app.eliminarCategoria(${index})">
                            <i class="bi bi-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
            `;
        });
    }

    cargarCategoriaSelect() {
        if (this.categorias.length === 0) {
            this.inicializarCategorias();
        }

        const select = document.getElementById('productoCategoria');
        select.innerHTML = '';
        this.categorias.forEach(cat => {
            select.innerHTML += `<option value="${cat.nombre}">${cat.nombre}</option>`;
        });
    }

    openCategoriaModal() {
        document.getElementById('categoriaForm').reset();
        const modal = new bootstrap.Modal(document.getElementById('categoriaModal'));
        modal.show();
    }

    guardarCategoria() {
        const nombre = document.getElementById('categoriaNombre').value.trim();
        const descripcion = document.getElementById('categoriaDescripcion').value.trim();

        if (!nombre) {
            this.mostrarNotificacion('El nombre es obligatorio', 'warning');
            return;
        }

        if (this.categorias.some(c => c.nombre === nombre)) {
            this.mostrarNotificacion('La categoría ya existe', 'danger');
            return;
        }

        this.categorias.push({
            nombre,
            descripcion,
            fechaCreacion: new Date().toLocaleString()
        });

        this.guardarDatos();
        this.mostrarNotificacion('Categoría creada correctamente', 'success');
        this.cargarCategorias();
        bootstrap.Modal.getInstance(document.getElementById('categoriaModal')).hide();
    }

    eliminarCategoria(index) {
        const nombre = this.categorias[index].nombre;
        if (this.productos.some(p => p.categoria === nombre)) {
            this.mostrarNotificacion('No puedes eliminar una categoría que tiene productos', 'danger');
            return;
        }

        if (confirm(`¿Deseas eliminar la categoría "${nombre}"?`)) {
            this.categorias.splice(index, 1);
            this.guardarDatos();
            this.cargarCategorias();
            this.mostrarNotificacion('Categoría eliminada correctamente', 'success');
        }
    }

    inicializarCategorias() {
        this.categorias = [
            { nombre: 'Electrónica', descripcion: 'Productos electrónicos', fechaCreacion: new Date().toLocaleString() },
            { nombre: 'Ropa', descripcion: 'Prendas de vestir', fechaCreacion: new Date().toLocaleString() },
            { nombre: 'Alimentos', descripcion: 'Productos alimenticios', fechaCreacion: new Date().toLocaleString() },
            { nombre: 'Muebles', descripcion: 'Artículos de mobiliario', fechaCreacion: new Date().toLocaleString() },
            { nombre: 'Otros', descripcion: 'Productos varios', fechaCreacion: new Date().toLocaleString() }
        ];
        this.guardarDatos();
    }

    // =============================================
    // GESTIÓN DE MOVIMIENTOS
    // =============================================

    cargarMovimientos() {
        this.actualizarHistorialMovimientos();
        this.cargarSelectProductos();
    }

    cargarSelectProductos() {
        const select = document.getElementById('productoMovimiento');
        select.innerHTML = '<option value="">Seleccionar producto...</option>';
        this.productos.forEach((prod, index) => {
            select.innerHTML += `<option value="${index}">${prod.nombre} (Stock: ${prod.stock})</option>`;
        });
    }

    registrarMovimiento() {
        const tipo = document.getElementById('tipoMovimiento').value;
        const productoIndex = parseInt(document.getElementById('productoMovimiento').value);
        const cantidad = parseInt(document.getElementById('cantidadMovimiento').value);
        const notas = document.getElementById('notasMovimiento').value.trim();

        if (!tipo || productoIndex === '' || !cantidad || cantidad <= 0) {
            this.mostrarNotificacion('Completa todos los campos correctamente', 'warning');
            return;
        }

        const producto = this.productos[productoIndex];

        // Validar salida no exceda stock
        if (tipo === 'salida' && cantidad > producto.stock) {
            this.mostrarNotificacion(`Stock insuficiente. Disponible: ${producto.stock}`, 'danger');
            return;
        }

        // Calcular monto de la venta
        const monto = tipo === 'salida' ? cantidad * producto.precio : 0;
        const stockAnterior = producto.stock;

        // Actualizar stock
        if (tipo === 'entrada') {
            producto.stock += cantidad;
        } else {
            producto.stock -= cantidad;
        }

        // Registrar movimiento con monto
        this.movimientos.push({
            id: Date.now(),
            tipo,
            productoNombre: producto.nombre,
            productoCodigo: producto.codigo,
            productoCategoria: producto.categoria,
            cantidad,
            precio: producto.precio,
            monto: monto,
            stockAnterior: stockAnterior,
            stockNuevo: producto.stock,
            notas,
            usuario: this.currentUser.role,
            fecha: new Date().toLocaleString()
        });

        this.guardarDatos();
        document.getElementById('movimientoForm').reset();
        this.mostrarNotificacion(`Movimiento de ${tipo} registrado correctamente`, 'success');
        this.actualizarHistorialMovimientos();
        this.cargarProductos();
        this.actualizarDashboard();
    }

    actualizarHistorialMovimientos() {
        const container = document.getElementById('historialMovimientos');
        container.innerHTML = '';

        if (this.movimientos.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin movimientos registrados</p>';
            return;
        }

        // Mostrar últimos 20 movimientos
        [...this.movimientos].reverse().slice(0, 20).forEach(mov => {
            const tipoClass = mov.tipo;
            const tipoTexto = mov.tipo === 'entrada' ? '↓ ENTRADA' : '↑ VENTA';
            const colorCantidad = mov.tipo === 'entrada' ? 'text-success' : 'text-danger';

            let montoHTML = '';
            if (mov.tipo === 'salida' && mov.monto > 0) {
                montoHTML = `
                    <div class="mt-2 p-2 bg-light rounded">
                        <strong class="text-success">💰 Venta: $${mov.monto.toFixed(2)}</strong><br>
                        <small class="text-muted">${mov.cantidad} × $${mov.precio.toFixed(2)}</small>
                    </div>
                `;
            }

            container.innerHTML += `
                <div class="movimiento-item ${tipoClass}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <span class="movimiento-tipo ${tipoClass}">${tipoTexto}</span>
                            <strong class="ms-2">${mov.productoNombre}</strong>
                        </div>
                        <span class="badge bg-secondary">${mov.productoCodigo}</span>
                    </div>
                    <div class="mt-2">
                        <p class="mb-1">Cantidad: <span class="${colorCantidad} fw-bold">${mov.cantidad}</span></p>
                        <small class="text-muted">Stock: ${mov.stockAnterior} → ${mov.stockNuevo}</small>
                    </div>
                    ${montoHTML}
                    ${mov.notas ? `<p class="mb-0 mt-2 text-muted small"><i class="bi bi-chat"></i> ${mov.notas}</p>` : ''}
                    <div class="movimiento-fecha">
                        <i class="bi bi-clock"></i> ${mov.fecha}
                    </div>
                </div>
            `;
        });
    }

    // =============================================
    // DASHBOARD
    // =============================================

    actualizarDashboard() {
        // Estadísticas
        const totalProductos = this.productos.length;
        const totalStock = this.productos.reduce((sum, p) => sum + p.stock, 0);
        const bajoStock = this.productos.filter(p => p.stock <= p.stockMinimo).length;
        const totalMovimientos = this.movimientos.length;
        
        // Calcular ingresos por ventas - validar que monto sea un número
        const ingresoVentas = this.movimientos
            .filter(m => m.tipo === 'salida')
            .reduce((sum, m) => {
                const monto = typeof m.monto === 'number' ? m.monto : 0;
                return sum + monto;
            }, 0);

        document.getElementById('statTotalProductos').textContent = totalProductos;
        document.getElementById('statTotalStock').textContent = totalStock;
        document.getElementById('statBajoStock').textContent = bajoStock;
        document.getElementById('statIngresoVentas').textContent = '$' + ingresoVentas.toFixed(2);

        // Productos más movidos
        this.mostrarProductosMasMovidos();

        // Productos con mayor ingreso
        this.mostrarProductosIngresos();
    }

    mostrarProductosMasMovidos() {
        const container = document.getElementById('topProductosContainer');
        
        const conteoMovimientos = {};
        this.movimientos.forEach(mov => {
            conteoMovimientos[mov.productoCodigo] = (conteoMovimientos[mov.productoCodigo] || 0) + mov.cantidad;
        });

        const top = Object.entries(conteoMovimientos)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        if (top.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin movimientos aún</p>';
            return;
        }

        container.innerHTML = top.map(([codigo, cant]) => {
            const prod = this.productos.find(p => p.codigo === codigo);
            return `
                <div class="movimiento-card">
                    <div class="d-flex justify-content-between align-items-center">
                        <span>${prod?.nombre || codigo}</span>
                        <span class="badge bg-info">${cant} movimientos</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    mostrarProductosBajoStock() {
        const container = document.getElementById('bajoStockContainer');
        
        const bajo = this.productos.filter(p => p.stock <= p.stockMinimo);

        if (bajo.length === 0) {
            container.innerHTML = '<p class="text-success"><i class="bi bi-check-circle"></i> Todo en orden</p>';
            return;
        }

        container.innerHTML = bajo.map(prod => `
            <div class="movimiento-card">
                <div class="d-flex justify-content-between align-items-center">
                    <span>${prod.nombre}</span>
                    <span class="badge bg-danger">${prod.stock}/${prod.stockMinimo}</span>
                </div>
            </div>
        `).join('');
    }

    mostrarProductosIngresos() {
        const container = document.getElementById('productosIngresoContainer');
        
        // Agrupar ingresos por producto - solo contar ventas con monto válido
        const ingresosPorProducto = {};
        this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number').forEach(venta => {
            if (!ingresosPorProducto[venta.productoCodigo]) {
                ingresosPorProducto[venta.productoCodigo] = {
                    nombre: venta.productoNombre,
                    cantidad: 0,
                    ingreso: 0,
                    ventas: 0
                };
            }
            ingresosPorProducto[venta.productoCodigo].cantidad += venta.cantidad;
            ingresosPorProducto[venta.productoCodigo].ingreso += venta.monto;
            ingresosPorProducto[venta.productoCodigo].ventas += 1;
        });

        const top = Object.values(ingresosPorProducto)
            .sort((a, b) => b.ingreso - a.ingreso)
            .slice(0, 5);

        if (top.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin ventas aún</p>';
            return;
        }

        container.innerHTML = top.map(prod => `
            <div class="movimiento-card">
                <div class="d-flex justify-content-between align-items-center">
                    <span>${prod.nombre}</span>
                    <span class="badge bg-success fw-bold">$${prod.ingreso.toFixed(2)}</span>
                </div>
                <small class="text-muted">${prod.ventas} ventas - ${prod.cantidad} unidades</small>
            </div>
        `).join('');
    }

    // =============================================
    // REPORTES
    // =============================================

    generarReportes() {
        this.generarReporteProductos();
        this.generarReporteMovimientos();
        this.generarReporteVentas();
        this.generarReporteVentasPorCategoria();
        this.generarDetalleVentas();
        
        // Generar gráficas después de un pequeño delay
        setTimeout(() => {
            this.generarGraficaVentasFecha();
            this.generarGraficaVentasCategoria();
            this.generarGraficaProductosVendidos();
            this.generarGraficaStockCategoria();
            this.generarGraficaIngresosMovimientos();
        }, 100);
    }

    generarReporteProductos() {
        const container = document.getElementById('reporteProductos');
        
        let html = `
            <ul class="list-unstyled">
                <li class="movimiento-card">
                    <strong>Total de Productos:</strong> ${this.productos.length}
                </li>
                <li class="movimiento-card">
                    <strong>Stock Total:</strong> ${this.productos.reduce((s, p) => s + p.stock, 0)} unidades
                </li>
                <li class="movimiento-card">
                    <strong>Valor Total Inventario:</strong> <span class="text-success fw-bold">$${(this.productos.reduce((s, p) => s + (p.stock * p.precio), 0)).toFixed(2)}</span>
                </li>
                <li class="movimiento-card">
                    <strong>Productos Bajo Stock:</strong> ${this.productos.filter(p => p.stock <= p.stockMinimo).length}
                </li>
                <li class="movimiento-card">
                    <strong>Precio Promedio:</strong> $${(this.productos.length > 0 ? this.productos.reduce((s, p) => s + p.precio, 0) / this.productos.length : 0).toFixed(2)}
                </li>
            </ul>
        `;

        container.innerHTML = html;
    }

    generarReporteMovimientos() {
        const container = document.getElementById('reporteMovimientos');
        
        const totalEntradas = this.movimientos.filter(m => m.tipo === 'entrada').reduce((s, m) => s + m.cantidad, 0);
        const totalSalidas = this.movimientos.filter(m => m.tipo === 'salida').reduce((s, m) => s + m.cantidad, 0);

        let html = `
            <ul class="list-unstyled">
                <li class="movimiento-card">
                    <strong>Total Movimientos:</strong> ${this.movimientos.length}
                </li>
                <li class="movimiento-card">
                    <strong>Total Entradas:</strong> <span class="text-success fw-bold">${totalEntradas} unidades</span>
                </li>
                <li class="movimiento-card">
                    <strong>Total Salidas:</strong> <span class="text-danger fw-bold">${totalSalidas} unidades</span>
                </li>
                <li class="movimiento-card">
                    <strong>Balance:</strong> <span class="${totalEntradas - totalSalidas >= 0 ? 'text-success' : 'text-danger'} fw-bold">${totalEntradas - totalSalidas} unidades</span>
                </li>
                <li class="movimiento-card">
                    <strong>Movimientos por Usuario:</strong><br>
                    Admin: ${this.movimientos.filter(m => m.usuario === 'admin').length}<br>
                    Empleado: ${this.movimientos.filter(m => m.usuario === 'empleado').length}
                </li>
            </ul>
        `;

        container.innerHTML = html;
    }

    generarReporteVentas() {
        const container = document.getElementById('reporteVentas');
        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');

        if (ventas.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin ventas registradas</p>';
            return;
        }

        const totalVentas = ventas.reduce((sum, v) => sum + v.monto, 0);
        const totalUnidades = ventas.reduce((sum, v) => sum + v.cantidad, 0);
        const promedioVenta = totalVentas / ventas.length;

        let html = `
            <ul class="list-unstyled">
                <li class="movimiento-card">
                    <strong>Total de Ventas:</strong> ${ventas.length}
                </li>
                <li class="movimiento-card">
                    <strong>Total Unidades Vendidas:</strong> <span class="text-info fw-bold">${totalUnidades}</span>
                </li>
                <li class="movimiento-card">
                    <strong>Ingresos Totales:</strong> <span class="text-success fw-bold">$${totalVentas.toFixed(2)}</span>
                </li>
                <li class="movimiento-card">
                    <strong>Venta Promedio:</strong> $${promedioVenta.toFixed(2)}
                </li>
                <li class="movimiento-card">
                    <strong>Venta Mayor:</strong> $${Math.max(...ventas.map(v => v.monto)).toFixed(2)}
                </li>
            </ul>
        `;

        container.innerHTML = html;
    }

    generarReporteVentasPorCategoria() {
        const container = document.getElementById('reporteVentasCategoria');
        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');

        if (ventas.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin ventas registradas</p>';
            return;
        }

        // Agrupar ventas por categoría
        const categorias = {};
        ventas.forEach(venta => {
            if (!categorias[venta.productoCategoria]) {
                categorias[venta.productoCategoria] = {
                    cantidad: 0,
                    monto: 0,
                    ventas: 0
                };
            }
            categorias[venta.productoCategoria].cantidad += venta.cantidad;
            categorias[venta.productoCategoria].monto += venta.monto;
            categorias[venta.productoCategoria].ventas += 1;
        });

        let html = '<table class="table table-sm table-hover"><thead><tr><th>Categoría</th><th>Ventas</th><th>Unidades</th><th>Ingresos</th></tr></thead><tbody>';

        Object.entries(categorias).forEach(([cat, data]) => {
            html += `
                <tr>
                    <td><strong>${cat}</strong></td>
                    <td>${data.ventas}</td>
                    <td>${data.cantidad}</td>
                    <td><span class="badge bg-success">$${data.monto.toFixed(2)}</span></td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        container.innerHTML = html;
    }

    generarDetalleVentas() {
        const container = document.getElementById('detalleVentasTable');
        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');

        if (ventas.length === 0) {
            container.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Sin ventas registradas</td></tr>';
            return;
        }

        container.innerHTML = '';
        let totalGeneral = 0;

        [...ventas].reverse().forEach(venta => {
            totalGeneral += venta.monto;
            container.innerHTML += `
                <tr>
                    <td><small>${venta.fecha}</small></td>
                    <td><strong>${venta.productoNombre}</strong></td>
                    <td><span class="badge bg-secondary">${venta.productoCodigo}</span></td>
                    <td>${venta.productoCategoria}</td>
                    <td>${venta.cantidad}</td>
                    <td>$${venta.precio.toFixed(2)}</td>
                    <td><span class="badge bg-success fw-bold">$${venta.monto.toFixed(2)}</span></td>
                </tr>
            `;
        });

        // Agregar fila de total
        if (ventas.length > 0) {
            container.innerHTML += `
                <tr class="table-light fw-bold bg-light" style="border-top: 2px solid #dee2e6;">
                    <td colspan="6" class="text-end">TOTAL GENERAL:</td>
                    <td><span class="badge bg-success fw-bold" style="font-size: 1rem;">$${totalGeneral.toFixed(2)}</span></td>
                </tr>
            `;
        }
    }

    // =============================================
    // GRÁFICAS ESTADÍSTICAS
    // =============================================

    generarGraficaVentasFecha() {
        const canvasElement = document.getElementById('chartVentasFecha');
        if (!canvasElement) return;

        // Destruir gráfica anterior si existe
        const ctx = canvasElement.getContext('2d');
        if (this.chartVentasFecha) {
            this.chartVentasFecha.destroy();
        }

        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
        
        // Agrupar ventas por fecha
        const ventasPorFecha = {};
        ventas.forEach(venta => {
            const fecha = venta.fecha.split(' ')[0]; // Extraer solo la fecha
            if (!ventasPorFecha[fecha]) {
                ventasPorFecha[fecha] = 0;
            }
            ventasPorFecha[fecha] += venta.monto;
        });

        const fechas = Object.keys(ventasPorFecha).sort();
        const montos = fechas.map(f => ventasPorFecha[f]);

        this.chartVentasFecha = new Chart(ctx, {
            type: 'line',
            data: {
                labels: fechas,
                datasets: [{
                    label: 'Ingresos por Fecha ($)',
                    data: montos,
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#27ae60',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Ingresos ($)'
                        }
                    }
                }
            }
        });
    }

    generarGraficaVentasCategoria() {
        const canvasElement = document.getElementById('chartVentasCategoria');
        if (!canvasElement) return;

        const ctx = canvasElement.getContext('2d');
        if (this.chartVentasCategoria) {
            this.chartVentasCategoria.destroy();
        }

        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
        
        const categorias = {};
        ventas.forEach(venta => {
            if (!categorias[venta.productoCategoria]) {
                categorias[venta.productoCategoria] = 0;
            }
            categorias[venta.productoCategoria] += venta.monto;
        });

        const colores = ['#3498db', '#27ae60', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#34495e', '#e67e22'];
        const nombresCategoria = Object.keys(categorias);
        const montosCategoria = Object.values(categorias);

        this.chartVentasCategoria = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: nombresCategoria,
                datasets: [{
                    data: montosCategoria,
                    backgroundColor: colores.slice(0, nombresCategoria.length),
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    generarGraficaProductosVendidos() {
        const canvasElement = document.getElementById('chartProductosVendidos');
        if (!canvasElement) return;

        const ctx = canvasElement.getContext('2d');
        if (this.chartProductosVendidos) {
            this.chartProductosVendidos.destroy();
        }

        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
        
        // Agrupar ventas por producto
        const productoVentas = {};
        ventas.forEach(venta => {
            if (!productoVentas[venta.productoNombre]) {
                productoVentas[venta.productoNombre] = {
                    cantidad: 0,
                    monto: 0
                };
            }
            productoVentas[venta.productoNombre].cantidad += venta.cantidad;
            productoVentas[venta.productoNombre].monto += venta.monto;
        });

        // Obtener top 5 productos
        const top5 = Object.entries(productoVentas)
            .sort((a, b) => b[1].cantidad - a[1].cantidad)
            .slice(0, 5);

        const productos = top5.map(p => p[0]);
        const cantidades = top5.map(p => p[1].cantidad);

        this.chartProductosVendidos = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: productos,
                datasets: [{
                    label: 'Cantidad Vendida',
                    data: cantidades,
                    backgroundColor: '#3498db',
                    borderColor: '#2980b9',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Cantidad'
                        }
                    }
                }
            }
        });
    }

    generarGraficaStockCategoria() {
        const canvasElement = document.getElementById('chartStockCategoria');
        if (!canvasElement) return;

        const ctx = canvasElement.getContext('2d');
        if (this.chartStockCategoria) {
            this.chartStockCategoria.destroy();
        }

        // Agrupar stock por categoría
        const stockPorCategoria = {};
        this.productos.forEach(producto => {
            if (!stockPorCategoria[producto.categoria]) {
                stockPorCategoria[producto.categoria] = 0;
            }
            stockPorCategoria[producto.categoria] += producto.stock;
        });

        const categorias = Object.keys(stockPorCategoria);
        const stocks = Object.values(stockPorCategoria);

        this.chartStockCategoria = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: categorias,
                datasets: [{
                    label: 'Stock Disponible (unidades)',
                    data: stocks,
                    backgroundColor: '#27ae60',
                    borderColor: '#229954',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Stock (unidades)'
                        }
                    }
                }
            }
        });
    }

    generarGraficaIngresosMovimientos() {
        const canvasElement = document.getElementById('chartIngresosMovimientos');
        if (!canvasElement) return;

        const ctx = canvasElement.getContext('2d');
        if (this.chartIngresosMovimientos) {
            this.chartIngresosMovimientos.destroy();
        }

        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
        const totalIngresos = ventas.reduce((sum, v) => sum + v.monto, 0);
        const totalMovimientos = this.movimientos.length;
        const movimientosEntrada = this.movimientos.filter(m => m.tipo === 'entrada').length;
        const movimientosSalida = this.movimientos.filter(m => m.tipo === 'salida').length;

        this.chartIngresosMovimientos = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Ingresos Totales ($)', 'Movimientos Entrada', 'Movimientos Salida', 'Total Movimientos'],
                datasets: [{
                    label: 'Valores',
                    data: [totalIngresos, movimientosEntrada, movimientosSalida, totalMovimientos],
                    backgroundColor: ['#27ae60', '#3498db', '#e74c3c', '#f39c12'],
                    borderColor: ['#229954', '#2980b9', '#c0392b', '#d68910'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Valores'
                        }
                    }
                }
            }
        });
    }

    

    exportarJSON() {
        const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
        const totalVentas = ventas.reduce((sum, v) => sum + v.monto, 0);

        const datos = {
            productos: this.productos,
            categorias: this.categorias,
            movimientos: this.movimientos,
            resumenVentas: {
                totalVentas: ventas.length,
                totalUnidades: ventas.reduce((sum, v) => sum + v.cantidad, 0),
                ingresosTotales: totalVentas,
                movimientosTotal: this.movimientos.length
            },
            fechaExportacion: new Date().toLocaleString()
        };

        const dataStr = JSON.stringify(datos, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `inventario_${new Date().toISOString()}.json`;
        link.click();
        URL.revokeObjectURL(url);

        this.mostrarNotificacion('Datos exportados correctamente', 'success');
    }

    exportarCSV() {
        let csv = 'TIPO,FECHA,PRODUCTO,CODIGO,CATEGORIA,CANTIDAD,PRECIO_UNITARIO,MONTO,STOCK_ANTERIOR,STOCK_NUEVO,NOTAS\n';
        
        this.movimientos.forEach(mov => {
            const monto = mov.monto || '';
            const notas = (mov.notas || '').replace(/"/g, '""'); // Escapar comillas
            csv += `"${mov.tipo}","${mov.fecha}","${mov.productoNombre}","${mov.productoCodigo}","${mov.productoCategoria}",${mov.cantidad},${mov.precio || ''},${monto},${mov.stockAnterior},${mov.stockNuevo},"${notas}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `inventario_movimientos_${new Date().toISOString()}.csv`);
        link.click();
        URL.revokeObjectURL(url);

        this.mostrarNotificacion('CSV exportado correctamente', 'success');
    }

    exportarExcel() {
        try {
            // Generar contenido Excel en formato HTML que Excel entiende
            let html = `
                <html xmlns:x="urn:schemas-microsoft-com:office:excel">
                    <head>
                        <meta charset="UTF-8">
                        <style>
                            table { border-collapse: collapse; width: 100%; }
                            th { background-color: #2c3e50; color: white; padding: 10px; text-align: left; border: 1px solid #ddd; }
                            td { padding: 8px; border: 1px solid #ddd; }
                            tr:nth-child(even) { background-color: #f2f2f2; }
                            .titulo { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
                            .resumen { margin-bottom: 20px; }
                        </style>
                    </head>
                    <body>
                        <div class="titulo">REPORTE DE INVENTARIO - ${new Date().toLocaleString()}</div>
                        
                        <div class="resumen">
                            <h3>RESUMEN GENERAL</h3>
                            <table>
                                <tr>
                                    <th>Métrica</th>
                                    <th>Valor</th>
                                </tr>
                                <tr>
                                    <td>Total Productos</td>
                                    <td>${this.productos.length}</td>
                                </tr>
                                <tr>
                                    <td>Stock Total</td>
                                    <td>${this.productos.reduce((s, p) => s + p.stock, 0)}</td>
                                </tr>
                                <tr>
                                    <td>Valor Total Inventario</td>
                                    <td>$${(this.productos.reduce((s, p) => s + (p.stock * p.precio), 0)).toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td>Total Movimientos</td>
                                    <td>${this.movimientos.length}</td>
                                </tr>
            `;

            // Agregar resumen de ventas
            const ventas = this.movimientos.filter(m => m.tipo === 'salida' && typeof m.monto === 'number');
            const totalVentas = ventas.reduce((sum, v) => sum + v.monto, 0);
            
            html += `
                                <tr>
                                    <td>Total Ventas</td>
                                    <td>${ventas.length}</td>
                                </tr>
                                <tr>
                                    <td>Ingresos Totales</td>
                                    <td>$${totalVentas.toFixed(2)}</td>
                                </tr>
                            </table>
                        </div>

                        <div class="resumen">
                            <h3>REGISTRO DE PRODUCTOS</h3>
                            <table>
                                <tr>
                                    <th>Código</th>
                                    <th>Nombre</th>
                                    <th>Categoría</th>
                                    <th>Stock</th>
                                    <th>Precio</th>
                                    <th>Stock Mínimo</th>
                                    <th>Valor Total</th>
                                </tr>
            `;

            this.productos.forEach(prod => {
                html += `
                    <tr>
                        <td>${prod.codigo}</td>
                        <td>${prod.nombre}</td>
                        <td>${prod.categoria}</td>
                        <td>${prod.stock}</td>
                        <td>$${prod.precio.toFixed(2)}</td>
                        <td>${prod.stockMinimo}</td>
                        <td>$${(prod.stock * prod.precio).toFixed(2)}</td>
                    </tr>
                `;
            });

            html += `
                            </table>
                        </div>

                        <div class="resumen">
                            <h3>REGISTRO DE MOVIMIENTOS</h3>
                            <table>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Tipo</th>
                                    <th>Producto</th>
                                    <th>Código</th>
                                    <th>Categoría</th>
                                    <th>Cantidad</th>
                                    <th>Precio</th>
                                    <th>Monto</th>
                                    <th>Stock Anterior</th>
                                    <th>Stock Nuevo</th>
                                </tr>
            `;

            this.movimientos.forEach(mov => {
                const monto = mov.monto || '';
                html += `
                    <tr>
                        <td>${mov.fecha}</td>
                        <td>${mov.tipo}</td>
                        <td>${mov.productoNombre}</td>
                        <td>${mov.productoCodigo}</td>
                        <td>${mov.productoCategoria || '-'}</td>
                        <td>${mov.cantidad}</td>
                        <td>$${mov.precio ? mov.precio.toFixed(2) : '0.00'}</td>
                        <td>${monto ? '$' + Number(monto).toFixed(2) : '-'}</td>
                        <td>${mov.stockAnterior}</td>
                        <td>${mov.stockNuevo}</td>
                    </tr>
                `;
            });

            html += `
                            </table>
                        </div>

                        <div class="resumen">
                            <h3>RESUMEN DE VENTAS POR CATEGORÍA</h3>
                            <table>
                                <tr>
                                    <th>Categoría</th>
                                    <th>Número de Ventas</th>
                                    <th>Unidades Vendidas</th>
                                    <th>Ingresos Totales</th>
                                </tr>
            `;

            // Agrupar ventas por categoría
            const categorias = {};
            ventas.forEach(venta => {
                if (!categorias[venta.productoCategoria]) {
                    categorias[venta.productoCategoria] = {
                        cantidad: 0,
                        monto: 0,
                        ventas: 0
                    };
                }
                categorias[venta.productoCategoria].cantidad += venta.cantidad;
                categorias[venta.productoCategoria].monto += venta.monto;
                categorias[venta.productoCategoria].ventas += 1;
            });

            Object.entries(categorias).forEach(([cat, data]) => {
                html += `
                    <tr>
                        <td>${cat}</td>
                        <td>${data.ventas}</td>
                        <td>${data.cantidad}</td>
                        <td>$${data.monto.toFixed(2)}</td>
                    </tr>
                `;
            });

            html += `
                            </table>
                        </div>
                    </body>
                </html>
            `;

            // Crear blob y descargar
            const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=UTF-8' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.download = `inventario_reporte_${new Date().toISOString().slice(0, 10)}.xls`;
            link.click();
            URL.revokeObjectURL(url);

            this.mostrarNotificacion('Excel exportado correctamente', 'success');
        } catch (error) {
            console.error('Error exportando Excel:', error);
            this.mostrarNotificacion('Error al exportar Excel', 'danger');
        }
    }

    limpiarTodo() {
        if (confirm('⚠️ ADVERTENCIA: Esto eliminará TODOS los datos. ¿Estás seguro?')) {
            if (confirm('Esta acción NO se puede deshacer. ¿Continuar?')) {
                this.productos = [];
                this.movimientos = [];
                this.categorias = [];
                this.guardarDatos();
                this.mostrarNotificacion('Todos los datos han sido eliminados', 'success');
                this.logout();
            }
        }
    }

    // =============================================
    // PERSISTENCIA - localStorage
    // =============================================

    guardarDatos() {
        const datos = {
            productos: this.productos,
            categorias: this.categorias,
            movimientos: this.movimientos
        };
        localStorage.setItem('inventarioData', JSON.stringify(datos));
    }

    cargarDatos() {
        const datosStr = localStorage.getItem('inventarioData');
        
        if (datosStr) {
            try {
                const datos = JSON.parse(datosStr);
                this.productos = datos.productos || [];
                this.categorias = datos.categorias || [];
                this.movimientos = datos.movimientos || [];
            } catch (e) {
                console.error('Error al cargar datos:', e);
                this.cargarDatosInicial();
            }
        } else {
            this.cargarDatosInicial();
        }
    }

    cargarDatosInicial() {
        this.inicializarCategorias();
        
        // Datos de ejemplo
        this.productos = [
            {
                codigo: 'ELEC001',
                nombre: 'Laptop HP 15"',
                descripcion: 'Laptop con procesador Intel i5',
                categoria: 'Electrónica',
                stock: 5,
                precio: 799.99,
                stockMinimo: 2,
                fechaCreacion: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            },
            {
                codigo: 'ROPA001',
                nombre: 'Camiseta Básica',
                descripcion: 'Camiseta de algodón básica',
                categoria: 'Ropa',
                stock: 1,
                precio: 19.99,
                stockMinimo: 5,
                fechaCreacion: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            },
            {
                codigo: 'ALIM001',
                nombre: 'Arroz Integral 1kg',
                descripcion: 'Arroz integral de alta calidad',
                categoria: 'Alimentos',
                stock: 50,
                precio: 4.99,
                stockMinimo: 10,
                fechaCreacion: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            }
        ];

        this.guardarDatos();
    }

    // =============================================
    // UTILIDADES
    // =============================================

    mostrarNotificacion(mensaje, tipo = 'info') {
        try {
            // Crear elemento de notificación
            const notif = document.createElement('div');
            notif.className = `alert alert-${tipo} alert-dismissible fade show`;
            notif.setAttribute('role', 'alert');
            notif.innerHTML = `
                ${mensaje}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;

            // Insertar en la página
            const navbar = document.querySelector('nav');
            if (navbar) {
                const wrapper = document.createElement('div');
                wrapper.style.cssText = 'position: fixed; top: 70px; right: 20px; z-index: 9999; max-width: 400px; animation: slideIn 0.3s ease-in;';
                wrapper.appendChild(notif);
                document.body.appendChild(wrapper);

                // Eliminar después de 5 segundos
                setTimeout(() => {
                    try {
                        if (bootstrap?.Alert) {
                            new bootstrap.Alert(notif).close();
                        }
                        wrapper.remove();
                    } catch (e) {
                        wrapper.remove();
                    }
                }, 5000);
            }
        } catch (error) {
            console.error('Error mostrando notificación:', error);
        }
    }

    mostrarLogin() {
        document.getElementById('mainContainer').style.display = 'none';
        const loginModalElement = document.getElementById('loginModal');
        
        // Remover instancia anterior si existe
        const existingModal = bootstrap.Modal.getInstance(loginModalElement);
        if (existingModal) {
            existingModal.dispose();
        }
        
        const loginModal = new bootstrap.Modal(loginModalElement, {
            backdrop: 'static',
            keyboard: false
        });
        loginModal.show();
    }
}

// =============================================
// INICIAR APLICACIÓN
// =============================================

const app = new InventarioApp();
