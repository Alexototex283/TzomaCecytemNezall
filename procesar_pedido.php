<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    
    // Validar datos recibidos
    if (!$datos || !isset($datos['usuario']) || !isset($datos['items'])) {
        echo json_encode(['exito' => false, 'mensaje' => 'Datos incompletos']);
        exit;
    }
    
    // Generar ID único para el pedido
    $pedido_id = 'TZ-' . date('Ymd') . '-' . uniqid();
    $fecha = date('Y-m-d H:i:s');
    
    // Calcular total (por seguridad, recalcular en el servidor)
    $total = 0;
    foreach ($datos['items'] as $item) {
        $total += $item['precio'] * $item['cantidad'];
    }
    
    // Agregar costo de envío
    $envio = 99;
    $total_final = $total + $envio;
    
    // Crear estructura del pedido
    $pedido = [
        'pedido_id' => $pedido_id,
        'usuario' => $datos['usuario'],
        'items' => $datos['items'],
        'subtotal' => $total,
        'envio' => $envio,
        'total' => $total_final,
        'fecha' => $fecha,
        'estado' => 'pendiente'
    ];
    
    // Guardar pedido en archivo JSON (en un caso real sería en base de datos)
    $pedidos = [];
    if (file_exists('pedidos.json')) {
        $pedidos = json_decode(file_get_contents('pedidos.json'), true) ?: [];
    }
    
    $pedidos[] = $pedodo;
    file_put_contents('pedidos.json', json_encode($pedidos, JSON_PRETTY_PRINT));
    
    // Respuesta exitosa
    $respuesta = [
        'exito' => true,
        'mensaje' => 'Pedido procesado exitosamente',
        'pedido_id' => $pedido_id,
        'fecha' => $fecha,
        'total' => $total_final,
        'subtotal' => $total,
        'envio' => $envio
    ];
    
    echo json_encode($respuesta);
    
} else {
    http_response_code(405);
    echo json_encode(['exito' => false, 'mensaje' => 'Método no permitido']);
}
?>