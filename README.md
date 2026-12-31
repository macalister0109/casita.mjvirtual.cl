# Esta página vive en mi casa

Página personal que cuenta mi proyecto de homelab: cómo convertí un PC antiguo
en un servidor con Proxmox, Debian y Docker. Se publica en
<https://casita.mjvirtual.cl>, servida desde ese mismo servidor.

Está hecha con HTML, CSS y JavaScript puros: sin frameworks, sin paso de
compilación, sin cookies, sin rastreadores y sin recursos de otros servidores.

## Qué hay en la carpeta

```
.
├── compose.yml          # contenedor nginx que sirve la página
├── README.md
└── sitio/
    ├── index.html       # la página (punto de entrada)
    ├── estilos.css      # diseño, modo claro y oscuro
    ├── app.js           # botón de tema y animación de la portada
    ├── imagenes/        # capturas recortadas, sin datos internos
    └── tema-inicial.js  # aplica el tema guardado antes de pintar
```

Todo lo que se publica está dentro de `sitio/`.

## Verla en mi PC

### Opción 1: abrir el archivo (lo más rápido)

Haz doble clic en `sitio/index.html`. Se abre en el navegador y funciona tal
cual, porque no necesita servidor.

### Opción 2: con Docker (igual que en el servidor)

Necesitas Docker Desktop abierto. Desde la carpeta del proyecto:

```bash
docker compose up -d
```

Luego abre `http://localhost:PUERTO`, cambiando `PUERTO` por el que aparece en
`compose.yml`.

Los cambios que hagas en `sitio/` se ven al recargar la página (F5); no hace
falta reiniciar el contenedor.

Para apagarlo:

```bash
docker compose down
```

## Publicarla en el servidor

La página llega a internet así: **visitante → VPS → túnel privado → servidor
en casa**. El contenedor solo tiene que quedar corriendo en el servidor de
casa; el VPS se encarga de recibir las visitas y enviarlas por el túnel.

1. **Copiar el proyecto al servidor** (a la máquina con Docker), por ejemplo
   clonando el repositorio:

   ```bash
   git clone <url-del-repositorio> casita
   cd casita
   ```

   Si ya estaba copiado, basta con actualizarlo:

   ```bash
   git pull
   ```

2. **Levantar el contenedor:**

   ```bash
   docker compose up -d
   ```

3. **Comprobar que responde**, desde el mismo servidor:

   ```bash
   curl -I http://localhost:PUERTO   # el puerto definido en compose.yml
   ```

   Debe responder `HTTP/1.1 200 OK`.

4. **Conectar el dominio:** en el VPS, el sitio `casita.mjvirtual.cl` debe
   apuntar, a través del túnel, al contenedor del servidor de casa. Antes de
   aplicar un cambio en nginx, siempre prueba la configuración.

5. **Revisar desde fuera:** abre <https://casita.mjvirtual.cl> desde el
   celular usando datos móviles (no el wifi de la casa), para confirmar que
   funciona desde internet.

### Actualizar la página más adelante

Como `sitio/` está montada en el contenedor, para publicar cambios basta con
actualizar los archivos en el servidor (`git pull`). nginx sirve la versión
nueva de inmediato, sin reiniciar nada.

### Útil para revisar

```bash
docker compose ps        # ¿está corriendo?
docker compose logs -f   # ver las visitas y errores en vivo (Ctrl+C para salir)
```

> Recordatorio aprendido a la mala: el servidor no se apaga a la rápida.
> Si hay que moverlo, primero se apaga de forma ordenada.

## Antes de publicar cambios

La página no debe mostrar direcciones IP, puertos, direcciones de conexión,
nombres internos de equipos, nombres de redes WiFi, usuarios, contraseñas (ni
pistas sobre ellas), versiones exactas, cómo se autorizan o filtran las redes
ni datos que identifiquen al colegio, al curso o a estudiantes. En `sitio/`
tampoco van scripts de administración, capturas sin limpiar, archivos de claves ni
configuraciones.
Revisa eso cada vez que edites el contenido.
