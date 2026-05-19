package sv.edu.udb.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sv.edu.udb.model.Pago;
import sv.edu.udb.model.Reservacion;
import sv.edu.udb.model.Vuelo;
import sv.edu.udb.model.enums.EstadoReserva;
import sv.edu.udb.repository.PagoRepository;
import sv.edu.udb.repository.ReservacionRepository;
import sv.edu.udb.repository.VueloRepository;
import sv.edu.udb.service.ReporteService;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteServiceImpl implements ReporteService {

    private final VueloRepository vueloRepository;
    private final ReservacionRepository reservacionRepository;
    private final PagoRepository pagoRepository;

    @Override
    public Map<String, Object> obtenerEstadisticasGenerales() {
        Map<String, Object> stats = new HashMap<>();

        List<Vuelo> vuelos = vueloRepository.findAllWithRelations();
        List<Reservacion> reservaciones = reservacionRepository.findAllWithRelations();

        stats.put("totalVuelos", vuelos.size());
        stats.put("totalReservaciones", reservaciones.size());

        long reservacionesConfirmadas = reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.CONFIRMADA)
            .count();
        stats.put("reservacionesConfirmadas", reservacionesConfirmadas);

        long reservacionesCanceladas = reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.CANCELADA)
            .count();
        stats.put("reservacionesCanceladas", reservacionesCanceladas);

        double ingresosTotales = pagoRepository.findAll().stream()
            .mapToDouble(p -> p.getMonto() != null ? p.getMonto() : 0)
            .sum();
        stats.put("ingresosTotales", ingresosTotales);

        double ocupacionPromedio = calcularOcupacionPromedio(vuelos, reservacionesConfirmadas);
        stats.put("ocupacionPromedio", String.format("%.2f%%", ocupacionPromedio));

        return stats;
    }

    @Override
    public Map<String, Object> obtenerOcupacionPorVuelo(Long idVuelo) {
        Vuelo vuelo = vueloRepository.findByIdWithRelations(idVuelo)
            .orElseThrow(() -> new IllegalArgumentException("Vuelo no encontrado"));

        List<Reservacion> reservacionesVuelo = reservacionRepository.findByPasajeroWithRelations(1)
            .stream()
            .filter(r -> r.getVuelo().getId_vuelo().equals(idVuelo) &&
                         r.getEstado_reserva() != EstadoReserva.CANCELADA)
            .collect(Collectors.toList());

        Map<String, Object> ocupacion = new HashMap<>();
        int capacidad = vuelo.getAvion().getCapacidad_pasajeros();
        int ocupados = reservacionesVuelo.size();
        double porcentaje = (double) ocupados / capacidad * 100;

        ocupacion.put("capacidadTotal", capacidad);
        ocupacion.put("ocupados", ocupados);
        ocupacion.put("disponibles", capacidad - ocupados);
        ocupacion.put("porcentajeOcupacion", String.format("%.2f%%", porcentaje));
        ocupacion.put("vuelo", vuelo.getId_vuelo());

        return ocupacion;
    }

    @Override
    public double obtenerIngresosPorPeriodo(LocalDate fechaInicio, LocalDate fechaFin) {
        LocalDateTime inicio = fechaInicio.atStartOfDay();
        LocalDateTime fin = fechaFin.atTime(23, 59, 59);

        return pagoRepository.findAll().stream()
            .filter(p -> p.getFecha_pago() != null &&
                         p.getFecha_pago().isAfter(inicio) &&
                         p.getFecha_pago().isBefore(fin))
            .mapToDouble(p -> p.getMonto() != null ? p.getMonto() : 0)
            .sum();
    }

    @Override
    public Map<String, Long> obtenerTopRutas(int limit) {
        List<Reservacion> reservaciones = reservacionRepository.findAllWithRelations();

        return reservaciones.stream()
            .filter(r -> r.getEstado_reserva() != EstadoReserva.CANCELADA)
            .collect(Collectors.groupingBy(
                r -> r.getVuelo().getRuta().getOrigen().getCiudad() + " → " +
                     r.getVuelo().getRuta().getDestino().getCiudad(),
                Collectors.counting()
            ))
            .entrySet().stream()
            .sorted((a, b) -> b.getValue().compareTo(a.getValue()))
            .limit(limit)
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                Map.Entry::getValue,
                (a, b) -> a,
                LinkedHashMap::new
            ));
    }

    @Override
    public Map<String, Object> obtenerOcupacionPromedio() {
        List<Vuelo> vuelos = vueloRepository.findAllWithRelations();
        List<Reservacion> reservaciones = reservacionRepository.findAllWithRelations();

        long reservacionesConfirmadas = reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.CONFIRMADA)
            .count();

        double ocupacionPromedio = calcularOcupacionPromedio(vuelos, reservacionesConfirmadas);

        Map<String, Object> resultado = new HashMap<>();
        resultado.put("ocupacionPromedio", String.format("%.2f%%", ocupacionPromedio));
        resultado.put("totalVuelos", vuelos.size());
        resultado.put("totalReservacionesConfirmadas", reservacionesConfirmadas);

        return resultado;
    }

    @Override
    public Map<String, Long> obtenerReservacionesPorEstado() {
        List<Reservacion> reservaciones = reservacionRepository.findAllWithRelations();

        Map<String, Long> estados = new HashMap<>();
        estados.put("CONFIRMADAS", reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.CONFIRMADA)
            .count());
        estados.put("PENDIENTES", reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.PENDIENTE)
            .count());
        estados.put("CANCELADAS", reservaciones.stream()
            .filter(r -> r.getEstado_reserva() == EstadoReserva.CANCELADA)
            .count());

        return estados;
    }

    private double calcularOcupacionPromedio(List<Vuelo> vuelos, long totalReservaciones) {
        if (vuelos.isEmpty()) return 0;
        int capacidadTotal = vuelos.stream()
            .mapToInt(v -> v.getAvion() != null ? v.getAvion().getCapacidad_pasajeros() : 0)
            .sum();
        if (capacidadTotal == 0) return 0;
        return (double) totalReservaciones / capacidadTotal * 100;
    }
}
