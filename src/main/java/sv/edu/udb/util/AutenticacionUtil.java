package sv.edu.udb.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import sv.edu.udb.model.Usuario;
import sv.edu.udb.repository.UsuarioRepository;

@Component
public class AutenticacionUtil {

    private final UsuarioRepository usuarioRepository;

    public AutenticacionUtil(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    // Obtener el usuario actual desde el contexto de seguridad
    public Usuario obtenerUsuarioActual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Usuario no autenticado");
        }
        return usuarioRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new IllegalStateException("Usuario no encontrado: " + auth.getName()));
    }

    // Obtener el ID del usuario actual
    public Long obtenerIdUsuarioActual() {
        return obtenerUsuarioActual().getId_usuario();
    }

    // Obtener el username del usuario actual
    public String obtenerUsernameActual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : null;
    }

    // Verificar si el usuario actual es admin
    public boolean esAdmin() {
        try {
            Usuario usuario = obtenerUsuarioActual();
            return "ADMIN".equalsIgnoreCase(usuario.getRol());
        } catch (Exception e) {
            return false;
        }
    }

    // Verificar si el usuario actual es cliente
    public boolean esCliente() {
        try {
            Usuario usuario = obtenerUsuarioActual();
            return "CLIENTE".equalsIgnoreCase(usuario.getRol());
        } catch (Exception e) {
            return false;
        }
    }

    // Obtener el rol del usuario actual
    public String obtenerRolActual() {
        try {
            return obtenerUsuarioActual().getRol();
        } catch (Exception e) {
            return null;
        }
    }
}
