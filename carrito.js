// Sistema de carrito de compras para Tzoma

// Base de datos de productos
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
    return JSON.parse(localStorage.getItem('carrito')) || [];
}

// Función para guardar el carrito en el localStorage
function guardarCarrito(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Función para agregar un producto al carrito
function agregarAlCarrito(idProducto) {
    const carrito = obtenerCarrito();
    const producto = productos.find(p => p.id === idProducto);
    
    if (!producto) {
        alert('Producto no encontrado');
        return;
    }
    
    // Verificar si el producto ya está en el carrito
    const itemExistente = carrito.find(item => item.id === idProducto);
    
    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            descripcion: producto.descripcion,
            cantidad: 1
        });
    }
    
    guardarCarrito(carrito);
    actualizarContadorCarrito();
    mostrarMensajeCarrito('Producto agregado al carrito');
}

// Función para eliminar un producto del carrito
function eliminarDelCarrito(idProducto) {
    let carrito = obtenerCarrito();
    carrito = carrito.filter(item => item.id !== idProducto);
    guardarCarrito(carrito);
    actualizarContadorCarrito();
    renderizarCarrito();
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
        renderizarCarrito();
    }
}

// Función para vaciar el carrito
function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        localStorage.removeItem('carrito');
        actualizarContadorCarrito();
        renderizarCarrito();
    }
}

// Función para calcular el total del carrito
function calcularTotal() {
    const carrito = obtenerCarrito();
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
}

// Función para actualizar el contador del carrito en el navbar
function actualizarContadorCarrito() {
    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    // Actualizar el texto del enlace del carrito
    const enlaceCarrito = document.querySelector('a[href="carrito.html"]');
    if (enlaceCarrito) {
        if (totalItems > 0) {
            enlaceCarrito.innerHTML = `Carrito (${totalItems})`;
        } else {
            enlaceCarrito.innerHTML = 'Carrito';
        }
    }
}

// Función para mostrar mensajes en el carrito
function mostrarMensajeCarrito(mensaje) {
    // Crear elemento de mensaje temporal
    const mensajeElemento = document.createElement('div');
    mensajeElemento.textContent = mensaje;
    mensajeElemento.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--dorado);
        color: var(--negro);
        padding: 10px 15px;
        border-radius: 5px;
        z-index: 1000;
        font-weight: bold;
        font-family: 'Montserrat', sans-serif;
    `;
    
    document.body.appendChild(mensajeElemento);
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        document.body.removeChild(mensajeElemento);
    }, 3000);
}

// Función para renderizar el carrito en la página del carrito
function renderizarCarrito() {
    const carritoVacio = document.getElementById('carrito-vacio');
    const carritoContenido = document.getElementById('carrito-contenido');
    const carritoItems = document.getElementById('carrito-items');
    const carritoTotal = document.getElementById('carrito-total');
    const subtotal = document.getElementById('subtotal');
    const envio = document.getElementById('envio');
    
    const carrito = obtenerCarrito();
    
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
                <img src="${item.imagen}" alt="${item.nombre}" onerror="this.src='mezart.webp'">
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
        
        subtotal.textContent = total.toLocaleString();
        envio.textContent = costoEnvio.toLocaleString();
        carritoTotal.textContent = totalFinal.toLocaleString();
    }
}

// Función para procesar pedido (VERSIÓN MEJORADA - funciona sin PHP)
function procesarPedido() {
    const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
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
    
    // Mostrar confirmación detallada
    const confirmar = confirm(
        `¿Confirmar pedido?\n\n` +
        `Productos: ${carrito.reduce((sum, item) => sum + item.cantidad, 0)}\n` +
        `Subtotal: $${total.toLocaleString()} MXN\n` +
        `Envío: $${envio.toLocaleString()} MXN\n` +
        `Total: $${totalFinal.toLocaleString()} MXN\n\n` +
        `¿Proceder con la compra?`
    );
    
    if (!confirmar) {
        return;
    }
    
    // Mostrar loading
    const procesarBtn = document.getElementById('procesar-pedido');
    const originalText = procesarBtn.textContent;
    procesarBtn.textContent = 'Procesando...';
    procesarBtn.disabled = true;
    
    // Simular procesamiento (reemplaza la llamada a PHP)
    setTimeout(() => {
        try {
            // Generar ID único para el pedido
            const pedido_id = 'TZ-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
            const fecha = new Date().toISOString();
            
            // Crear objeto de pedido
            const pedido = {
                pedido_id: pedido_id,
                usuario: usuario.email,
                nombre_usuario: usuario.nombre,
                items: [...carrito], // Copia del carrito
                subtotal: total,
                envio: envio,
                total: totalFinal,
                fecha: fecha,
                estado: 'completado',
                fecha_completa: new Date().toLocaleString('es-MX')
            };
            
            // Guardar pedido en historial
            guardarPedidoEnHistorial(pedido);
            
            // Limpiar carrito
            localStorage.removeItem('carrito');
            actualizarContadorCarrito();
            renderizarCarrito();
            
            // Mostrar mensaje de éxito
            mostrarMensajeExito(pedido);
            
        } catch (error) {
            console.error('Error al procesar pedido:', error);
            alert('Error al procesar el pedido. Inténtalo de nuevo.');
        } finally {
            // Restaurar botón
            procesarBtn.textContent = originalText;
            procesarBtn.disabled = false;
        }
    }, 2000); // Simular delay de procesamiento
}

// Función para mostrar mensaje de éxito
function mostrarMensajeExito(pedido) {
    const mensajeHTML = `
        <div style="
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
                <p style="margin-bottom: 0.5rem;"><strong>Cliente:</strong> ${pedido.nombre_usuario}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Productos:</strong> ${pedido.items.reduce((sum, item) => sum + item.cantidad, 0)}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Subtotal:</strong> $${pedido.subtotal.toLocaleString()} MXN</p>
                <p style="margin-bottom: 0.5rem;"><strong>Envío:</strong> $${pedido.envio.toLocaleString()} MXN</p>
                <p style="margin-bottom: 1rem;"><strong>Total:</strong> $${pedido.total.toLocaleString()} MXN</p>
                <p style="margin-bottom: 0.5rem;"><strong>Fecha:</strong> ${pedido.fecha_completa}</p>
            </div>
            <p style="color: #ccc; margin-bottom: 1.5rem; font-size: 0.9rem;">
                Tu pedido ha sido procesado exitosamente. Te contactaremos pronto para confirmar la entrega.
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
            " onmouseover="this.style.background='var(--dorado-brillo)'" 
               onmouseout="this.style.background='var(--dorado)'">Aceptar</button>
        </div>
        <div style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            z-index: 9999;
        " onclick="cerrarMensajeExito()"></div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', mensajeHTML);
}

// Función para cerrar mensaje de éxito
function cerrarMensajeExito() {
    const mensaje = document.querySelector('[style*="position: fixed; top: 50%; left: 50%;"]');
    const overlay = document.querySelector('[style*="position: fixed; top: 0; left: 0; width: 100%; height: 100%;"]');
    
    if (mensaje) mensaje.remove();
    if (overlay) overlay.remove();
    
    // Redirigir a la página de inicio después de cerrar
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// Función para guardar pedido en historial
function guardarPedidoEnHistorial(pedido) {
    const historial = JSON.parse(localStorage.getItem('historialPedidos')) || [];
    historial.unshift(pedido); // Agregar al inicio del array
    
    // Mantener solo los últimos 50 pedidos
    if (historial.length > 50) {
        historial.pop();
    }
    
    localStorage.setItem('historialPedidos', JSON.stringify(historial));
}

// Función para obtener historial de pedidos
function obtenerHistorialPedidos() {
    return JSON.parse(localStorage.getItem('historialPedidos')) || [];
}

// Eventos cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sesión globalmente
    if (typeof inicializarSesionGlobal === 'function') {
        inicializarSesionGlobal();
    } else {
        // Fallback: actualizar interfaz básica
        const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
        if (usuario) {
            const authItem = document.getElementById('auth-item');
            if (authItem) {
                authItem.innerHTML = `<a href="#">${usuario.nombre}</a>`;
            }
        }
        actualizarContadorCarrito();
    }
    
    // Renderizar carrito si estamos en la página del carrito
    if (document.getElementById('carrito-items')) {
        renderizarCarrito();
        
        // Evento para vaciar carrito
        const vaciarBtn = document.getElementById('vaciar-carrito');
        if (vaciarBtn) {
            vaciarBtn.addEventListener('click', vaciarCarrito);
        }
        
        // Evento para procesar pedido
        const procesarBtn = document.getElementById('procesar-pedido');
        if (procesarBtn) {
            procesarBtn.addEventListener('click', procesarPedido);
        }
    }
    
    // Eventos para botones "Agregar al carrito" en productos
    document.querySelectorAll('.agregar-carrito').forEach(boton => {
        boton.addEventListener('click', function() {
            const productoElement = this.closest('.producto');
            if (productoElement) {
                const idProducto = parseInt(productoElement.getAttribute('data-id'));
                agregarAlCarrito(idProducto);
            }
        });
    });
});

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
    window.agregarAlCarrito = agregarAlCarrito;
    window.eliminarDelCarrito = eliminarDelCarrito;
    window.actualizarCantidad = actualizarCantidad;
    window.vaciarCarrito = vaciarCarrito;
    window.procesarPedido = procesarPedido;
    window.cerrarMensajeExito = cerrarMensajeExito;
    window.obtenerHistorialPedidos = obtenerHistorialPedidos;
}