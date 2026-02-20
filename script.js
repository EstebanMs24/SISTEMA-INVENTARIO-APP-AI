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
        this.empleados = [];
        this.clientes = [];
        this.productoEditando = null;
        this.carrito = [];
        this.productoSeleccionado = null;
        this.darkMode = false;
        this.historialPrecios = {};
        this.filtrosAvanzadosActivos = false;
        this.empleadoEditando = null;
        this.clienteEditando = null;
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

            // Inicializar EmailJS (usar Public Key)
            if (typeof emailjs !== 'undefined') {
                emailjs.init('SIST_INVENT_APP_001'); // ID público para envios básicos
            }

            // Cargar datos del localStorage
            this.cargarDatos();
            
            // Cargar dark mode
            this.cargarDarkMode();
            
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
                this.actualizarContadorCarrito();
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
            } else if (viewName === 'empleados') {
                setTimeout(() => this.cargarEmpleados(), 100);
            } else if (viewName === 'clientes') {
                setTimeout(() => this.cargarClientes(), 100);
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
            this.mostrarAlertas();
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
                <tr style="cursor: pointer;" onclick="app.abrirDetalleProducto(${index})" title="Click para ver detalles" data-producto="${JSON.stringify(prod).replace(/"/g, '&quot;')}">
                    <td><strong>${prod.codigo}</strong></td>
                    <td>${prod.nombre}</td>
                    <td><span class="badge bg-secondary">${prod.categoria}</span></td>
                    <td><strong>${prod.stock}</strong></td>
                    <td>$${prod.precio.toFixed(2)}</td>
                    <td>${estadoBadge}</td>
                    <td onclick="event.stopPropagation()">${acciones}</td>
                </tr>
            `;
        });

        this.actualizarFiltros();
        this.mostrarAlertas();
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
            const precioAnterior = this.productos[this.productoEditando].precio;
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
            // Registrar cambio de precio si corresponde
            if (precioAnterior !== precio) {
                this.registrarCambioPrice(codigo, precioAnterior, precio);
            }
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

        // Obtener datos del cliente para salidas
        const clienteNombre = tipo === 'salida' ? document.getElementById('clienteNombre').value.trim() : '';
        const clienteCedula = tipo === 'salida' ? document.getElementById('clienteCedula').value.trim() : '';
        const clienteTelefono = tipo === 'salida' ? document.getElementById('clienteTelefono').value.trim() : '';
        const clienteMedioPago = tipo === 'salida' ? document.getElementById('clienteMedioPago').value : '';
        const clienteEmail = tipo === 'salida' ? document.getElementById('clienteEmail').value.trim() : '';

        // Registrar movimiento con información del cliente
        const movimiento = {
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
            fecha: new Date().toLocaleString(),
            // Datos del cliente para facturas
            clienteNombre: clienteNombre,
            clienteCedula: clienteCedula,
            clienteTelefono: clienteTelefono,
            clienteMedioPago: clienteMedioPago,
            clienteEmail: clienteEmail
        };

        this.movimientos.push(movimiento);
        this.guardarDatos();
        document.getElementById('movimientoForm').reset();
        this.mostrarNotificacion(`Movimiento de ${tipo} registrado correctamente`, 'success');
        this.actualizarHistorialMovimientos();
        this.cargarProductos();
        this.actualizarDashboard();
    }

    toggleCamposCliente() {
        const tipo = document.getElementById('tipoMovimiento').value;
        const camposCliente = document.getElementById('camposCliente');
        
        if (tipo === 'salida') {
            camposCliente.style.display = 'block';
        } else {
            camposCliente.style.display = 'none';
        }
    }

    actualizarHistorialMovimientos() {
        const container = document.getElementById('historialMovimientos');
        container.innerHTML = '';

        if (this.movimientos.length === 0) {
            container.innerHTML = '<p class="text-muted">Sin movimientos registrados</p>';
            return;
        }

        // Mostrar últimos 20 movimientos
        [...this.movimientos].reverse().slice(0, 20).forEach((mov, displayIndex) => {
            const actualIndex = this.movimientos.length - displayIndex - 1;
            const tipoClass = mov.tipo;
            const tipoTexto = mov.tipo === 'entrada' ? '↓ ENTRADA' : '↑ VENTA';
            const colorCantidad = mov.tipo === 'entrada' ? 'text-success' : 'text-danger';

            // Determinar estado de la factura - Solo muestra VENTA o ANULADO (sin NOTA CRÉDITO)
            let estadoBadge = '';
            let tipoMovimiento = tipoTexto;
            if (mov.estado === 'anulado' || mov.estado === 'nota_credito') {
                estadoBadge = '<span class="badge bg-danger ms-2">❌ ANULADO</span>';
                tipoMovimiento = '❌ ANULADO';
            }

            let montoHTML = '';
            if (mov.tipo === 'salida' && mov.monto > 0) {
                montoHTML = `
                    <div class="mt-2 p-2 bg-light rounded">
                        <strong class="text-success">💰 Venta: $${mov.monto.toFixed(2)}</strong><br>
                        <small class="text-muted">${mov.cantidad} × $${mov.precio.toFixed(2)}</small>
                    </div>
                `;
            }

            let clienteHTML = '';
            let impresionHTML = '';
            let anularHTML = '';

            if (mov.tipo === 'salida' && mov.clienteCedula) {
                clienteHTML = `
                    <div class="mt-2 p-2 bg-info bg-opacity-10 rounded">
                        <small class="text-info fw-bold">
                            <i class="bi bi-person"></i> ${mov.clienteNombre || 'Cliente sin nombre'}
                        </small><br>
                        <small class="text-muted">Cédula: ${mov.clienteCedula}</small>
                    </div>
                `;
                impresionHTML = `
                    <button type="button" class="btn btn-sm btn-outline-primary mt-2 w-100" onclick="app.imprimirFacturaDesdeHistorial(${actualIndex})">
                        <i class="bi bi-printer"></i> Ver/Imprimir Factura
                    </button>
                `;

                // Mostrar botón de anular solo si la factura está activa
                if (mov.estado !== 'anulado' && mov.estado !== 'nota_credito') {
                    anularHTML = `
                        <button type="button" class="btn btn-sm btn-outline-danger mt-2 w-100" onclick="app.anularFactura(${actualIndex})">
                            <i class="bi bi-x-circle"></i> Anular Factura (Nota Crédito)
                        </button>
                    `;
                }
            }

            container.innerHTML += `
                <div class="movimiento-item ${tipoClass}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <span class="movimiento-tipo ${tipoClass}">${tipoMovimiento}</span>
                            <strong class="ms-2">${mov.productoNombre}</strong>
                            ${estadoBadge}
                        </div>
                        <span class="badge bg-secondary">${mov.productoCodigo}</span>
                    </div>
                    <div class="mt-2">
                        <p class="mb-1">Cantidad: <span class="${colorCantidad} fw-bold">${mov.cantidad}</span></p>
                        <small class="text-muted">Stock: ${mov.stockAnterior} → ${mov.stockNuevo}</small>
                    </div>
                    ${montoHTML}
                    ${clienteHTML}
                    ${mov.notas ? `<p class="mb-0 mt-2 text-muted small"><i class="bi bi-chat"></i> ${mov.notas}</p>` : ''}
                    ${impresionHTML}
                    ${anularHTML}
                    <div class="movimiento-fecha">
                        <i class="bi bi-clock"></i> ${mov.fecha} ${mov.hora}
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
            movimientos: this.movimientos,
            carrito: this.carrito,
            empleados: this.empleados,
            clientes: this.clientes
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
                this.carrito = datos.carrito || [];
                this.empleados = datos.empleados || [];
                this.clientes = datos.clientes || [];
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

    // =============================================
    // FACTURACIÓN
    // =============================================

    abrirModalFactura() {
        const form = document.getElementById('facturaForm');
        if (form) {
            form.reset();
        }
        
        // Limpiar búsqueda
        document.getElementById('facturaResultados').innerHTML = '';
        document.getElementById('facturaClienteInfo').classList.add('d-none');
        document.getElementById('facturaListaVentas').innerHTML = '';
        document.getElementById('facturaAlertaBusqueda').classList.add('d-none');
        
        const modal = new bootstrap.Modal(document.getElementById('facturaModal'));
        modal.show();
    }

    buscarFacturasPorCedula() {
        const cedula = document.getElementById('facturaBuscarCedula').value.trim();
        
        if (!cedula) {
            document.getElementById('facturaResultados').innerHTML = '';
            document.getElementById('facturaClienteInfo').classList.add('d-none');
            document.getElementById('facturaListaVentas').innerHTML = '';
            document.getElementById('facturaAlertaBusqueda').classList.add('d-none');
            document.getElementById('facturaEmailSection').classList.add('d-none');
            return;
        }

        // Buscar todas las ventas del cliente con esta cédula
        const ventasCliente = this.movimientos.filter(m => 
            m.tipo === 'salida' && 
            m.clienteCedula && 
            m.clienteCedula.toLowerCase() === cedula.toLowerCase()
        );

        if (ventasCliente.length === 0) {
            document.getElementById('facturaAlertaBusqueda').classList.remove('d-none');
            document.getElementById('facturaTextoAlerta').textContent = 'No se encontraron facturas para esta cédula.';
            document.getElementById('facturaClienteInfo').classList.add('d-none');
            document.getElementById('facturaListaVentas').innerHTML = '';
            document.getElementById('facturaEmailSection').classList.add('d-none');
            return;
        }

        // Obtener datos del cliente
        const primerVenta = ventasCliente[0];
        const clienteNombre = primerVenta.clienteNombre;
        const clienteCedula = primerVenta.clienteCedula;
        const clienteTelefono = primerVenta.clienteTelefono;
        const clienteEmail = primerVenta.clienteEmail;

        // Mostrar información del cliente
        document.getElementById('facturaAlertaBusqueda').classList.add('d-none');
        document.getElementById('facturaClienteNombre').textContent = clienteNombre;
        document.getElementById('facturaClienteCedula').textContent = clienteCedula;
        document.getElementById('facturaClienteTelefono').textContent = clienteTelefono;
        document.getElementById('facturaClienteTotal').textContent = ventasCliente.length;
        document.getElementById('facturaClienteInfo').classList.remove('d-none');

        // Mostrar/llenar campo de email
        const emailInput = document.getElementById('facturaEmailCliente');
        if (clienteEmail) {
            emailInput.value = clienteEmail;
            document.getElementById('facturaEmailSection').classList.remove('d-none');
        } else {
            emailInput.value = '';
            document.getElementById('facturaEmailSection').classList.add('d-none');
        }

        // Almacenar datos en variables temporales para envío
        this.facturaTemporalCedula = clienteCedula;
        this.facturaTemporalNombre = clienteNombre;
        this.facturaTemporalTelefono = clienteTelefono;
        this.facturaTemporalEmail = clienteEmail;
        this.facturaTemporalVentas = ventasCliente;

        // Mostrar lista de facturas/ventas
        let html = '<h6 class="mb-3">📋 Ventas Registradas para este Cliente:</h6>';
        html += '<div class="list-group">';

        const totalCliente = ventasCliente.reduce((sum, v) => sum + v.monto, 0);

        ventasCliente.forEach(venta => {
            html += `
                <div class="list-group-item">
                    <div class="d-flex w-100 justify-content-between align-items-start mb-2">
                        <div>
                            <h6 class="mb-1">${this.escaparHTML(venta.productoNombre)}</h6>
                            <small class="text-muted">Código: ${venta.productoCodigo} | Categoría: ${venta.productoCategoria}</small>
                        </div>
                        <span class="badge bg-success">$${venta.monto.toFixed(2)}</span>
                    </div>
                    <div class="small text-muted mb-2">
                        Cantidad: ${venta.cantidad} × $${venta.precio.toFixed(2)} | Fecha: ${venta.fecha}
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="app.imprimirFacturasCliente('${clienteCedula}', '${clienteNombre}', '${clienteTelefono}', ${ventasCliente.indexOf(venta)})">
                        <i class="bi bi-printer"></i> Imprimir Factura Individual
                    </button>
                </div>
            `;
        });

        html += '</div>';
        html += `
            <div class="mt-3 p-3 bg-info bg-opacity-10 rounded">
                <strong>Total General: $${totalCliente.toFixed(2)}</strong>
                <button type="button" class="btn btn-sm btn-primary ms-2" onclick="app.imprimirFacturasCliente('${clienteCedula}', '${clienteNombre}', '${clienteTelefono}', -1)">
                    <i class="bi bi-printer"></i> Imprimir Todas las Facturas
                </button>
            </div>
        `;

        document.getElementById('facturaListaVentas').innerHTML = html;
    }

    imprimirFacturasCliente(cedula, nombre, telefono, indiceVenta = -1) {
        try {
            // Buscar ventas
            let ventasParaFactura = this.movimientos.filter(m => 
                m.tipo === 'salida' && 
                m.clienteCedula && 
                m.clienteCedula.toLowerCase() === cedula.toLowerCase()
            );

            // Si se especifica un índice, imprimir solo esa venta
            if (indiceVenta >= 0 && indiceVenta < ventasParaFactura.length) {
                ventasParaFactura = [ventasParaFactura[indiceVenta]];
            }

            if (ventasParaFactura.length === 0) {
                this.mostrarNotificacion('No hay ventas para imprimir', 'warning');
                return;
            }

            // Generar HTML
            const htmlFactura = this.generarHTMLFacturaCliente(nombre, telefono, cedula, ventasParaFactura);

            // Abrir en ventana nueva
            const ventanaFactura = window.open('', 'factura', 'width=900,height=1000,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes');
            ventanaFactura.document.write(htmlFactura);
            ventanaFactura.document.close();

            this.mostrarNotificacion('Factura abierta en nueva ventana', 'success');
        } catch (error) {
            console.error('Error al imprimir factura:', error);
            this.mostrarNotificacion('Error al generar la factura', 'danger');
        }
    }

    imprimirFacturaDesdeHistorial(indiceMovimiento) {
        try {
            const movimiento = this.movimientos[indiceMovimiento];
            
            if (!movimiento) {
                this.mostrarNotificacion('Movimiento no encontrado', 'warning');
                return;
            }

            if (!movimiento.clienteCedula) {
                this.mostrarNotificacion('Este movimiento no tiene asociado un cliente', 'warning');
                return;
            }

            this.imprimirFacturasCliente(
                movimiento.clienteCedula, 
                movimiento.clienteNombre, 
                movimiento.clienteTelefono, 
                -1 // Imprime todas las del cliente
            );
        } catch (error) {
            console.error('Error al imprimir factura desde historial:', error);
            this.mostrarNotificacion('Error al generar la factura', 'danger');
        }
    }

    generarFactura() {
        // Función legacy - mantener por compatibilidad
        this.mostrarNotificacion('Por favor usa la búsqueda por cédula', 'info');
    }

    generarHTMLFacturaCliente(cliente, telefono, cedula, ventas, estado = 'pagado') {
        const totalVentas = ventas.reduce((sum, v) => sum + v.monto, 0);
        const totalUnidades = ventas.reduce((sum, v) => sum + v.cantidad, 0);
        const numeroFactura = 'FAC-' + new Date().getTime();
        const fechaActual = new Date().toLocaleDateString('es-ES');
        const horaActual = new Date().toLocaleTimeString('es-ES');

        // Determinar color y texto del estado
        const esAnulada = estado === 'anulado' || ventas[0]?.estado === 'anulado';
        const colorEstado = esAnulada ? '#dc3545' : '#27ae60';
        const textoEstado = esAnulada ? 'ANULADO' : 'PAGADO';
        const bannerAnulado = esAnulada ? `
            <div style="background: linear-gradient(90deg, #dc3545, #ff6b6b); color: white; padding: 15px; text-align: center; margin-bottom: 20px; border-radius: 5px; font-size: 24px; font-weight: bold; text-transform: uppercase;">
                ⚠️ FACTURA ANULADA ⚠️
            </div>
        ` : '';

        let html = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Factura ${numeroFactura}</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        margin: 0;
                        padding: 0;
                    }
                    .factura-container {
                        background: white;
                        padding: 40px;
                        max-width: 900px;
                        margin: 0 auto;
                        color: #333;
                    }
                    .factura-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: start;
                        margin-bottom: 30px;
                        border-bottom: 3px solid #2c3e50;
                        padding-bottom: 20px;
                    }
                    .factura-empresa-nombre {
                        font-size: 28px;
                        font-weight: bold;
                        color: #2c3e50;
                        margin-bottom: 5px;
                    }
                    .factura-empresa-subtitle {
                        font-size: 12px;
                        color: #666;
                        margin-bottom: 10px;
                    }
                    .factura-numero-valor {
                        font-size: 24px;
                        font-weight: bold;
                        color: #2c3e50;
                        text-align: right;
                    }
                    .factura-numero-label {
                        font-size: 11px;
                        color: #999;
                        text-transform: uppercase;
                        text-align: right;
                    }
                    .factura-info-row {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 30px;
                        margin-bottom: 30px;
                        padding-bottom: 20px;
                        border-bottom: 1px solid #ddd;
                    }
                    .factura-info-section h4 {
                        font-size: 12px;
                        text-transform: uppercase;
                        color: #2c3e50;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    .factura-info-section p {
                        margin: 5px 0;
                        font-size: 14px;
                    }
                    .factura-info-label {
                        font-weight: bold;
                        color: #2c3e50;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 20px;
                    }
                    thead {
                        background-color: #f8f9fa;
                        border-top: 2px solid #2c3e50;
                        border-bottom: 2px solid #2c3e50;
                    }
                    th {
                        padding: 12px;
                        text-align: left;
                        font-weight: bold;
                        color: #2c3e50;
                        font-size: 13px;
                    }
                    td {
                        padding: 12px;
                        border-bottom: 1px solid #eee;
                        font-size: 13px;
                    }
                    tbody tr:last-child td {
                        border-bottom: 2px solid #2c3e50;
                    }
                    .factura-totales {
                        display: flex;
                        justify-content: flex-end;
                        margin-bottom: 30px;
                    }
                    .factura-totales-box {
                        width: 300px;
                        background: #f8f9fa;
                        padding: 20px;
                        border: 2px solid #2c3e50;
                        border-radius: 5px;
                    }
                    .factura-total-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 10px;
                        font-size: 14px;
                    }
                    .factura-total-row.total {
                        border-top: 2px solid #2c3e50;
                        padding-top: 10px;
                        font-weight: bold;
                        font-size: 18px;
                        color: #27ae60;
                    }
                    .factura-footer {
                        text-align: center;
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        font-size: 12px;
                        color: #999;
                    }
                    .text-right {
                        text-align: right;
                    }
                    .badge {
                        display: inline-block;
                        padding: 4px 8px;
                        background-color: #e9ecef;
                        color: #495057;
                        border-radius: 3px;
                        font-size: 12px;
                    }
                    .factura-anulada-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        transform: rotate(-45deg);
                        opacity: 0.1;
                        font-size: 100px;
                        font-weight: bold;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: red;
                        pointer-events: none;
                    }
                    @media print {
                        body {
                            margin: 0;
                            padding: 0;
                        }
                        .factura-container {
                            padding: 0;
                            margin: 0;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="factura-container">
                    ${bannerAnulado}
                    
                    <!-- Header -->
                    <div class="factura-header">
                        <div class="factura-empresa">
                            <div class="factura-empresa-nombre">📦 SIST INVENT</div>
                            <div class="factura-empresa-subtitle">Sistema de Gestión de Inventario</div>
                            <div class="factura-empresa-subtitle" style="margin-top: 10px;">
                                <strong>Fecha:</strong> ${fechaActual} ${horaActual}
                            </div>
                        </div>
                        <div>
                            <div class="factura-numero-label">Número de Factura</div>
                            <div class="factura-numero-valor">${numeroFactura}</div>
                        </div>
                    </div>

                    <!-- Información Cliente y Pago -->
                    <div class="factura-info-row">
                        <div class="factura-info-section">
                            <h4>Datos del Cliente</h4>
                            <p><span class="factura-info-label">Nombre:</span> ${this.escaparHTML(cliente)}</p>
                            <p><span class="factura-info-label">Cédula:</span> ${this.escaparHTML(cedula)}</p>
                            <p><span class="factura-info-label">Teléfono:</span> ${this.escaparHTML(telefono)}</p>
                        </div>
                        <div class="factura-info-section">
                            <h4>Detalles del Pago</h4>
                            <p><span class="factura-info-label">Medio de Pago:</span> ${this.escaparHTML(ventas[0].clienteMedioPago || 'No especificado')}</p>
                            <p><span class="factura-info-label">Estado:</span> <span style="color: ${colorEstado}; font-weight: bold;">${textoEstado}</span></p>
                        </div>
                    </div>

                    <!-- Detalle de Productos -->
                    <h4 style="margin-bottom: 15px; color: #2c3e50; font-weight: bold;">Detalle de Compra</h4>
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Producto</th>
                                <th>Código</th>
                                <th>Categoría</th>
                                <th>Cantidad</th>
                                <th>Precio Unit.</th>
                                <th class="text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        ventas.forEach(venta => {
            html += `
                            <tr>
                                <td><small>${venta.fecha}</small></td>
                                <td><strong>${this.escaparHTML(venta.productoNombre)}</strong></td>
                                <td><span class="badge">${venta.productoCodigo}</span></td>
                                <td>${venta.productoCategoria}</td>
                                <td>${venta.cantidad}</td>
                                <td>$${venta.precio.toFixed(2)}</td>
                                <td class="text-right"><strong>$${venta.monto.toFixed(2)}</strong></td>
                            </tr>
            `;
        });

        html += `
                        </tbody>
                    </table>

                    <!-- Totales -->
                    <div class="factura-totales">
                        <div class="factura-totales-box">
                            <div class="factura-total-row">
                                <span>Subtotal:</span>
                                <span>$${totalVentas.toFixed(2)}</span>
                            </div>
                            <div class="factura-total-row">
                                <span>Impuestos (0%):</span>
                                <span>$0.00</span>
                            </div>
                            <div class="factura-total-row total">
                                <span>TOTAL A PAGAR:</span>
                                <span>$${totalVentas.toFixed(2)}</span>
                            </div>
                            <div style="margin-top: 15px; font-size: 12px; color: #666;">
                                <p><strong>Unidades totales:</strong> ${totalUnidades}</p>
                                <p><strong>Artículos:</strong> ${ventas.length}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="factura-footer">
                        <p><strong>¡Gracias por su compra!</strong></p>
                        <p>Esta es una factura de compra emitida por SIST INVENT</p>
                        ${esAnulada ? '<p style="color: #dc3545;"><strong>⚠️ Esta factura ha sido anulada</strong></p>' : ''}
                        <p>Para cualquier duda, contacte al cliente</p>
                        <p style="margin-top: 15px; border-top: 1px solid #ddd; padding-top: 10px;">
                            Impreso el ${fechaActual} a las ${horaActual}
                        </p>
                    </div>
                </div>

                <script>
                    // Permitir impresión automática
                    window.addEventListener('load', function() {
                        // Esperar un poco para que la página cargue completamente
                        setTimeout(() => {
                            window.print();
                        }, 500);
                    });
                </script>
            </body>
            </html>
        `;

        return html;
    }

    enviarFacturaPorEmail(event) {
        const email = document.getElementById('facturaEmailCliente').value.trim();

        if (!email) {
            this.mostrarAlerta('Por favor ingrese un correo electrónico válido.', 'danger');
            return;
        }

        // Validar formato de email
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            this.mostrarAlerta('Por favor ingrese un correo electrónico válido.', 'danger');
            return;
        }

        // Actualizar el email del cliente en los datos temporales
        this.facturaTemporalEmail = email;

        // Obtener HTML de la factura
        const ventasCliente = this.facturaTemporalVentas;
        const clienteNombre = this.facturaTemporalNombre;
        const clienteCedula = this.facturaTemporalCedula;
        const clienteTelefono = this.facturaTemporalTelefono;

        // Generar HTML de factura para enviar
        const facturaHTML = this.generarHTMLFacturaCliente(
            clienteNombre,
            clienteTelefono,
            clienteCedula,
            ventasCliente
        );

        // Extraer solo el contenido para el email
        const parser = new DOMParser();
        const htmlDoc = parser.parseFromString(facturaHTML, 'text/html');
        const scriptsTags = htmlDoc.querySelectorAll('script');
        scriptsTags.forEach(script => script.remove());
        
        const bodyContent = htmlDoc.querySelector('body').innerHTML;

        // Preparar datos para EmailJS
        const templateParams = {
            to_email: email,
            to_name: clienteNombre,
            cedula: clienteCedula,
            phone: clienteTelefono,
            invoice_html: bodyContent,
            message: `Estimado/a ${clienteNombre},\n\nAdjunto encontrará su factura de compra.\n\nCédula: ${clienteCedula}\nTeléfono: ${clienteTelefono}\n\nGracias por su compra.`,
            company_name: 'SIST INVENT'
        };

        // Obtener el botón
        const btnEnviar = document.getElementById('btnEnviarEmail');
        const textOriginal = btnEnviar.innerHTML;
        btnEnviar.disabled = true;
        btnEnviar.innerHTML = '<i class="bi bi-hourglass-split"></i> Enviando...';

        // Enviar email via EmailJS
        emailjs.send('service_default', 'template_factura', templateParams)
            .then((response) => {
                console.log('Email enviado exitosamente:', response);
                this.mostrarAlerta('✅ Factura enviada correctamente a ' + email, 'success');
                
                // Restaurar botón
                btnEnviar.disabled = false;
                btnEnviar.innerHTML = textOriginal;

                // Limpiar formulario después de 2 segundos
                setTimeout(() => {
                    document.getElementById('facturaBuscarCedula').value = '';
                    document.getElementById('facturaClienteInfo').classList.add('d-none');
                    document.getElementById('facturaListaVentas').innerHTML = '';
                    document.getElementById('facturaEmailSection').classList.add('d-none');
                    document.getElementById('facturaEmailCliente').value = '';
                }, 2000);
            })
            .catch((error) => {
                console.error('Error al enviar email:', error);
                this.mostrarAlerta('❌ Error al enviar la factura: ' + error.text, 'danger');
                
                // Restaurar botón
                btnEnviar.disabled = false;
                btnEnviar.innerHTML = textOriginal;
            });
    }

    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    // =============================================
    // CARRITO DE COMPRAS
    // =============================================

    abrirDetalleProducto(index) {
        this.productoSeleccionado = index;
        const prod = this.productos[index];

        // Llenar el modal con los datos del producto
        document.getElementById('detalleProductoNombre').textContent = prod.nombre;
        document.getElementById('detalleProductoCodigo').textContent = prod.codigo;
        document.getElementById('detalleProductoCategoria').innerHTML = `<span class="badge bg-secondary">${prod.categoria}</span>`;
        document.getElementById('detalleProductoPrecio').textContent = '$' + prod.precio.toFixed(2);
        document.getElementById('detalleProductoStock').textContent = prod.stock + ' unidades';
        document.getElementById('detalleProductoDescripcion').textContent = prod.descripcion || 'Sin descripción disponible';
        document.getElementById('detalleProductoCantidad').value = 1;
        document.getElementById('detalleProductoCantidad').max = prod.stock;

        // Mostrar modal
        const modal = new bootstrap.Modal(document.getElementById('detalleProductoModal'));
        modal.show();
    }

    aumentarCantidadModal() {
        const input = document.getElementById('detalleProductoCantidad');
        const cantidad = parseInt(input.value) + 1;
        if (cantidad <= parseInt(input.max)) {
            input.value = cantidad;
        }
    }

    disminuirCantidadModal() {
        const input = document.getElementById('detalleProductoCantidad');
        const cantidad = parseInt(input.value) - 1;
        if (cantidad > 0) {
            input.value = cantidad;
        }
    }

    agregarAlCarrito() {
        const cantidad = parseInt(document.getElementById('detalleProductoCantidad').value);
        const prod = this.productos[this.productoSeleccionado];

        if (cantidad <= 0 || cantidad > prod.stock) {
            this.mostrarAlerta('Cantidad inválida', 'danger');
            return;
        }

        // Verificar si el producto ya está en el carrito
        const itemExistente = this.carrito.find(item => item.codigo === prod.codigo);

        if (itemExistente) {
            itemExistente.cantidad += cantidad;
        } else {
            this.carrito.push({
                codigo: prod.codigo,
                nombre: prod.nombre,
                precio: prod.precio,
                cantidad: cantidad,
                categoria: prod.categoria
            });
        }

        // Actualizar contador y mostrar confirmación mejorada
        this.actualizarContadorCarrito();
        
        // Mostrar notificación mejorada
        document.getElementById('confirmacionProductoNombre').textContent = prod.nombre;
        document.getElementById('confirmacionProductoCantidad').textContent = `Cantidad: ${cantidad}`;
        document.getElementById('confirmacionProductoPrecio').textContent = '$' + (prod.precio * cantidad).toFixed(2);

        const detalleModal = bootstrap.Modal.getInstance(document.getElementById('detalleProductoModal'));
        detalleModal.hide();
        
        setTimeout(() => {
            const confirmacionModal = new bootstrap.Modal(document.getElementById('confirmacionCarritoModal'));
            confirmacionModal.show();
        }, 300);
    }

    actualizarContadorCarrito() {
        const contador = document.getElementById('contadorCarrito');
        const totalItems = this.carrito.reduce((sum, item) => sum + item.cantidad, 0);

        if (totalItems > 0) {
            contador.textContent = totalItems;
            contador.style.display = 'inline-block';
        } else {
            contador.style.display = 'none';
        }
    }

    abrirCarrito() {
        this.actualizarVistaCarrito();
        const modal = new bootstrap.Modal(document.getElementById('carritoModal'));
        modal.show();
    }

    actualizarVistaCarrito() {
        const contenido = document.getElementById('carritoContenido');
        const vacio = document.getElementById('carritoVacio');
        const btnComprar = document.getElementById('btnComprar');

        if (this.carrito.length === 0) {
            contenido.innerHTML = '';
            vacio.style.display = 'block';
            btnComprar.style.display = 'none';
            document.getElementById('carritoSubtotal').textContent = '$0.00';
            return;
        }

        vacio.style.display = 'none';
        btnComprar.style.display = 'inline-block';

        let html = '<table class="table table-striped">';
        html += '<thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr></thead>';
        html += '<tbody>';

        let total = 0;

        this.carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;

            html += `
                <tr>
                    <td>
                        <strong>${item.nombre}</strong><br>
                        <small class="text-muted">${item.codigo}</small>
                    </td>
                    <td>$${item.precio.toFixed(2)}</td>
                    <td>
                        <div class="input-group input-group-sm" style="width: 100px;">
                            <button class="btn btn-outline-secondary btn-sm" onclick="app.disminuirCantidadCarrito(${index})">-</button>
                            <input type="text" class="form-control text-center fw-bold" value="${item.cantidad}" readonly style="background-color: #ffffff; font-size: 0.95rem;">
                            <button class="btn btn-outline-secondary btn-sm" onclick="app.aumentarCantidadCarrito(${index})">+</button>
                        </div>
                    </td>
                    <td><strong>$${subtotal.toFixed(2)}</strong></td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="app.eliminarDelCarrito(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        contenido.innerHTML = html;
        document.getElementById('carritoSubtotal').textContent = '$' + total.toFixed(2);
    }

    aumentarCantidadCarrito(index) {
        const prod = this.productos.find(p => p.codigo === this.carrito[index].codigo);
        if (this.carrito[index].cantidad < prod.stock) {
            this.carrito[index].cantidad++;
            this.actualizarVistaCarrito();
            this.actualizarContadorCarrito();
        }
    }

    disminuirCantidadCarrito(index) {
        if (this.carrito[index].cantidad > 1) {
            this.carrito[index].cantidad--;
            this.actualizarVistaCarrito();
            this.actualizarContadorCarrito();
        }
    }

    eliminarDelCarrito(index) {
        this.carrito.splice(index, 1);
        this.actualizarVistaCarrito();
        this.actualizarContadorCarrito();
        this.mostrarAlerta('Producto removido del carrito', 'info');
    }

    abrirModalClienteCompra() {
        if (this.carrito.length === 0) {
            this.mostrarAlerta('El carrito está vacío', 'danger');
            return;
        }

        // Limpiar y mostrar modal de datos del cliente
        document.getElementById('clienteCompraForm').reset();
        const modal = new bootstrap.Modal(document.getElementById('clienteCompraModal'));
        
        const carritoModal = bootstrap.Modal.getInstance(document.getElementById('carritoModal'));
        carritoModal.hide();
        
        setTimeout(() => {
            modal.show();
        }, 300);
    }

    confirmarCompra() {
        const nombre = document.getElementById('clienteCompra_nombre').value.trim();
        const cedula = document.getElementById('clienteCompra_cedula').value.trim();
        const telefono = document.getElementById('clienteCompra_telefono').value.trim();
        const email = document.getElementById('clienteCompra_email').value.trim();
        const medioPago = document.getElementById('clienteCompra_medioPago').value;

        if (!nombre || !medioPago) {
            this.mostrarAlerta('Por favor completa los campos requeridos', 'danger');
            return;
        }

        const total = this.carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        
        // Array para guardar los movimientos creados
        const movimientosCreados = [];

        // Crear movimientos de salida para cada producto
        this.carrito.forEach(item => {
            const prod = this.productos.find(p => p.codigo === item.codigo);
            if (prod) {
                const movimiento = {
                    tipo: 'salida',
                    productoCodigo: prod.codigo,
                    productoNombre: prod.nombre,
                    productoCategoria: prod.categoria,
                    productoStock: prod.stock,
                    cantidad: item.cantidad,
                    precio: item.precio,
                    monto: item.precio * item.cantidad,
                    fecha: new Date().toLocaleDateString(),
                    hora: new Date().toLocaleTimeString(),
                    usuario: this.currentUser.role,
                    clienteNombre: nombre,
                    clienteCedula: cedula,
                    clienteTelefono: telefono,
                    clienteMedioPago: medioPago,
                    clienteEmail: email,
                    estado: 'activo'
                };
                
                this.movimientos.push(movimiento);
                movimientosCreados.push(movimiento);
                prod.stock -= item.cantidad;
            }
        });

        this.guardarDatos();

        // Cerrar modal de cliente
        const clienteModal = bootstrap.Modal.getInstance(document.getElementById('clienteCompraModal'));
        clienteModal.hide();

        // Generar factura para mostrar/enviar
        setTimeout(() => {
            this.abrirFacturaCompra(nombre, cedula, telefono, email, movimientosCreados);
        }, 500);
    }

    abrirFacturaCompra(nombre, cedula, telefono, email, movimientos) {
        // Usar los movimientos específicos que acabamos de crear
        const ventasCliente = movimientos || [];

        // Generar HTML de factura
        const facturaHTML = this.generarHTMLFacturaCliente(nombre, telefono, cedula, ventasCliente);

        // Abrir en nueva ventana para impresión/envío
        const ventana = window.open('', '_blank', 'width=900,height=700');
        ventana.document.write(facturaHTML);
        ventana.document.close();

        // Limpiar carrito
        this.carrito = [];
        this.actualizarContadorCarrito();

        this.mostrarAlerta('✅ Compra realizada exitosamente. Factura abierta.', 'success');
        this.actualizarDashboard();
        this.cargarProductos();
    }

    continuarComprando() {
        // Cerrar cualquier modal abierto
        const carritoModal = bootstrap.Modal.getInstance(document.getElementById('carritoModal'));
        const confirmacionModal = bootstrap.Modal.getInstance(document.getElementById('confirmacionCarritoModal'));
        const clienteCompraModal = bootstrap.Modal.getInstance(document.getElementById('clienteCompraModal'));
        
        if (carritoModal) carritoModal.hide();
        if (confirmacionModal) confirmacionModal.hide();
        if (clienteCompraModal) clienteCompraModal.hide();
        
        // Redirigir a la vista de productos
        setTimeout(() => {
            this.showView('productos');
        }, 300);
    }

    irAlCarrito() {
        const confirmacionModal = bootstrap.Modal.getInstance(document.getElementById('confirmacionCarritoModal'));
        confirmacionModal.hide();
        
        setTimeout(() => {
            this.abrirCarrito();
        }, 300);
    }

    anularFactura(index) {
        const movimiento = this.movimientos[index];
        
        if (movimiento.estado === 'anulado') {
            this.mostrarAlerta('Esta factura ya está anulada', 'info');
            return;
        }

        if (confirm(`¿Anular la factura de ${movimiento.clienteNombre}?\n\nProducto: ${movimiento.productoNombre}\nCantidad: ${movimiento.cantidad}`)) {
            // Marcar como anulada
            movimiento.estado = 'anulado';

            // Recuperar stock
            const prod = this.productos.find(p => p.codigo === movimiento.productoCodigo);
            if (prod) {
                prod.stock += movimiento.cantidad;
            }

            // Crear movimiento de entrada (nota de crédito)
            const notaCredito = {
                tipo: 'entrada',
                productoCodigo: movimiento.productoCodigo,
                productoNombre: movimiento.productoNombre,
                productoCategoria: movimiento.productoCategoria,
                productoStock: prod.stock,
                cantidad: movimiento.cantidad,
                precio: movimiento.precio,
                monto: movimiento.monto,
                fecha: new Date().toLocaleDateString(),
                hora: new Date().toLocaleTimeString(),
                usuario: this.currentUser.role,
                clienteNombre: movimiento.clienteNombre,
                clienteCedula: movimiento.clienteCedula,
                clienteTelefono: movimiento.clienteTelefono,
                clienteMedioPago: movimiento.clienteMedioPago,
                clienteEmail: movimiento.clienteEmail,
                estado: 'nota_credito',
                referenciaFactura: index
            };

            this.movimientos.push(notaCredito);
            this.guardarDatos();
            
            this.mostrarAlerta('✅ Factura anulada. Nota de crédito creada.', 'success');
            this.actualizarHistorialMovimientos();
            this.actualizarDashboard();
        }
    }

    procesoCompra() {
        this.abrirModalClienteCompra();
    }

    // =============================================
    // MEJORAS: DARK MODE + FILTROS + REPORTES
    // =============================================

    toggleDarkMode() {
        this.darkMode = !this.darkMode;
        document.body.classList.toggle('dark-mode', this.darkMode);
        localStorage.setItem('darkMode', this.darkMode);
        
        const btn = document.getElementById('darkModeBtn');
        btn.innerHTML = this.darkMode ? 
            '<i class="bi bi-sun-fill"></i>' : 
            '<i class="bi bi-moon-stars"></i>';
    }

    cargarDarkMode() {
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        if (savedDarkMode) {
            this.darkMode = true;
            document.body.classList.add('dark-mode');
            const btn = document.getElementById('darkModeBtn');
            if (btn) btn.innerHTML = '<i class="bi bi-sun-fill"></i>';
        }
    }

    abrirFiltrosAvanzados() {
        const modal = new bootstrap.Modal(document.getElementById('filtrosAvanzadosModal'));
        modal.show();
    }

    aplicarFiltrosAvanzados() {
        const precioMin = parseFloat(document.getElementById('filtro_precioMin').value) || 0;
        const precioMax = parseFloat(document.getElementById('filtro_precioMax').value) || Infinity;
        const conStock = document.getElementById('filtro_conStock').checked;
        const stockBajo = document.getElementById('filtro_stockBajo').checked;
        const estado = document.getElementById('filtro_estado').value;

        this.filtrosAvanzadosActivos = true;

        const tbody = document.getElementById('productosTableBody');
        const rows = tbody.querySelectorAll('tr');

        rows.forEach(row => {
            let mostrar = true;
            const producto = JSON.parse(row.dataset.producto || '{}');

            // Filtro de precio
            if (producto.precio < precioMin || producto.precio > precioMax) {
                mostrar = false;
            }

            // Filtro de stock
            if (conStock && producto.stock === 0) {
                mostrar = false;
            }

            if (stockBajo && producto.stock > producto.stockMinimo) {
                mostrar = false;
            }

            // Filtro de estado
            if (estado) {
                const esEstadoBajo = producto.stock <= producto.stockMinimo;
                if (estado === 'Normal' && esEstadoBajo) mostrar = false;
                if (estado === 'Bajo Stock' && !esEstadoBajo) mostrar = false;
            }

            row.style.display = mostrar ? '' : 'none';
        });

        const modal = bootstrap.Modal.getInstance(document.getElementById('filtrosAvanzadosModal'));
        modal.hide();

        this.mostrarAlerta('✅ Filtros aplicados', 'success');
    }

    abrirReportes() {
        const modal = new bootstrap.Modal(document.getElementById('reportesModal'));
        modal.show();
    }

    generarReporte(tipo) {
        let contenido = '';
        let titulo = 'Reporte';

        const fechaActual = new Date().toLocaleDateString('es-ES');
        const encabezado = `
            <h2>SIST INVENT - ${titulo}</h2>
            <p>Fecha: ${fechaActual}</p>
            <hr>
        `;

        switch(tipo) {
            case 'inventario':
                titulo = 'Inventario Completo';
                contenido = this.generarReporteInventario();
                break;
            case 'ventas':
                titulo = 'Reporte de Ventas';
                contenido = this.generarReporteVentas();
                break;
            case 'stockBajo':
                titulo = 'Productos con Stock Bajo';
                contenido = this.generarReporteStockBajo();
                break;
            case 'clientes':
                titulo = 'Clientes Frecuentes';
                contenido = this.generarReporteClientes();
                break;
        }

        const html = `
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { padding: 10px; text-align: left; border: 1px solid #ddd; }
                    th { background-color: #2c3e50; color: white; }
                    .total { font-weight: bold; background-color: #f0f0f0; }
                    h2 { color: #2c3e50; }
                </style>
            </head>
            <body>
                ${encabezado}
                ${contenido}
            </body>
            </html>
        `;

        this.descargarPDF(html, `reporte-${tipo}.pdf`);
        const modal = bootstrap.Modal.getInstance(document.getElementById('reportesModal'));
        modal.hide();
        this.mostrarAlerta('📄 Reporte generado y descargado', 'success');
    }

    generarReporteInventario() {
        let html = '<table><thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Stock</th><th>Precio</th><th>Valor Total</th></tr></thead><tbody>';
        
        let totalValor = 0;
        this.productos.forEach(prod => {
            const valorTotal = prod.stock * prod.precio;
            totalValor += valorTotal;
            html += `
                <tr>
                    <td>${prod.codigo}</td>
                    <td>${prod.nombre}</td>
                    <td>${prod.categoria}</td>
                    <td>${prod.stock}</td>
                    <td>$${prod.precio.toFixed(2)}</td>
                    <td>$${valorTotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `<tr class="total"><td colspan="5">Valor Total del Inventario</td><td>$${totalValor.toFixed(2)}</td></tr></tbody></table>`;
        return html;
    }

    generarReporteVentas() {
        const ventas = this.movimientos.filter(m => m.tipo === 'salida');
        let html = '<table><thead><tr><th>Fecha</th><th>Cliente</th><th>Producto</th><th>Cantidad</th><th>Monto</th></tr></thead><tbody>';
        
        let totalVentas = 0;
        ventas.forEach(venta => {
            totalVentas += venta.monto;
            html += `
                <tr>
                    <td>${venta.fecha}</td>
                    <td>${venta.clienteNombre || 'Sin cliente'}</td>
                    <td>${venta.productoNombre}</td>
                    <td>${venta.cantidad}</td>
                    <td>$${venta.monto.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `<tr class="total"><td colspan="4">Total de Ventas</td><td>$${totalVentas.toFixed(2)}</td></tr></tbody></table>`;
        return html;
    }

    generarReporteStockBajo() {
        const productosBajos = this.productos.filter(p => p.stock <= p.stockMinimo);
        let html = '<table><thead><tr><th>Código</th><th>Producto</th><th>Stock Actual</th><th>Stock Mínimo</th><th>Diferencia</th></tr></thead><tbody>';
        
        productosBajos.forEach(prod => {
            const diferencia = prod.stockMinimo - prod.stock;
            html += `
                <tr>
                    <td>${prod.codigo}</td>
                    <td>${prod.nombre}</td>
                    <td>${prod.stock}</td>
                    <td>${prod.stockMinimo}</td>
                    <td>${diferencia} unidades faltantes</td>
                </tr>
            `;
        });
        
        html += `</tbody></table><p><strong>Total de productos con stock bajo: ${productosBajos.length}</strong></p>`;
        return html;
    }

    generarReporteClientes() {
        const clientes = new Map();
        
        this.movimientos.filter(m => m.tipo === 'salida' && m.clienteNombre).forEach(venta => {
            const key = venta.clienteNombre;
            if (!clientes.has(key)) {
                clientes.set(key, {
                    nombre: venta.clienteNombre,
                    cedula: venta.clienteCedula,
                    totalCompras: 0,
                    cantidadCompras: 0,
                    telefono: venta.clienteTelefono
                });
            }
            const cliente = clientes.get(key);
            cliente.totalCompras += venta.monto;
            cliente.cantidadCompras += 1;
        });

        let html = '<table><thead><tr><th>Cliente</th><th>Cédula</th><th>Teléfono</th><th>Compras</th><th>Total Gastado</th></tr></thead><tbody>';
        
        let totalGeneral = 0;
        Array.from(clientes.values())
            .sort((a, b) => b.totalCompras - a.totalCompras)
            .forEach(cliente => {
                totalGeneral += cliente.totalCompras;
                html += `
                    <tr>
                        <td>${cliente.nombre}</td>
                        <td>${cliente.cedula || '-'}</td>
                        <td>${cliente.telefono || '-'}</td>
                        <td>${cliente.cantidadCompras}</td>
                        <td>$${cliente.totalCompras.toFixed(2)}</td>
                    </tr>
                `;
            });
        
        html += `<tr class="total"><td colspan="4">Total</td><td>$${totalGeneral.toFixed(2)}</td></tr></tbody></table>`;
        return html;
    }

    descargarPDF(html, nombre) {
        const element = document.createElement('div');
        element.innerHTML = html;
        
        const opt = {
            margin: 10,
            filename: nombre,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        };

        html2pdf().set(opt).from(element).save();
    }

    mostrarHistorialPrecios() {
        // Llenar select con productos
        const select = document.getElementById('selectProductoHistorial');
        select.innerHTML = '<option value="">Seleccionar producto...</option>';
        
        this.productos.forEach((prod, idx) => {
            const option = document.createElement('option');
            option.value = idx;
            option.textContent = `${prod.codigo} - ${prod.nombre}`;
            select.appendChild(option);
        });

        const modal = new bootstrap.Modal(document.getElementById('historialPreciosModal'));
        modal.show();
    }

    mostrarHistorialProducto() {
        const indice = document.getElementById('selectProductoHistorial').value;
        if (!indice) {
            document.getElementById('contenidoHistorialPrecios').innerHTML = '';
            return;
        }

        const prod = this.productos[indice];
        const historial = this.historialPrecios[prod.codigo] || [];

        let html = `
            <div class="card">
                <div class="card-header">
                    <h6>${prod.nombre} (${prod.codigo})</h6>
                    <small class="text-muted">Precio actual: $${prod.precio.toFixed(2)}</small>
                </div>
                <div class="card-body">
        `;

        if (historial.length === 0) {
            html += '<p class="text-muted">Sin historial de precios</p>';
        } else {
            html += '<table class="table table-sm"><thead><tr><th>Fecha</th><th>Precio Anterior</th><th>Precio Nuevo</th><th>Cambio</th></tr></thead><tbody>';
            
            historial.forEach(cambio => {
                const porcentajeChange = ((cambio.nuevo - cambio.anterior) / cambio.anterior * 100).toFixed(1);
                const arrow = cambio.nuevo > cambio.anterior ? '📈' : cambio.nuevo < cambio.anterior ? '📉' : '➡️';
                
                html += `
                    <tr>
                        <td>${cambio.fecha}</td>
                        <td>$${cambio.anterior.toFixed(2)}</td>
                        <td>$${cambio.nuevo.toFixed(2)}</td>
                        <td>${arrow} ${porcentajeChange}%</td>
                    </tr>
                `;
            });
            
            html += '</tbody></table>';
        }

        html += '</div></div>';
        document.getElementById('contenidoHistorialPrecios').innerHTML = html;
    }

    registrarCambioPrice(codigoProducto, precioAnterior, precioNuevo) {
        if (!this.historialPrecios[codigoProducto]) {
            this.historialPrecios[codigoProducto] = [];
        }

        this.historialPrecios[codigoProducto].push({
            fecha: new Date().toLocaleDateString('es-ES'),
            anterior: precioAnterior,
            nuevo: precioNuevo
        });
    }

    mostrarAlertas() {
        const alertasContainer = document.getElementById('alertasStockBajo');
        const productosBajos = this.productos.filter(p => p.stock <= p.stockMinimo && p.stock > 0);
        const productosAgotados = this.productos.filter(p => p.stock === 0);

        let html = '';

        if (productosAgotados.length > 0) {
            html += `
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-circle"></i> <strong>${productosAgotados.length} productos agotados!</strong><br>
                    ${productosAgotados.map(p => `<small>${p.nombre} (${p.codigo})</small>`).join(', ')}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
        }

        if (productosBajos.length > 0) {
            html += `
                <div class="alert alert-warning alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle"></i> <strong>${productosBajos.length} productos con stock bajo</strong><br>
                    ${productosBajos.map(p => `<small>${p.nombre}: ${p.stock}/${p.stockMinimo}</small>`).join(', ')}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
        }

        alertasContainer.innerHTML = html;
    }

    // =============================================
    // GESTIÓN DE EMPLEADOS
    // =============================================

    cargarEmpleados() {
        const empleadosTableBody = document.getElementById('empleadosTableBody');
        if (!empleadosTableBody) return;

        if (this.empleados.length === 0) {
            empleadosTableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay empleados registrados</td></tr>';
            return;
        }

        empleadosTableBody.innerHTML = this.empleados.map((emp, idx) => `
            <tr data-empleado="${JSON.stringify(emp).replace(/"/g, '&quot;')}">
                <td><strong>${emp.nombre}</strong></td>
                <td>${emp.cedula}</td>
                <td>${emp.email}</td>
                <td>${emp.telefono}</td>
                <td><span class="badge bg-info">${emp.rol}</span></td>
                <td><code>${emp.usuario}</code></td>
                <td><small>${emp.fechaAlta}</small></td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="app.editarEmpleado(${idx})" title="Editar">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.eliminarEmpleado(${idx})" title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    abrirModalEmpleado() {
        this.empleadoEditando = null;
        document.getElementById('empleadoModalTitle').innerHTML = '<i class="bi bi-person-plus"></i> Agregar Empleado';
        document.getElementById('empleadoForm').reset();
        document.getElementById('empleadoPassword').required = true;
        new bootstrap.Modal(document.getElementById('empleadoModal')).show();
    }

    editarEmpleado(index) {
        const empleado = this.empleados[index];
        this.empleadoEditando = index;
        
        document.getElementById('empleadoModalTitle').innerHTML = '<i class="bi bi-pencil"></i> Editar Empleado';
        document.getElementById('empleadoNombre').value = empleado.nombre;
        document.getElementById('empleadoCedula').value = empleado.cedula;
        document.getElementById('empleadoEmail').value = empleado.email;
        document.getElementById('empleadoTelefono').value = empleado.telefono;
        document.getElementById('empleadoRol').value = empleado.rol;
        document.getElementById('empleadoUsuario').value = empleado.usuario;
        document.getElementById('empleadoPassword').value = '';
        document.getElementById('empleadoPassword').required = false;
        
        new bootstrap.Modal(document.getElementById('empleadoModal')).show();
    }

    guardarEmpleado() {
        const nombre = document.getElementById('empleadoNombre').value.trim();
        const cedula = document.getElementById('empleadoCedula').value.trim();
        const email = document.getElementById('empleadoEmail').value.trim();
        const telefono = document.getElementById('empleadoTelefono').value.trim();
        const rol = document.getElementById('empleadoRol').value;
        const usuario = document.getElementById('empleadoUsuario').value.trim();
        let password = document.getElementById('empleadoPassword').value.trim();

        // Validaciones
        if (!nombre || !cedula || !email || !telefono || !rol || !usuario) {
            this.mostrarNotificacion('Completa todos los campos', 'warning');
            return;
        }

        // Validar formato email
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            this.mostrarNotificacion('Email inválido', 'danger');
            return;
        }

        // Validar usuario único
        if (this.empleadoEditando === null) {
            if (this.empleados.some(e => e.usuario === usuario)) {
                this.mostrarNotificacion('El usuario ya existe', 'danger');
                return;
            }
            if (!password) {
                this.mostrarNotificacion('La contraseña es requerida para nuevo empleado', 'warning');
                return;
            }
        } else {
            if (this.empleados.some((e, i) => e.usuario === usuario && i !== this.empleadoEditando)) {
                this.mostrarNotificacion('El usuario ya existe', 'danger');
                return;
            }
            if (!password) {
                password = this.empleados[this.empleadoEditando].password;
            }
        }

        if (this.empleadoEditando === null) {
            // Nuevo empleado
            this.empleados.push({
                nombre,
                cedula,
                email,
                telefono,
                rol,
                usuario,
                password: password || 'temp123',
                estado: 'activo',
                fechaAlta: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            });
            this.mostrarNotificacion('Empleado agregado correctamente', 'success');
        } else {
            // Editar empleado
            this.empleados[this.empleadoEditando] = {
                ...this.empleados[this.empleadoEditando],
                nombre,
                cedula,
                email,
                telefono,
                rol,
                usuario,
                password,
                fechaActualizacion: new Date().toLocaleString()
            };
            this.mostrarNotificacion('Empleado actualizado correctamente', 'success');
        }

        this.guardarDatos();
        this.cargarEmpleados();
        bootstrap.Modal.getInstance(document.getElementById('empleadoModal')).hide();
    }

    eliminarEmpleado(index) {
        if (confirm(`¿Deseas eliminar al empleado "${this.empleados[index].nombre}"?`)) {
            this.empleados.splice(index, 1);
            this.guardarDatos();
            this.cargarEmpleados();
            this.mostrarNotificacion('Empleado eliminado correctamente', 'success');
        }
    }

    // =============================================
    // GESTIÓN DE CLIENTES/COMPRADORES
    // =============================================

    cargarClientes() {
        const clientesTableBody = document.getElementById('clientesTableBody');
        if (!clientesTableBody) return;

        if (this.clientes.length === 0) {
            clientesTableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted p-4"><i class="bi bi-inbox"></i> No hay clientes registrados</td></tr>';
            return;
        }

        clientesTableBody.innerHTML = this.clientes.map((cliente, idx) => {
            // Calcular total gastado por este cliente
            const totalGastado = this.movimientos
                .filter(m => m.tipo === 'salida' && m.clienteCedula === cliente.cedula && typeof m.monto === 'number')
                .reduce((sum, m) => sum + m.monto, 0);

            return `
                <tr>
                    <td><strong>${cliente.nombre}</strong></td>
                    <td>${cliente.cedula}</td>
                    <td><small>${cliente.email}</small></td>
                    <td>${cliente.telefono}</td>
                    <td><small>${cliente.direccion || '-'}</small></td>
                    <td><span class="badge bg-success">$${totalGastado.toFixed(2)}</span></td>
                    <td><small>${cliente.fechaRegistro}</small></td>
                    <td>
                        <button class="btn btn-sm btn-info" onclick="app.verDetallesCliente(${idx})" title="Ver detalles">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="app.editarCliente(${idx})" title="Editar">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="app.eliminarCliente(${idx})" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    filtrarClientes() {
        const termino = document.getElementById('clienteBuscar').value.toLowerCase();
        const filas = document.querySelectorAll('#clientesTableBody tr');

        filas.forEach(fila => {
            const texto = fila.innerText.toLowerCase();
            fila.style.display = texto.includes(termino) ? '' : 'none';
        });
    }

    abrirModalCliente() {
        this.clienteEditando = null;
        document.getElementById('clienteModalTitle').innerHTML = '<i class="bi bi-person-plus"></i> Agregar Cliente';
        document.getElementById('clienteForm').reset();
        new bootstrap.Modal(document.getElementById('clienteModal')).show();
    }

    editarCliente(index) {
        const cliente = this.clientes[index];
        this.clienteEditando = index;
        
        document.getElementById('clienteModalTitle').innerHTML = '<i class="bi bi-pencil"></i> Editar Cliente';
        document.getElementById('clienteNombre').value = cliente.nombre;
        document.getElementById('clienteCedula').value = cliente.cedula;
        document.getElementById('clienteEmail').value = cliente.email;
        document.getElementById('clienteTelefono').value = cliente.telefono;
        document.getElementById('clienteDireccion').value = cliente.direccion || '';
        
        new bootstrap.Modal(document.getElementById('clienteModal')).show();
    }

    guardarCliente() {
        const nombre = document.getElementById('clienteNombre').value.trim();
        const cedula = document.getElementById('clienteCedula').value.trim();
        const email = document.getElementById('clienteEmail').value.trim();
        const telefono = document.getElementById('clienteTelefono').value.trim();
        const direccion = document.getElementById('clienteDireccion').value.trim();

        // Validaciones con mensajes específicos
        if (!nombre) {
            this.mostrarNotificacion('Completa el Nombre Completo', 'warning');
            document.getElementById('clienteNombre').focus();
            return;
        }
        if (!cedula) {
            this.mostrarNotificacion('Completa la Cédula/Identificación', 'warning');
            document.getElementById('clienteCedula').focus();
            return;
        }
        if (!email) {
            this.mostrarNotificacion('Completa el Email', 'warning');
            document.getElementById('clienteEmail').focus();
            return;
        }
        if (!telefono) {
            this.mostrarNotificacion('Completa el Teléfono', 'warning');
            document.getElementById('clienteTelefono').focus();
            return;
        }

        // Validar formato email
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            this.mostrarNotificacion('Email inválido', 'danger');
            return;
        }

        // Validar cédula única
        if (this.clienteEditando === null) {
            if (this.clientes.some(c => c.cedula === cedula)) {
                this.mostrarNotificacion('Este cliente ya existe con esa cédula', 'danger');
                return;
            }
        } else {
            if (this.clientes.some((c, i) => c.cedula === cedula && i !== this.clienteEditando)) {
                this.mostrarNotificacion('Otro cliente ya tiene esta cédula', 'danger');
                return;
            }
        }

        if (this.clienteEditando === null) {
            // Nuevo cliente
            this.clientes.push({
                nombre,
                cedula,
                email,
                telefono,
                direccion,
                fechaRegistro: new Date().toLocaleString(),
                fechaActualizacion: new Date().toLocaleString()
            });
            this.mostrarNotificacion('Cliente agregado correctamente', 'success');
        } else {
            // Editar cliente
            this.clientes[this.clienteEditando] = {
                ...this.clientes[this.clienteEditando],
                nombre,
                cedula,
                email,
                telefono,
                direccion,
                fechaActualizacion: new Date().toLocaleString()
            };
            this.mostrarNotificacion('Cliente actualizado correctamente', 'success');
        }

        this.guardarDatos();
        this.cargarClientes();
        
        // Cerrar modal correctamente y resetear formulario
        const modal = bootstrap.Modal.getInstance(document.getElementById('clienteModal'));
        if (modal) {
            modal.hide();
        }
        document.getElementById('clienteForm').reset();
    }

    eliminarCliente(index) {
        if (confirm(`¿Deseas eliminar al cliente "${this.clientes[index].nombre}"?`)) {
            this.clientes.splice(index, 1);
            this.guardarDatos();
            this.cargarClientes();
            this.mostrarNotificacion('Cliente eliminado correctamente', 'success');
        }
    }

    verDetallesCliente(index) {
        const cliente = this.clientes[index];
        
        // Obtener todas las compras del cliente
        const compras = this.movimientos.filter(m => m.tipo === 'salida' && m.clienteCedula === cliente.cedula);
        const totalGastado = compras.reduce((sum, c) => sum + (c.monto || 0), 0);

        let html = `
            <div class="alert alert-info">
                <h6><strong>${cliente.nombre}</strong></h6>
                <p class="mb-1"><strong>Cédula:</strong> ${cliente.cedula}</p>
                <p class="mb-1"><strong>Email:</strong> ${cliente.email}</p>
                <p class="mb-1"><strong>Teléfono:</strong> ${cliente.telefono}</p>
                <p class="mb-1"><strong>Dirección:</strong> ${cliente.direccion || 'No registrada'}</p>
                <p class="mb-1"><strong>Registro:</strong> ${cliente.fechaRegistro}</p>
                <hr>
                <p class="mb-1"><strong>Total de compras:</strong> ${compras.length}</p>
                <p class="mb-0"><strong>Total gastado:</strong> <span class="text-success fs-5">$${totalGastado.toFixed(2)}</span></p>
            </div>
        `;

        alert(html);
    }

    exportarClientesExcel() {
        if (this.clientes.length === 0) {
            this.mostrarNotificacion('No hay clientes para exportar', 'warning');
            return;
        }

        try {
            let html = `
                <html xmlns:x="urn:schemas-microsoft-com:office:excel">
                    <head>
                        <meta charset="UTF-8">
                        <style>
                            table { border-collapse: collapse; width: 100%; }
                            th { background-color: #2c3e50; color: white; padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: bold; }
                            td { padding: 8px; border: 1px solid #ddd; }
                            tr:nth-child(even) { background-color: #f2f2f2; }
                            .titulo { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
                            .resumen { margin-bottom: 20px; }
                        </style>
                    </head>
                    <body>
                        <div class="titulo">BASE DE DATOS DE CLIENTES/COMPRADORES - ${new Date().toLocaleString()}</div>
                        
                        <div class="resumen">
                            <h3>LISTA DE CLIENTES</h3>
                            <table>
                                <tr>
                                    <th>#</th>
                                    <th>Nombre Completo</th>
                                    <th>Cédula/Identificación</th>
                                    <th>Email</th>
                                    <th>Teléfono</th>
                                    <th>Dirección</th>
                                    <th>Total Gastado</th>
                                    <th>Número de Compras</th>
                                    <th>Fecha de Registro</th>
                                </tr>
            `;

            this.clientes.forEach((cliente, idx) => {
                const compras = this.movimientos.filter(m => m.tipo === 'salida' && m.clienteCedula === cliente.cedula);
                const totalGastado = compras.reduce((sum, c) => sum + (c.monto || 0), 0);

                html += `
                    <tr>
                        <td>${idx + 1}</td>
                        <td>${cliente.nombre}</td>
                        <td>${cliente.cedula}</td>
                        <td>${cliente.email}</td>
                        <td>${cliente.telefono}</td>
                        <td>${cliente.direccion || '-'}</td>
                        <td>$${totalGastado.toFixed(2)}</td>
                        <td>${compras.length}</td>
                        <td>${cliente.fechaRegistro}</td>
                    </tr>
                `;
            });

            // Agregar resumen
            const totalClientes = this.clientes.length;
            const totalGastadoGeneral = this.clientes.reduce((sum, cliente) => {
                const compras = this.movimientos.filter(m => m.tipo === 'salida' && m.clienteCedula === cliente.cedula);
                const total = compras.reduce((s, c) => s + (c.monto || 0), 0);
                return sum + total;
            }, 0);

            html += `
                            </table>
                        </div>

                        <div class="resumen">
                            <h3>RESUMEN GENERAL</h3>
                            <table>
                                <tr>
                                    <th>Métrica</th>
                                    <th>Valor</th>
                                </tr>
                                <tr>
                                    <td><strong>Total de Clientes</strong></td>
                                    <td>${totalClientes}</td>
                                </tr>
                                <tr>
                                    <td><strong>Ingresos Totales (de clientes)</strong></td>
                                    <td>$${totalGastadoGeneral.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td><strong>Promedio Gastado por Cliente</strong></td>
                                    <td>$${totalClientes > 0 ? (totalGastadoGeneral / totalClientes).toFixed(2) : '0.00'}</td>
                                </tr>
                                <tr>
                                    <td><strong>Fecha de Generación</strong></td>
                                    <td>${new Date().toLocaleString()}</td>
                                </tr>
                            </table>
                        </div>

                    </body>
                </html>
            `;

            const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `clientes_${new Date().getTime()}.xls`);
            link.click();
            URL.revokeObjectURL(url);

            this.mostrarNotificacion('✅ Excel de clientes descargado correctamente', 'success');
        } catch (error) {
            console.error('Error al exportar clientes:', error);
            this.mostrarNotificacion('Error al generar el Excel', 'danger');
        }
    }

}

// =============================================
// INICIAR APLICACIÓN
// =============================================

const app = new InventarioApp();
