package sv.edu.udb.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sv.edu.udb.dto.request.PasajeroDTO;
import sv.edu.udb.model.Pasajero;
import sv.edu.udb.model.Usuario;
import sv.edu.udb.repository.PasajeroRepository;
import sv.edu.udb.repository.ReservacionRepository;
import sv.edu.udb.repository.UsuarioRepository;
import sv.edu.udb.service.PasajeroService;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PasajeroServiceImpl implements PasajeroService {

    private final PasajeroRepository pasajeroRepository;
    private final UsuarioRepository usuarioRepository;
    private final ReservacionRepository reservacionRepository;

    @Override
    public Pasajero crearPasajero(PasajeroDTO dto, Long idUsuario) {
        validarPasajeroDTO(dto);

        Usuario usuario = usuarioRepository.findById(idUsuario)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        // Validar que el pasaporte sea único
        if (pasajeroRepository.findByPasaporte(dto.getPasaporte()).isPresent()) {
            throw new IllegalArgumentException("El pasaporte ya está registrado en el sistema");
        }

        Pasajero pasajero = new Pasajero();
        pasajero.setNombre(dto.getNombre().trim());
        pasajero.setApellido(dto.getApellido().trim());
        pasajero.setPasaporte(dto.getPasaporte().toUpperCase().trim());
        pasajero.setUsuario(usuario);

        return pasajeroRepository.save(pasajero);
    }

    @Override
    public Pasajero actualizarPasajero(Long id, PasajeroDTO dto, Long idUsuario) {
        validarPasajeroDTO(dto);

        Pasajero pasajero = obtenerPorIdConValidacion(id, idUsuario);

        // Si el pasaporte cambió, validar que sea único
        if (!pasajero.getPasaporte().equals(dto.getPasaporte().toUpperCase())) {
            if (pasajeroRepository.findByPasaporte(dto.getPasaporte()).isPresent()) {
                throw new IllegalArgumentException("El pasaporte ya está registrado en el sistema");
            }
        }

        pasajero.setNombre(dto.getNombre().trim());
        pasajero.setApellido(dto.getApellido().trim());
        pasajero.setPasaporte(dto.getPasaporte().toUpperCase().trim());

        return pasajeroRepository.save(pasajero);
    }

    @Override
    public void eliminarPasajero(Long id, Long idUsuario) {
        Pasajero pasajero = obtenerPorIdConValidacion(id, idUsuario);

        // Validar que no tenga reservaciones activas
        long reservacionesActivas = reservacionRepository.findByPasajeroWithRelations(id).stream()
            .filter(r -> !r.getEstado_reserva().toString().equals("CANCELADA"))
            .count();

        if (reservacionesActivas > 0) {
            throw new IllegalArgumentException(
                "No se puede eliminar un pasajero que tiene " + reservacionesActivas +
                " reservaciones activas"
            );
        }

        pasajeroRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Pasajero obtenerPorId(Long id) {
        return pasajeroRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Pasajero no encontrado con ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Pasajero> listarMisPasajeros(Long idUsuario) {
        usuarioRepository.findById(idUsuario)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        return pasajeroRepository.findByUsuarioId(idUsuario);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Pasajero> listarTodos() {
        return pasajeroRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Pasajero obtenerPorIdConValidacion(Long id, Long idUsuario) {
        Pasajero pasajero = obtenerPorId(id);

        // Validar que el pasajero pertenezca al usuario
        if (!pasajero.getUsuario().getId_usuario().equals(idUsuario)) {
            throw new IllegalArgumentException(
                "No tienes permisos para acceder a este pasajero"
            );
        }

        return pasajero;
    }

    private void validarPasajeroDTO(PasajeroDTO dto) {
        if (dto.getNombre() == null || dto.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (dto.getApellido() == null || dto.getApellido().trim().isEmpty()) {
            throw new IllegalArgumentException("El apellido es obligatorio");
        }
        if (dto.getPasaporte() == null || dto.getPasaporte().trim().isEmpty()) {
            throw new IllegalArgumentException("El pasaporte es obligatorio");
        }

        // Validar formato de pasaporte (6-20 caracteres alpanuméricos)
        if (!dto.getPasaporte().matches("^[A-Z0-9]{6,20}$")) {
            throw new IllegalArgumentException(
                "Formato de pasaporte inválido (6-20 caracteres alfanuméricos)"
            );
        }
    }
}
