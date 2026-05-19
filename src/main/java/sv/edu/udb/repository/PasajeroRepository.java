package sv.edu.udb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sv.edu.udb.model.Pasajero;

import java.util.List;
import java.util.Optional;

@Repository
public interface PasajeroRepository extends JpaRepository<Pasajero, Long> {

    @Query("SELECT p FROM Pasajero p WHERE p.usuario.id_usuario = :usuarioId")
    List<Pasajero> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    Optional<Pasajero> findByPasaporte(String pasaporte);

    @Query("SELECT p FROM Pasajero p WHERE p.pasaporte = :pasaporte AND p.usuario.id_usuario != :usuarioId")
    Optional<Pasajero> findPasaporteOtroUsuario(@Param("pasaporte") String pasaporte, @Param("usuarioId") Long usuarioId);
}
