package sv.edu.udb.util;

import sv.edu.udb.dto.request.VueloDto;
import sv.edu.udb.model.Avion;
import sv.edu.udb.model.Vuelo;

import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Pattern;

public class VueloValidator {
    private static final Pattern ASIENTO_PATTERN = Pattern.compile("^([1-9]|[1-9][0-9])([A-F])$");
    private static final int CAPACIDAD_MINIMA = 10;
    private static final int CAPACIDAD_MAXIMA = 500;

    // Validar que la fecha sea futura
    public static void validarFechaFutura(LocalDateTime fecha) {
        if (fecha != null && fecha.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("La fecha del vuelo debe ser futura");
        }
    }

    // Validar formato y rango de fecha
    public static void validarIntegridad(VueloDto dto) {
        if (dto.getFecha_salida() == null) {
            throw new IllegalArgumentException("Fecha de salida es requerida");
        }
        if (dto.getFecha_llegada() == null) {
            throw new IllegalArgumentException("Fecha de llegada es requerida");
        }

        validarFechaFutura(dto.getFecha_salida());
        validarFechaFutura(dto.getFecha_llegada());

        if (!dto.getFecha_llegada().isAfter(dto.getFecha_salida())) {
            throw new IllegalArgumentException("La fecha de llegada debe ser posterior a la de salida");
        }

        if (dto.getId_ruta() == null || dto.getId_ruta() <= 0) {
            throw new IllegalArgumentException("Ruta inválida");
        }

        if (dto.getId_avion() == null || dto.getId_avion() <= 0) {
            throw new IllegalArgumentException("Avión inválido");
        }

        if (dto.getNombre_piloto() == null || dto.getNombre_piloto().trim().isEmpty()) {
            throw new IllegalArgumentException("Nombre del piloto es requerido");
        }

        if (dto.getNombre_copiloto() == null || dto.getNombre_copiloto().trim().isEmpty()) {
            throw new IllegalArgumentException("Nombre del copiloto es requerido");
        }
    }

    // Validar capacidad del avión
    public static void validarCapacidad(Avion avion) {
        if (avion == null || avion.getCapacidad_pasajeros() == null) {
            throw new IllegalArgumentException("Avión inválido");
        }
        int capacidad = avion.getCapacidad_pasajeros();
        if (capacidad < CAPACIDAD_MINIMA || capacidad > CAPACIDAD_MAXIMA) {
            throw new IllegalArgumentException(String.format(
                "Capacidad del avión debe estar entre %d y %d pasajeros",
                CAPACIDAD_MINIMA, CAPACIDAD_MAXIMA
            ));
        }
    }

    // Validar disponibilidad de asiento
    public static void validarAsientoDisponible(String asiento, List<String> asientosReservados) {
        if (asiento == null || asiento.trim().isEmpty()) {
            throw new IllegalArgumentException("Asiento no especificado");
        }

        if (!ASIENTO_PATTERN.matcher(asiento).matches()) {
            throw new IllegalArgumentException(
                "Formato de asiento inválido. Usar formato: número (1-99) + letra (A-F), ej: 12A"
            );
        }

        if (asientosReservados.contains(asiento)) {
            throw new IllegalArgumentException("El asiento " + asiento + " ya está reservado");
        }
    }

    // Validar que no se puede editar vuelo con reservaciones confirmadas
    public static void validarEdicionVuelo(Vuelo vueloExistente, long reservacionesConfirmadas) {
        if (reservacionesConfirmadas > 0) {
            throw new IllegalArgumentException(
                "No se puede editar un vuelo que tiene " + reservacionesConfirmadas +
                " reservaciones confirmadas. Solo se permite cambiar el estado."
            );
        }
    }
}
