// Sistema de autenticación para Tzoma - VERSIÓN MEJORADA CON CIERRE DE SESIÓN

// Usuario administrador por defecto
const ADMIN_CREDENTIALS = {
    email: "admin@tzoma.com",
    password: "admin123",
    nombre: "Administrador",
    rol: "admin"
};

// ====== FUNCIONES BÁSICAS ======
function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem('usuarios')) || [];
}

function guardarUsuarios(usuarios) {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function obtenerUsuarioActual() {
    const usuario = localStorage.getItem('usuarioActual');
    try {
        return usuario ? JSON.parse(usuario) : null;
    } catch (e) {
        return null;
    }
}

function esAdministrador() {
    const usuario = obtenerUsuarioActual();
    return usuario && usuario.rol === 'admin';
}

// ====== CERRAR SESIÓN MEJORADO ======
function cerrarSesion() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        // Solo eliminar la sesión, mantener otros datos
        localStorage.removeItem('usuarioActual');
        
        // Mostrar mensaje
        mostrarNotificacion('✅ Sesión cerrada correctamente', 'exito');
        
        // Redirigir después de 1 segundo
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// ====== NOTIFICACIONES ======
function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear elemento de notificación
    const notificacion = document.createElement('div');
    notificacion.textContent = mensaje;
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${tipo === 'exito' ? 'var(--dorado)' : tipo === 'error' ? '#ef4444' : 'var(--gris-oscuro)'};
        color: ${tipo === 'exito' ? 'var(--negro)' : 'var(--blanco)'};
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        font-weight: bold;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideInRight 0.3s ease;
        border: 1px solid ${tipo === 'exito' ? 'var(--dorado-brillo)' : 'rgba(255,255,255,0.1)'};
        font-family: 'Poppins', sans-serif;
    `;
    
    document.body.appendChild(notificacion);
    
    // Eliminar después de 3 segundos
    setTimeout(() => {
        notificacion.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 300);
    }, 3000);
    
    // Agregar estilos de animación si no existen
    if (!document.querySelector('#estilos-notificaciones')) {
        const estilos = document.createElement('style');
        estilos.id = 'estilos-notificaciones';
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
}

// ====== ACTUALIZAR INTERFAZ DE USUARIO (VERSIÓN SIMPLIFICADA) ======
function actualizarInterfazUsuario() {
    const usuario = obtenerUsuarioActual();
    const authItem = document.getElementById('auth-item');
    
    if (!authItem) {
        console.log('Elemento auth-item no encontrado en esta página');
        return;
    }
    
    if (usuario) {
        // Usuario autenticado - MOSTRAR BOTÓN VISIBLE
        authItem.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="color: var(--dorado); font-weight: 500;">
                    ${usuario.rol === 'admin' ? '👑' : '👤'} ${usuario.nombre}
                </span>
                <button onclick="cerrarSesion()" style="
                    background: transparent;
                    color: #ef4444;
                    border: 1px solid #ef4444;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    cursor: pointer;
                    font-weight: 500;
                    transition: all 0.3s;
                    font-family: 'Poppins', sans-serif;
                " onmouseover="this.style.background='rgba(239, 68, 68, 0.1)'" 
                onmouseout="this.style.background='transparent'">
                    🚪 Cerrar sesión
                </button>
            </div>
        `;
    } else {
        // Usuario no autenticado
        authItem.innerHTML = '<a href="login.html" style="color: var(--blanco); text-decoration: none;">Login</a>';
    }
    
    // Actualizar bienvenida en index.html si existe
    const tituloBienvenida = document.getElementById('bienvenida-titulo');
    if (usuario && tituloBienvenida) {
        tituloBienvenida.textContent = `Bienvenido, ${usuario.nombre}`;
    }
}

// ====== INICIAR SESIÓN ======
function iniciarSesion(email, password) {
    // Verificar si es el administrador
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        localStorage.setItem('usuarioActual', JSON.stringify(ADMIN_CREDENTIALS));
        return { exito: true, mensaje: 'Inicio de sesión exitoso como administrador.', esAdmin: true };
    }
    
    // Verificar usuarios normales
    const usuarios = obtenerUsuarios();
    const usuario = usuarios.find(u => u.email === email && u.password === password);
    
    if (usuario) {
        localStorage.setItem('usuarioActual', JSON.stringify(usuario));
        return { exito: true, mensaje: 'Inicio de sesión exitoso.', esAdmin: false };
    } else {
        return { exito: false, mensaje: 'Correo electrónico o contraseña incorrectos.' };
    }
}

// ====== REGISTRAR USUARIO ======
function registrarUsuario(nombre, email, password) {
    const usuarios = obtenerUsuarios();
    
    // Verificar si el usuario ya existe
    if (usuarios.find(usuario => usuario.email === email)) {
        return { exito: false, mensaje: 'Este correo electrónico ya está registrado.' };
    }
    
    // Crear nuevo usuario
    const nuevoUsuario = {
        id: Date.now().toString(),
        nombre,
        email,
        password,
        fechaRegistro: new Date().toISOString(),
        rol: 'usuario'
    };
    
    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);
    
    return { exito: true, mensaje: 'Usuario registrado exitosamente. Ahora puedes iniciar sesión.' };
}

// ====== VALIDACIONES ======
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// ====== MOSTRAR MENSAJES ======
function mostrarMensaje(elementoId, mensaje, tipo) {
    const elemento = document.getElementById(elementoId);
    if (!elemento) return;
    
    elemento.innerHTML = `<div class="mensaje ${tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error'}">${mensaje}</div>`;
    
    // Limpiar mensaje después de 5 segundos
    setTimeout(() => {
        elemento.innerHTML = '';
    }, 5000);
}

// ====== INICIALIZACIÓN GLOBAL ======
function inicializarSesionGlobal() {
    try {
        // 1. Verificar acceso por edad
        const accesoBloqueado = localStorage.getItem('accesoBloqueado');
        if (accesoBloqueado === 'true' && !window.location.pathname.includes('index.html')) {
            window.location.href = 'index.html';
            return;
        }
        
        // 2. Actualizar interfaz de usuario
        actualizarInterfazUsuario();
        
        // 3. Actualizar contador del carrito si la función existe
        if (typeof actualizarContadorCarrito === 'function') {
            actualizarContadorCarrito();
        }
        
        // 4. Verificar autenticación en páginas protegidas
        const paginaActual = window.location.pathname.split('/').pop();
        const usuario = obtenerUsuarioActual();
        
        const paginasProtegidas = ['carrito.html', 'historial_pedidos.html', 'admin.html'];
        if (paginasProtegidas.includes(paginaActual) && !usuario) {
            window.location.href = 'login.html';
            return;
        }
        
        // 5. Verificar admin en páginas de administración
        if (paginaActual === 'admin.html' && (!usuario || usuario.rol !== 'admin')) {
            mostrarNotificacion('Acceso denegado. Solo administradores pueden acceder a esta página.', 'error');
            setTimeout(() => window.location.href = 'index.html', 2000);
            return;
        }
        
    } catch (error) {
        console.error('Error en inicializarSesionGlobal:', error);
    }
}

// ====== CONFIGURACIÓN DE FORMULARIOS ======
function configurarFormularios() {
    // Formulario de registro
    const formularioRegistro = document.getElementById('registro-form');
    if (formularioRegistro) {
        formularioRegistro.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nombre = document.getElementById('nombre-registro').value.trim();
            const email = document.getElementById('email-registro').value.trim();
            const password = document.getElementById('password-registro').value;
            const confirmarPassword = document.getElementById('confirmar-password').value;
            
            // Validaciones básicas
            if (!nombre || !email || !password) {
                mostrarMensaje('mensaje-registro', 'Todos los campos son obligatorios.', 'error');
                return;
            }
            
            if (password.length < 6) {
                mostrarMensaje('mensaje-registro', 'La contraseña debe tener al menos 6 caracteres.', 'error');
                return;
            }
            
            if (password !== confirmarPassword) {
                mostrarMensaje('mensaje-registro', 'Las contraseñas no coinciden.', 'error');
                return;
            }
            
            if (!validateEmail(email)) {
                mostrarMensaje('mensaje-registro', 'Por favor, ingresa un correo electrónico válido.', 'error');
                return;
            }
            
            const resultado = registrarUsuario(nombre, email, password);
            
            if (resultado.exito) {
                mostrarMensaje('mensaje-registro', resultado.mensaje, 'exito');
                formularioRegistro.reset();
                
                // Redirigir después de 2 segundos
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                mostrarMensaje('mensaje-registro', resultado.mensaje, 'error');
            }
        });
    }
    
    // Formulario de login
    const formularioLogin = document.getElementById('login-form');
    if (formularioLogin) {
        formularioLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email-login').value.trim();
            const password = document.getElementById('password-login').value;
            
            if (!email || !password) {
                mostrarMensaje('mensaje-login', 'Todos los campos son obligatorios.', 'error');
                return;
            }
            
            if (!validateEmail(email)) {
                mostrarMensaje('mensaje-login', 'Por favor, ingresa un correo electrónico válido.', 'error');
                return;
            }
            
            const resultado = iniciarSesion(email, password);
            
            if (resultado.exito) {
                mostrarMensaje('mensaje-login', resultado.mensaje, 'exito');
                
                // Actualizar interfaz
                setTimeout(() => {
                    actualizarInterfazUsuario();
                    if (typeof actualizarContadorCarrito === 'function') {
                        actualizarContadorCarrito();
                    }
                    mostrarNotificacion('✅ Sesión iniciada correctamente', 'exito');
                }, 500);
                
                // Redirigir
                setTimeout(() => {
                    if (resultado.esAdmin) {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'index.html';
                    }
                }, 1000);
            } else {
                mostrarMensaje('mensaje-login', resultado.mensaje, 'error');
            }
        });
    }
}

// ====== VALIDACIONES EN TIEMPO REAL ======
function agregarValidacionesFormulario() {
    // Validación de email en registro
    const emailRegistro = document.getElementById('email-registro');
    if (emailRegistro) {
        emailRegistro.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.style.borderColor = '#f44336';
            } else {
                this.style.borderColor = '';
            }
        });
    }
    
    // Validación de email en login
    const emailLogin = document.getElementById('email-login');
    if (emailLogin) {
        emailLogin.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.style.borderColor = '#f44336';
            } else {
                this.style.borderColor = '';
            }
        });
    }
    
    // Validación de confirmación de contraseña
    const passwordRegistro = document.getElementById('password-registro');
    const confirmarPassword = document.getElementById('confirmar-password');
    
    if (passwordRegistro && confirmarPassword) {
        confirmarPassword.addEventListener('input', function() {
            if (this.value !== passwordRegistro.value) {
                this.style.borderColor = '#f44336';
            } else {
                this.style.borderColor = '';
            }
        });
    }
}

// ====== EVENTO DOMContentLoaded ======
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sesión
    inicializarSesionGlobal();
    
    // Configurar formularios
    configurarFormularios();
    
    // Agregar validaciones en tiempo real
    agregarValidacionesFormulario();
});

// ====== EXPORTAR FUNCIONES PARA USO GLOBAL ======
if (typeof window !== 'undefined') {
    window.obtenerUsuarioActual = obtenerUsuarioActual;
    window.cerrarSesion = cerrarSesion;
    window.esAdministrador = esAdministrador;
    window.inicializarSesionGlobal = inicializarSesionGlobal;
    window.mostrarNotificacion = mostrarNotificacion;
    window.actualizarInterfazUsuario = actualizarInterfazUsuario;
}