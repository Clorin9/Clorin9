# Seguridad

## Alcance
El frontend contiene datos demostrativos y persistencia local; no es un sistema apto para expedientes privados. El control de acceso del worker es una barrera provisional de propietario único, no una plataforma multiusuario.

## Controles de código
- Autenticación HTTP Basic en servidor, exclusivamente sobre HTTPS y con secretos de entorno.
- Denegación por defecto (503 sin configuración, 401 sin credenciales válidas).
- Protección de rutas y recursos estáticos que pasan por el worker, sin reenvío de credenciales a ASSETS.
- Respuestas sin almacenamiento en caché y sin indexación; bloqueo de framing.
- Sin publicación pública automática mediante GitHub Actions.
- Pruebas de accesos anónimos, inválidos y autorizados; verificación de rutas y archivos.
- Los archivos .env no se versionan.

## Puesta en producción
1. Hacer privado el repositorio en Settings > General > Danger Zone. Revisar colaboradores, permisos e integraciones; activar 2FA en la cuenta.
2. Despublicar o proteger cualquier despliegue anterior y purgar cachés públicas. Verificar también dominios alternativos y acceso directo a estáticos; si el proveedor sirve archivos antes del worker, usar su control de acceso perimetral o retirar el despliegue.
3. Configurar SIGPI_PRIVATE_USER y SIGPI_PRIVATE_PASSWORD como secretos de servidor, con contraseña aleatoria ASCII de 32 caracteres o más; activar limitación de intentos en el perímetro. No guardar credenciales en el cliente.
4. Probar sin sesión que /, /index.html, recursos JS/CSS y rutas internas no entregan contenido; con credenciales comprobar acceso legítimo. No declarar privado hasta verificar todos los orígenes.
5. Auditar ramas, etiquetas e historial completo con un detector de secretos en entorno autorizado. Revocar y rotar cualquier secreto expuesto; revisar forks y copias previas. No publicar hallazgos sensibles.
6. Para expedientes: implementar OIDC, autorización por objeto y rol, PostgreSQL/PostGIS, almacenamiento privado, auditoría y retención; evaluar cifrado y copias de seguridad. El navegador no es almacén de expedientes institucionales.

## Reporte
Comunicar hallazgos al propietario mediante canal privado. No abrir issues públicos con secretos o vulnerabilidades.
