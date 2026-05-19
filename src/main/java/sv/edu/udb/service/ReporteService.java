package sv.edu.udb.service;

import java.time.LocalDate;
import java.util.Map;

public interface ReporteService {
    Map<String, Object> obtenerEstadisticasGenerales();
    Map<String, Object> obtenerOcupacionPorVuelo(Long idVuelo);
    double obtenerIngresosPorPeriodo(LocalDate fechaInicio, LocalDate fechaFin);
    Map<String, Long> obtenerTopRutas(int limit);
    Map<String, Object> obtenerOcupacionPromedio();
    Map<String, Long> obtenerReservacionesPorEstado();
}
