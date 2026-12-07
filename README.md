# SIGPI Paraguay

Sistema Integral de Gestión de Parques Industriales del Paraguay. Versión web funcional recuperada desde el prototipo **SIGPI Opción C v0.1** y ampliada como **v0.6**.

## Estado

- Frontend estático React + Vite.
- Publicación pública automática deshabilitada; el acceso privado requiere un despliegue con control de acceso.
- Datos históricos con corte declarado en julio de 2025.
- Proyectos, matrices y documentos de ejemplo identificados como demostrativos.
- Persistencia local en `localStorage`; no existe persistencia multiusuario.
- Sin autenticación real ni almacenamiento de expedientes privados.

## Módulos funcionales

1. Dashboard: centro de comando territorial con mapa nacional, indicadores, gráficos Recharts, filtros, radar de parques, oportunidades territoriales calculadas y visualizaciones conceptuales hiperrealistas 3D.
2. Parques: consulta, ficha integral imprimible, filtros, CRUD local e importación validada CSV/XLSX en modo interno.
3. Proyectos: cartera demostrativa, hitos, avance e inversión.
4. Mapa GIS: marcadores, selección, registro de capas e importación validada de GeoJSON; renderiza polígonos WGS84 con proyección simplificada.
5. Documentos: metadatos, clasificación, estado y versión; no carga archivos binarios.
6. Evaluación: matriz configurable por parque y cálculo de cumplimiento demostrativo.
7. Reportes: exportación CSV e impresión/guardado como PDF mediante el navegador.
8. Calidad de datos: completitud, trazabilidad, coordenadas, duplicados y alertas de actualización con fórmula publicada.
9. Administración: respaldo JSON, restauración y arquitectura prevista de roles/catálogos.
10. SIGPI IA: agente interactivo local que consulta, compara, filtra y exporta la base visible. Admite conexión opcional a un backend GPT seguro mediante `VITE_SIGPI_AGENT_API_URL`; nunca se coloca una clave API en el frontend.

## Instalación

Requiere Node.js 22 y npm.

```bash
npm ci
npm run dev
```

## Verificación

```bash
npm run test
```

El comando compila la aplicación y ejecuta las pruebas unitarias y de empaquetado.

## Build de producción

```bash
npm run build
npm run preview
```

El frontend se genera en `dist/client`. En GitHub Actions, Vite utiliza la ruta base `/sigpi-paraguay/`.

## Publicación y acceso privado

El workflow de GitHub Actions conserva las pruebas y no publica en GitHub Pages. El worker incorpora una barrera de acceso HTTP Basic en servidor y deniega el acceso cuando faltan las credenciales. No desplegar en un alojamiento estático que entregue archivos sin pasar por el worker.

Configurar los secretos de servidor `SIGPI_PRIVATE_USER` y `SIGPI_PRIVATE_PASSWORD` (contraseña aleatoria ASCII de al menos 32 caracteres) mediante el proveedor de alojamiento. Nunca almacenarlos en Git ni usar variables VITE. El control protege únicamente las solicitudes que pasan por el worker; el alojamiento y los orígenes alternativos deben impedir acceso directo a archivos.

Antes de operar: cambiar visibilidad del repositorio a privada, despublicar o proteger despliegues anteriores, verificar 401/503 sin credenciales en rutas y recursos y 200 con credenciales, revisar colaboradores, copias públicas y el historial de secretos. Esta versión no implementa usuarios múltiples, roles ni custodia documental.

La configuración administrativa de GitHub y Sites es independiente de estos cambios de código.

## Protección de datos

No introducir datos personales, expedientes administrativos, documentos de clientes, credenciales ni secretos. GitHub Pages es público y no ofrece backend ni control de acceso. Para operación institucional se requiere el backend descrito en [Arquitectura](docs/ARQUITECTURA.md).

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Módulos y pendientes](docs/MODULOS_Y_PENDIENTES.md)
- [Recuperación y diferencias](docs/RECUPERACION_Y_DIFERENCIAS.md)
- [Pruebas](docs/PRUEBAS.md)
- [Ubicaciones GIS](docs/UBICACIONES_GIS.md)
- [Mantenimiento](docs/MANTENIMIENTO.md)
- [Seguridad](SECURITY.md)

