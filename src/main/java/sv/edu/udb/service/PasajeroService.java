package sv.edu.udb.service;

import sv.edu.udb.dto.request.PasajeroDTO;
import sv.edu.udb.model.Pasajero;

import java.util.List;

public interface PasajeroService {
    Pasajero crearPasajero(PasajeroDTO dto, Long idUsuario);
    Pasajero actualizarPasajero(Long id, PasajeroDTO dto, Long idUsuario);
    void eliminarPasajero(Long id, Long idUsuario);
    Pasajero obtenerPorId(Long id);
    List<Pasajero> listarMisPasajeros(Long idUsuario);
    List<Pasajero> listarTodos();
    Pasajero obtenerPorIdConValidacion(Long id, Long idUsuario);
}
