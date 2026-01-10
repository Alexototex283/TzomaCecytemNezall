// Sistema de carrito de compras para Tzoma - VERSIÓN CORREGIDA

// Base de datos de productos (RUTAS CORREGIDAS - sin img/)
const productos = [
    {
        id: 1,
        nombre: "Mezcal Artesanal",
        descripcion: "Elaborado con agave espadín, proceso 100% artesanal.",
        precio: 450,
        imagen: "mezart.webp"
    },
    {
        id: 2,
        nombre: "Mezcal de maguey",
        descripcion: "Mezcal tradicional con maguey, sabor único.",
        precio: 520,
        imagen: "maguey.jpg"
    },
    {
        id: 3,
        nombre: "Mezcal Añejo",
        descripcion: "Envejecido en barricas de roble, sabor suave y complejo.",
        precio: 680,
        imagen: "añejo.jpg"
    },
    {
        id: 4,
        nombre: "Mezcal Joven",
        descripcion: "Mezcal sin añejamiento, conserva el sabor puro del agave.",
        precio: 380,
        imagen: "joven.jpg"
    },
    {
        id: 5,
        nombre: "Mezcal de mango",
        descripcion: "Destilado con frutas de mango, sabor excepcional.",
        precio: 850,
        imagen: "mango.jpg"
    },
    {
        id: 6,
        nombre: "Mezcal alacran",
        descripcion: "Mezcal fuerte, textura inigualable.",
        precio: 550,
        imagen: "alacran.jpg"
    }
];

// Función para obtener el carrito del localStorage
function obtenerCarrito() {
    const carrito = localStorage.getItem('carrito');
    try {
        return carrito ? JSON.parse(carrito) : [];
    } catch (e) {
        return [];
    }
}

// Función para guardar el carrito en el localStorage
function guardarCarrito(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Función para agregar un producto al carrito (MEJORADA)
function agregarAlCarrito(idProducto) {
    console.log('Intentando agregar producto ID:', idProducto);
    
    const carrito = obtenerCarrito();
    const producto = productos.find(p => p.id === idProducto);
    
    if (!producto) {
        console.error('Producto no encontrado con ID:', idProducto);
        alert('Producto no encontrado');
        return;
    }
    
    // Verificar si el producto ya está en el carrito
    const itemExistente = carrito.find(item => item.id === idProducto);
    
    if (itemExistente) {
        itemExistente.cantidad += 1;
        console.log('Producto existente, cantidad aumentada a:', itemExistente.cantidad);
    } else {
        const nuevoItem = {
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            descripcion: producto.descripcion,
            cantidad: 1
        };
        carrito.push(nuevoItem);
        console.log('Nuevo producto agregado:', nuevoItem);
    }
    
    guardarCarrito(carrito);
    actualizarContadorCarrito();
    mostrarMensajeCarrito('✅ Producto agregado al carrito');
    
    // Debug: mostrar carrito actual
    console.log('Carrito actual:', carrito);
}

// Función para eliminar un producto del carrito
function eliminarDelCarrito(idProducto) {
    let carrito = obtenerCarrito();
    const cantidadInicial = carrito.length;
    carrito = carrito.filter(item => item.id !== idProducto);
    
    if (carrito.length !== cantidadInicial) {
        guardarCarrito(carrito);
        actualizarContadorCarrito();
        if (typeof renderizarCarrito === 'function') {
            renderizarCarrito();
        }
        mostrarMensajeCarrito('🗑️ Producto eliminado');
    }
}

// Función para actualizar la cantidad de un producto en el carrito
function actualizarCantidad(idProducto, nuevaCantidad) {
    if (nuevaCantidad < 1) {
        eliminarDelCarrito(idProducto);
        return;
    }
    
    const carrito = obtenerCarrito();
    const item = carrito.find(item => item.id === idProducto);
    
    if (item) {
        item.cantidad = nuevaCantidad;
        guardarCarrito(carrito);
        actualizarContadorCarrito();
        if (typeof renderizarCarrito === 'function') {
            renderizarCarrito();
        }
    }
}

// Función para vaciar el carrito
function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        localStorage.removeItem('carrito');
        actualizarContadorCarrito();
        if (typeof renderizarCarrito === 'function') {
            renderizarCarrito();
        }
        mostrarMensajeCarrito('🗑️ Carrito vaciado');
    }
}

// Función para calcular el total del carrito
function calcularTotal() {
    const carrito = obtenerCarrito();
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
}

// Función para actualizar el contador del carrito en el navbar (MEJORADA)
function actualizarContadorCarrito() {
    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    console.log('Actualizando contador del carrito. Total items:', totalItems);
    
    // Actualizar el texto del enlace del carrito en TODOS los enlaces
    document.querySelectorAll('a[href="carrito.html"]').forEach(enlaceCarrito => {
        if (enlaceCarrito) {
            if (totalItems > 0) {
                enlaceCarrito.innerHTML = `🛒 Carrito (${totalItems})`;
            } else {
                enlaceCarrito.innerHTML = '🛒 Carrito';
            }
        }
    });
}

// Función para mostrar mensajes en el carrito
function mostrarMensajeCarrito(mensaje) {
    // Eliminar mensajes anteriores si existen
    const mensajesAnteriores = document.querySelectorAll('.mensaje-carrito-temporal');
    mensajesAnteriores.forEach(mensaje => mensaje.remove());
    
    // Crear elemento de mensaje temporal
    const mensajeElemento = document.createElement('div');
    mensajeElemento.textContent = mensaje;
    mensajeElemento.className = 'mensaje-carrito-temporal';
    mensajeElemento.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: var(--dorado);
        color: var(--negro);
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        font-weight: bold;
        font-family: 'Poppins', sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideInRight 0.3s ease;
        border: 1px solid var(--dorado-brillo);
    `;
    
    document.body.appendChild(mensajeElemento);
    
    // Agregar estilos de animación si no existen
    if (!document.querySelector('#estilos-mensajes-carrito')) {
        const estilos = document.createElement('style');
        estilos.id = 'estilos-mensajes-carrito';
        estilos.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(estilos);
    }
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        mensajeElemento.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (mensajeElemento.parentNode) {
                mensajeElemento.parentNode.removeChild(mensajeElemento);
            }
        }, 300);
    }, 3000);
}

// Función para renderizar el carrito en la página del carrito (MEJORADA)
function renderizarCarrito() {
    const carritoVacio = document.getElementById('carrito-vacio');
    const carritoContenido = document.getElementById('carrito-contenido');
    const carritoItems = document.getElementById('carrito-items');
    const carritoTotal = document.getElementById('carrito-total');
    const subtotal = document.getElementById('subtotal');
    const envio = document.getElementById('envio');
    
    if (!carritoVacio || !carritoContenido || !carritoItems) {
        console.log('Elementos del carrito no encontrados en esta página');
        return;
    }
    
    const carrito = obtenerCarrito();
    console.log('Renderizando carrito con', carrito.length, 'productos');
    
    if (carrito.length === 0) {
        carritoVacio.style.display = 'block';
        carritoContenido.style.display = 'none';
    } else {
        carritoVacio.style.display = 'none';
        carritoContenido.style.display = 'grid';
        
        // Renderizar items del carrito
        carritoItems.innerHTML = '';
        carrito.forEach(item => {
            const itemElemento = document.createElement('div');
            itemElemento.className = 'carrito-item';
            itemElemento.innerHTML = `
                <img src="${item.imagen}" alt="${item.nombre}" onerror="this.src='placeholder.jpg'">
                <div class="carrito-item-info">
                    <h4>${item.nombre}</h4>
                    <p>${item.descripcion}</p>
                </div>
                <div class="carrito-item-cantidad">
                    <button class="cantidad-btn" onclick="actualizarCantidad(${item.id}, ${item.cantidad - 1})">-</button>
                    <span>${item.cantidad}</span>
                    <button class="cantidad-btn" onclick="actualizarCantidad(${item.id}, ${item.cantidad + 1})">+</button>
                </div>
                <div class="carrito-item-precio">
                    $${(item.precio * item.cantidad).toLocaleString()} MXN
                </div>
                <button class="carrito-item-eliminar" onclick="eliminarDelCarrito(${item.id})">×</button>
            `;
            carritoItems.appendChild(itemElemento);
        });
        
        // Actualizar totales
        const total = calcularTotal();
        const costoEnvio = 99;
        const totalFinal = total + costoEnvio;
        
        if (subtotal) subtotal.textContent = total.toLocaleString();
        if (envio) envio.textContent = costoEnvio.toLocaleString();
        if (carritoTotal) carritoTotal.textContent = totalFinal.toLocaleString();
    }
}

// Función para procesar pedido (MEJORADA)
function procesarPedido() {
    const usuario = obtenerUsuarioActual();
    const carrito = obtenerCarrito();
    
    if (!usuario) {
        alert('Debes iniciar sesión para realizar un pedido');
        window.location.href = 'login.html';
        return;
    }
    
    if (carrito.length === 0) {
        alert('El carrito está vacío');
        return;
    }
    
    const total = calcularTotal();
    const envio = 99;
    const totalFinal = total + envio;
    
    // Crear resumen detallado para confirmación
    let resumen = '¿Confirmar pedido?\n\n';
    carrito.forEach(item => {
        resumen += `${item.nombre} x${item.cantidad} - $${(item.precio * item.cantidad).toLocaleString()} MXN\n`;
    });
    resumen += `\nSubtotal: $${total.toLocaleString()} MXN\n`;
    resumen += `Envío: $${envio.toLocaleString()} MXN\n`;
    resumen += `Total: $${totalFinal.toLocaleString()} MXN\n\n`;
    resumen += `¿Proceder con la compra?`;
    
    const confirmar = confirm(resumen);
    
    if (!confirmar) {
        return;
    }
    
    // Mostrar loading
    const procesarBtn = document.getElementById('procesar-pedido');
    if (procesarBtn) {
        const originalText = procesarBtn.textContent;
        procesarBtn.textContent = 'Procesando...';
        procesarBtn.disabled = true;
        
        // Simular procesamiento
        setTimeout(() => {
            try {
                // Generar ID único para el pedido
                const pedido_id = 'TZ-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
                const fechaCompleta = new Date().toLocaleString('es-MX');
                
                // Crear objeto de pedido
                const pedido = {
                    pedido_id: pedido_id,
                    usuario: usuario.email,
                    nombre_usuario: usuario.nombre,
                    items: carrito.map(item => ({...item})), // Copia profunda
                    subtotal: total,
                    envio: envio,
                    total: totalFinal,
                    fecha: new Date().toISOString(),
                    fecha_completa: fechaCompleta,
                    estado: 'pendiente'
                };
                
                // Guardar pedido en historial
                guardarPedidoEnHistorial(pedido);
                
                // Limpiar carrito
                localStorage.removeItem('carrito');
                actualizarContadorCarrito();
                
                // Mostrar mensaje de éxito
                mostrarMensajeExito(pedido);
                
                // Redirigir después de cerrar el mensaje
                setTimeout(() => {
                    window.location.href = 'historial_pedidos.html';
                }, 500);
                
            } catch (error) {
                console.error('Error al procesar pedido:', error);
                alert('Error al procesar el pedido. Inténtalo de nuevo.');
                if (procesarBtn) {
                    procesarBtn.textContent = originalText;
                    procesarBtn.disabled = false;
                }
            }
        }, 1500);
    }
}

// Función auxiliar para obtener usuario actual
function obtenerUsuarioActual() {
    try {
        return JSON.parse(localStorage.getItem('usuarioActual'));
    } catch (e) {
        return null;
    }
}

// Función para mostrar mensaje de éxito
function mostrarMensajeExito(pedido) {
    const mensajeHTML = `
        <div class="mensaje-exito-pedido" style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--gris-oscuro);
            padding: 2rem;
            border-radius: 15px;
            border: 2px solid var(--dorado);
            z-index: 10000;
            text-align: center;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        ">
            <div style="color: var(--dorado); font-size: 3rem; margin-bottom: 1rem;">✅</div>
            <h3 style="color: var(--dorado); margin-bottom: 1rem; font-family: 'Cinzel', serif;">¡Pedido Completado!</h3>
            <div style="text-align: left; margin-bottom: 1.5rem;">
                <p style="margin-bottom: 0.5rem;"><strong>ID del Pedido:</strong> ${pedido.pedido_id}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Total:</strong> $${pedido.total.toLocaleString()} MXN</p>
                <p style="margin-bottom: 0.5rem;"><strong>Fecha:</strong> ${pedido.fecha_completa}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Estado:</strong> ${pedido.estado}</p>
            </div>
            <p style="color: #ccc; margin-bottom: 1.5rem; font-size: 0.9rem;">
                Tu pedido ha sido procesado exitosamente. Revisa tu historial de pedidos.
            </p>
            <button onclick="cerrarMensajeExito()" style="
                background: var(--dorado);
                color: var(--negro);
                border: none;
                padding: 0.8rem 2rem;
                border-radius: 25px;
                font-weight: bold;
                cursor: pointer;
                transition: 0.3s;
                margin-bottom: 1rem;
            ">Ver Historial</button>
            <br>
            <button onclick="cerrarMensajeExito()" style="
                background: transparent;
                color: #ccc;
                border: 1px solid #666;
                padding: 0.5rem 1.5rem;
                border-radius: 25px;
                font-weight: bold;
                cursor: pointer;
                transition: 0.3s;
            ">Continuar Comprando</button>
        </div>
        <div class="overlay-mensaje-exito" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            z-index: 9999;
        "></div>
    `;
    
    // Remover mensajes anteriores si existen
    document.querySelectorAll('.mensaje-exito-pedido, .overlay-mensaje-exito').forEach(el => el.remove());
    
    document.body.insertAdjacentHTML('beforeend', mensajeHTML);
}

// Función para cerrar mensaje de éxito
function cerrarMensajeExito() {
    document.querySelectorAll('.mensaje-exito-pedido, .overlay-mensaje-exito').forEach(el => el.remove());
}

// Función para guardar pedido en historial
function guardarPedidoEnHistorial(pedido) {
    const historial = JSON.parse(localStorage.getItem('historialPedidos')) || [];
    historial.unshift(pedido);
    
    // Mantener solo los últimos 50 pedidos
    if (historial.length > 50) {
        historial.pop();
    }
    
    localStorage.setItem('historialPedidos', JSON.stringify(historial));
}

// Función para obtener historial de pedidos
function obtenerHistorialPedidos() {
    try {
        return JSON.parse(localStorage.getItem('historialPedidos')) || [];
    } catch (e) {
        return [];
    }
}

// ====== INICIALIZACIÓN MEJORADA ======
document.addEventListener('DOMContentLoaded', function() {
    console.log('Carrito.js inicializando...');
    
    // 1. Configurar botones "Agregar al carrito" en productos.html
    document.querySelectorAll('.agregar-carrito').forEach(boton => {
        boton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const productoElement = this.closest('.producto');
            if (productoElement) {
                const idProducto = parseInt(productoElement.getAttribute('data-id'));
                console.log('Botón clickeado, producto ID:', idProducto);
                agregarAlCarrito(idProducto);
            }
        });
    });
    
    // 2. Configurar botón "Agregar al carrito" en modal
    const agregarCarritoModal = document.querySelector('.agregar-carrito-modal');
    if (agregarCarritoModal) {
        agregarCarritoModal.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = document.getElementById('modal-producto');
            if (modal) {
                const modalContenido = modal.querySelector('.modal-contenido');
                if (modalContenido) {
                    const productoId = parseInt(modalContenido.getAttribute('data-producto-id'));
                    console.log('Agregando desde modal, producto ID:', productoId);
                    agregarAlCarrito(productoId);
                    modal.style.display = 'none';
                }
            }
        });
    }
    
    // 3. Renderizar carrito si estamos en la página del carrito
    if (window.location.pathname.includes('carrito.html')) {
        console.log('Página de carrito detectada, renderizando...');
        renderizarCarrito();
        
        // Configurar eventos específicos del carrito
        const vaciarBtn = document.getElementById('vaciar-carrito');
        if (vaciarBtn) {
            vaciarBtn.addEventListener('click', vaciarCarrito);
        }
        
        const procesarBtn = document.getElementById('procesar-pedido');
        if (procesarBtn) {
            procesarBtn.addEventListener('click', procesarPedido);
        }
    }
    
    // 4. Actualizar contador del carrito
    actualizarContadorCarrito();
    
    // 5. Inicializar autenticación si está disponible
    if (typeof inicializarSesionGlobal === 'function') {
        inicializarSesionGlobal();
    }
    
    console.log('Carrito.js inicializado correctamente');
});

// ====== CONFIGURACIÓN GLOBAL MEJORADA ======
// Configurar botones incluso si se cargan dinámicamente
function configurarBotonesCarritoGlobalmente() {
    // Usar delegación de eventos para botones dinámicos
    document.addEventListener('click', function(e) {
        // Verificar si es un botón "Agregar al carrito"
        if (e.target.classList.contains('agregar-carrito') || 
            e.target.closest('.agregar-carrito')) {
            e.preventDefault();
            
            const boton = e.target.classList.contains('agregar-carrito') ? 
                         e.target : e.target.closest('.agregar-carrito');
            
            const productoElement = boton.closest('.producto');
            if (productoElement) {
                const idProducto = parseInt(productoElement.getAttribute('data-id'));
                console.log('Botón global clickeado, producto ID:', idProducto);
                agregarAlCarrito(idProducto);
            }
        }
        
        // Verificar si es un botón del banner
        if (e.target.classList.contains('btn-banner') || 
            e.target.closest('.btn-banner')) {
            e.preventDefault();
            console.log('Botón del banner clickeado');
            agregarAlCarrito(1); // Producto ID 1 por defecto para banners
        }
    });
}

// Ejecutar configuración global
configurarBotonesCarritoGlobalmente();

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
    window.agregarAlCarrito = agregarAlCarrito;
    window.eliminarDelCarrito = eliminarDelCarrito;
    window.actualizarCantidad = actualizarCantidad;
    window.vaciarCarrito = vaciarCarrito;
    window.procesarPedido = procesarPedido;
    window.cerrarMensajeExito = cerrarMensajeExito;
    window.obtenerHistorialPedidos = obtenerHistorialPedidos;
    window.actualizarContadorCarrito = actualizarContadorCarrito;
    window.renderizarCarrito = renderizarCarrito;
}
