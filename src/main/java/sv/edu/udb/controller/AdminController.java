package sv.edu.udb.controller;

import jakarta.validation.Valid;
import sv.edu.udb.dto.request.UsuarioDTO;
import sv.edu.udb.dto.response.UsuarioResponse;
import sv.edu.udb.service.ReporteService;
import sv.edu.udb.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Administracion", description = "Endpoints exclusivos para el rol de Administrador")
public class AdminController {

    @Autowired
    private ReporteService reporteService;

    @Autowired
    private UsuarioService usuarioService;

    @Operation(summary = "Obtener estadísticas generales del sistema")
    @GetMapping("/reportes/estadisticas-generales")
    public ResponseEntity<Map<String, Object>> obtenerEstadisticasGenerales() {
        return ResponseEntity.ok(reporteService.obtenerEstadisticasGenerales());
    }

    @Operation(summary = "Obtener ocupación promedio del sistema")
    @GetMapping("/reportes/ocupacion-promedio")
    public ResponseEntity<Map<String, Object>> obtenerOcupacionPromedio() {
        return ResponseEntity.ok(reporteService.obtenerOcupacionPromedio());
    }

    @Operation(summary = "Obtener reservaciones por estado")
    @GetMapping("/reportes/reservaciones-por-estado")
    public ResponseEntity<Map<String, Long>> obtenerReservacionesPorEstado() {
        return ResponseEntity.ok(reporteService.obtenerReservacionesPorEstado());
    }

    @Operation(summary = "Obtener las rutas de vuelo con mayor demanda")
    @GetMapping("/reportes/top-rutas")
    public ResponseEntity<Map<String, Long>> obtenerTopRutas(@RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(reporteService.obtenerTopRutas(Math.min(limit, 20)));
    }

    @Operation(summary = "Obtener ocupación por vuelo específico")
    @GetMapping("/reportes/ocupacion-vuelo/{idVuelo}")
    public ResponseEntity<Map<String, Object>> obtenerOcupacionPorVuelo(@PathVariable Long idVuelo) {
        return ResponseEntity.ok(reporteService.obtenerOcupacionPorVuelo(idVuelo));
    }

    @Operation(summary = "Listar todos los usuarios")
    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioResponse>> listarUsuarios() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @Operation(summary = "Obtener un usuario por ID")
    @GetMapping("/usuarios/{id}")
    public ResponseEntity<UsuarioResponse> obtenerUsuario(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    @Operation(summary = "Cambiar el estado de un usuario")
    @PatchMapping("/usuarios/{id}/estado")
    public ResponseEntity<String> cambiarEstadoUsuario(@PathVariable Long id, @RequestParam boolean activo) {
        usuarioService.cambiarEstadoUsuario(id, activo);
        return ResponseEntity.ok(activo ? "Usuario activado exitosamente" : "Usuario desactivado exitosamente");
    }

    @Operation(summary = "Eliminar un usuario del sistema")
    @DeleteMapping("/usuarios/{id}")
    public ResponseEntity<String> eliminarUsuario(@PathVariable Long id) {
        usuarioService.eliminarUsuario(id);
        return ResponseEntity.ok("Usuario eliminado correctamente");
    }

    @Operation(summary = "Actualizar datos de un usuario")
    @PutMapping("/usuarios/{id}")
    public ResponseEntity<UsuarioResponse> actualizarUsuario(@PathVariable Long id, @Valid @RequestBody UsuarioDTO usuarioDTO) {
        return ResponseEntity.ok(usuarioService.actualizar(id, usuarioDTO));
    }
}
