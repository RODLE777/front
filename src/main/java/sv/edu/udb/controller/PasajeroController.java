package sv.edu.udb.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sv.edu.udb.dto.request.PasajeroDTO;
import sv.edu.udb.model.Pasajero;
import sv.edu.udb.service.PasajeroService;
import sv.edu.udb.util.AutenticacionUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api/pasajeros")
@Tag(name = "Pasajeros", description = "Endpoints para gestión de pasajeros del usuario")
@RequiredArgsConstructor
public class PasajeroController {

    private final PasajeroService pasajeroService;
    private final AutenticacionUtil autenticacionUtil;

    @Operation(summary = "Crear un nuevo pasajero (para el usuario autenticado)")
    @PostMapping
    public ResponseEntity<Pasajero> crearPasajero(@Valid @RequestBody PasajeroDTO dto) {
        Long idUsuario = autenticacionUtil.obtenerIdUsuarioActual();
        Pasajero pasajero = pasajeroService.crearPasajero(dto, idUsuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(pasajero);
    }

    @Operation(summary = "Actualizar un pasajero (solo si es del usuario autenticado)")
    @PutMapping("/{id}")
    public ResponseEntity<Pasajero> actualizarPasajero(
        @PathVariable Long id,
        @Valid @RequestBody PasajeroDTO dto
    ) {
        Long idUsuario = autenticacionUtil.obtenerIdUsuarioActual();
        Pasajero pasajero = pasajeroService.actualizarPasajero(id, dto, idUsuario);
        return ResponseEntity.ok(pasajero);
    }

    @Operation(summary = "Eliminar un pasajero (solo si es del usuario autenticado y no tiene reservaciones activas)")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminarPasajero(@PathVariable Long id) {
        Long idUsuario = autenticacionUtil.obtenerIdUsuarioActual();
        pasajeroService.eliminarPasajero(id, idUsuario);
        return ResponseEntity.ok("Pasajero eliminado exitosamente");
    }

    @Operation(summary = "Obtener mis pasajeros")
    @GetMapping("/mis-pasajeros")
    public ResponseEntity<List<Pasajero>> listarMisPasajeros() {
        Long idUsuario = autenticacionUtil.obtenerIdUsuarioActual();
        List<Pasajero> pasajeros = pasajeroService.listarMisPasajeros(idUsuario);
        return ResponseEntity.ok(pasajeros);
    }

    @Operation(summary = "Obtener detalle de un pasajero (solo si es del usuario autenticado)")
    @GetMapping("/{id}")
    public ResponseEntity<Pasajero> obtenerPasajero(@PathVariable Long id) {
        Long idUsuario = autenticacionUtil.obtenerIdUsuarioActual();
        Pasajero pasajero = pasajeroService.obtenerPorIdConValidacion(id, idUsuario);
        return ResponseEntity.ok(pasajero);
    }

    // ENDPOINTS ADMIN

    @Operation(summary = "ADMIN: Listar todos los pasajeros del sistema")
    @GetMapping("/admin/todos")
    public ResponseEntity<List<Pasajero>> listarTodosPasajeros() {
        if (!autenticacionUtil.esAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<Pasajero> pasajeros = pasajeroService.listarTodos();
        return ResponseEntity.ok(pasajeros);
    }

    @Operation(summary = "ADMIN: Obtener pasajeros de un usuario específico")
    @GetMapping("/admin/usuario/{usuarioId}")
    public ResponseEntity<List<Pasajero>> listarPasajerosPorUsuario(@PathVariable Long usuarioId) {
        if (!autenticacionUtil.esAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<Pasajero> pasajeros = pasajeroService.listarMisPasajeros(usuarioId);
        return ResponseEntity.ok(pasajeros);
    }
}
