# Página de enlaces

Página de enlaces para el móvil, con los próximos eventos y el calendario

## Qué hace

- **`/enlaces`**: una sola página por sitio, aparte del diseño de la web (sin cabecera, menú ni pie) y pensada para el móvil, a la que lleva un QR impreso. Muestra el logo y el nombre del sitio, un texto de presentación, botones con los próximos eventos del core y el calendario completo del sitio (lista o mes). Al final, un enlace a la web completa y, debajo, las páginas legales publicadas. Desactivada, responde 404.
- **Próximos eventos**: solo eventos del core publicados, del más cercano al más lejano, con un máximo (5), un horizonte en días (60) y etiquetas opcionales. Los eventos fijados van arriba mientras no hayan terminado y cuentan dentro del máximo; los escondidos no salen nunca.
- **Enlaces propios**: botones con el título, la dirección, una descripción corta y un icono opcionales (Discord, el formulario de socios…), gestionados en *Sitio web → Página de enlaces* con el permiso «Gestionar los enlaces propios de la página» (`link-page:links.manage`).
  - Se ordenan arrastrando las filas y cada uno va **antes** o **después** de los botones de eventos; con enlaces a los dos lados quedan mezclados por orden.
  - **Destacado**: más grande, con insignia y un anillo suave que respira; con `prefers-reduced-motion` el anillo queda quieto.
  - **Programación**: fecha y hora de inicio y fin opcionales, en la zona de visualización del sitio (el fin es exclusivo); fuera de ese rango no se muestra. Una tabla de estado dice si cada enlace está visible, programado, caducado u oculto.
  - **Solo `https`, `mailto:` y `tel:`**, comprobado en el servidor al guardar, al guardar en base de datos y otra vez al servir la página: `javascript:`, `data:` y similares se rechazan también en mayúsculas, con espacios o con caracteres invisibles. Los enlaces `https` se abren en una pestaña nueva con `rel="noopener noreferrer"`.
  - Iconos: los de las redes y medios de contacto y 9 pictogramas genéricos (web, enlace, calendario, grupo, libro, dado, entrada, ubicación y formulario), como SVG dentro del módulo (nada se carga de fuera). Borrar un enlace pide marcar una casilla además de confirmar.
- **Redes sociales**: una fila de iconos debajo del nombre o al final de la página. Las direcciones son las del sitio, que las guarda una sola vez para todos (*Sitio web → Nosotros*, pestañas «Redes sociales» y «Contacto»): Instagram, Discord, Telegram, WhatsApp, YouTube, Twitch, X, Facebook, TikTok, Bluesky, correo y teléfono. En *Sistema → Configuración → Página de enlaces* solo se marca cuáles se muestran (todas las que tenga el sitio, mientras no se guarde otra cosa). Una red sin dirección en el sitio no se puede marcar y, si el sitio la borra, el icono desaparece aunque siga marcada. WhatsApp, YouTube y Twitch aparecen en cuanto el core tenga esos campos (`social_whatsapp`, `social_youtube`, `social_twitch`).
- **Aviso temporal**: una línea arriba del todo para lo puntual («Este sábado el local está cerrado»), en *Sistema → Configuración → Página de enlaces → Aviso temporal*.
  - Texto de hasta 160 caracteres, enlace opcional (solo `https://` o una ruta del sitio como `/eventos`; cualquier otra cosa se rechaza al guardar y al leer) y un tono: **información**, **aviso** o **importante**.
  - Los tonos se distinguen por el icono, el borde y la palabra que antecede al texto, nunca solo por el color, y usan pares de colores que la página ya valida (contraste AA en claro, oscuro y con colores propios): el fondo suave con el texto, o el color del botón con su texto.
  - Inicio y fin opcionales, escritos en la zona de visualización del sitio y guardados como instantes (ISO 8601); se muestra desde el inicio (inclusive) hasta el fin (exclusivo). Con el interruptor apagado se guarda sin mostrarse.
  - Es un `role="status"`: los lectores de pantalla lo leen con la página, sin interrumpir.
- **Evento destacado**: un evento en grande bajo el logo (antes de los enlaces propios y de «Próximos eventos»), con imagen, fecha, lugar y cuenta atrás. Solo eventos publicados del core. Se elige en *Evento destacado*:
  - **Automático**: el que empieza antes entre los que no han terminado (uno en curso sigue siendo el destacado hasta que acaba), con una etiqueta opcional; los eventos escondidos de la lista no se destacan. Al terminar, pasa al siguiente.
  - **Elegido a mano**: el evento que se elija; al terminar, el bloque desaparece.
  - El evento destacado no se repite en «Próximos eventos».
  - **Cuenta atrás** hasta el inicio (`2 d 5 h`, `3 h 20 min`, y con segundos solo en la última hora). El día del evento, antes de empezar, aparece la etiqueta «Hoy»; al empezar, «Ahora mismo» (con «Hasta el …» si dura varios días). Los eventos de varios días enseñan el rango («11–13 nov»).
  - **Fechas**: el servidor decide qué día es «hoy» en la zona de visualización y manda tres instantes (inicio del día del evento, inicio y fin) más su propia hora; el navegador solo cuenta desde esa hora, así que un móvil con el reloj o la zona mal puesta cuenta igual. Al terminar el evento la página pide al servidor el siguiente (recarga parcial de `featured`, `events` y `serverNow`).
  - **Accesibilidad**: los números que cambian van ocultos a los lectores de pantalla (la fecha va en texto); «Hoy» y «Ahora mismo» están en una región `role="status"` que se anuncia una vez al cambiar. Los segundos no se muestran ni se actualizan con `prefers-reduced-motion` (se actualiza con el minuto).
  - Una vez instalado, viene **apagado**: se activa en el panel.
- **Páginas legales** (#64): la página no tiene el pie de la web, así que lleva ella misma, bajo «Ir a la web de…», un `<nav>` («Información legal») con las páginas legales que el sitio tenga publicadas, en el orden del pie del core (`LegalPageServiceInterface::getPublishedTitles()`). Solo se enlaza lo publicado, nunca una dirección armada a mano; sin ninguna publicada no se dibuja nada, y si no se pueden leer la página responde igual, sin ellas, y lo anota en el log. No hay interruptor: es lo que pide la ley para quien llega por el QR (LSSI, art. 10; RGPD, art. 13 cuando un bloque recoge datos). Sus clics cuentan como `legal:<slug>` solo mientras la página está publicada.
- **Sin aviso de cookies**: la página no guarda cookies que lo necesiten (solo las técnicas de la sesión), así que no lleva el banner del módulo de consentimiento, que solo se dibuja en el diseño de la web. Un bloque de otro módulo que necesite consentimiento debe funcionar sin él: el contrato `@/contracts/cookieConsent` falla en cerrado aquí, y el bloque muestra una alternativa sin cookies.
- **Accesibilidad**: cada botón tiene nombre accesible (el icono es decorativo y los enlaces que abren pestaña nueva lo dicen), foco visible y un área táctil de al menos 44 px.
- **Identificadores estables** para las estadísticas: cada elemento clicable de la página lleva `data-link-id` con un valor que no cambia al editar ni reordenar: `link:<uuid>` (enlace propio), `social:<red>` (icono de red), `event:<id>` (evento), `featured:<id>` (evento destacado), `notice` (enlace del aviso), `home` (enlace a la web) y `legal:<slug>` (página legal). Las props de Inertia los traen como `linkId`.
- **Apariencia**: por defecto la página sigue la paleta del sitio en vivo. Las plantillas (Pergamino, Taberna, Arcano, Bosque y Minimal) rellenan los campos, que luego se pueden cambiar («Personalizados»):
  - Logo (el del sitio, una imagen propia o la inicial) en círculo o cuadrado redondeado.
  - Un juego de colores para el tema claro y otro para el oscuro: fondo, texto, botón y texto del botón.
  - Fondo liso, degradado (dos colores y ángulo) o imagen con oscurecido.
  - Botones de relleno, contorno o sombra, con esquinas rectas, redondeadas o en píldora.
  - Letra: las del sitio, Inter, Playfair Display o las del dispositivo, sin descargar nada de fuera.
  - Tema según el dispositivo, siempre claro o siempre oscuro.

  El servidor exige contraste AA en cada tema que se usa: 4,5:1 para el texto sobre el fondo (con un degradado, sobre los dos colores; con una imagen, sobre el píxel más claro y el más oscuro bajo el oscurecido) y para el texto del botón; 3:1 para el botón contra el fondo, o 4,5:1 si el botón es de contorno. Si no llega, no se guarda y el campo dice qué par falla. El formulario tiene una vista previa en directo. Las imágenes van al disco `images` (`link-page/AAAA/MM`), o se eligen de la biblioteca de medios («Elegir de la biblioteca», core ≥ 3.55); la anterior se entrega al core al cambiarla o quitarla, y el core la borra solo si nada más la usa. No hay CSS libre: todo sale de listas cerradas y colores `#RRGGBB`.
- **Compartir**: la página se comparte mucho por WhatsApp, Telegram y redes.
  - **Tarjeta** (Open Graph y Twitter Card): título, descripción e imagen, con vista previa en directo en *Sistema → Configuración → Página de enlaces → Compartir*. Lo que se deja vacío sale del sitio: el nombre, el texto de presentación (y, sin él, la descripción del sitio) y el logo. Sale en el HTML del servidor, con las metas del core (`SeoMetadataFactory`), porque los rastreadores de esas apps no ejecutan JavaScript. La imagen propia (JPG o PNG, hasta 1 MB, recomendada de 1200 × 630 px) va al disco `images` (`link-page/share/AAAA/MM`); el core la sirve recortada desde el centro a ese tamaño. También se puede elegir de la biblioteca de medios (solo JPG o PNG de hasta 1 MB). La anterior se entrega al core al cambiarla o quitarla, y el core la borra solo si nada más la usa.
  - **Botón «Compartir»** en la esquina superior derecha de la página: abre el menú del móvil (Web Share API) con el título, la descripción y la dirección de `/enlaces`; si el navegador no lo tiene, copia la dirección y lo avisa en una región `aria-live`. La dirección es siempre la de la página, nunca la del QR ni la que llevaba parámetros.
  - **No indexar en buscadores**: opcional y desactivado por defecto; añade `noindex, nofollow` a la página. No impide entrar con el enlace o el QR.
- **Suscribirse al calendario**: botón «Suscribirse» al final de la sección del calendario, para quien llega por el QR y casi nunca tiene cuenta. Despliega debajo (sin menú flotante, para que no se corte en pantallas estrechas) cuatro opciones: abrir la dirección `webcal://` en la app de calendario (Apple Calendar, Outlook de escritorio…), añadirla a Google Calendar, añadirla a Outlook en la web y copiar la dirección (la `https`, que sirve para pegarla en cualquier servicio). Las direcciones las construye el core (`PublicCalendarFeedInterface::subscriptionLinks()`, feed público `/calendario.ics` del core ≥ 3.40): el módulo nunca las arma. Es de solo lectura y sin sesión. Los botones usan los colores, la forma y el anillo de foco de la apariencia, miden al menos 48 px de alto, y al copiar un aviso con `aria-live="polite"` dice «Dirección copiada. Pégala en tu app de calendario.»; si el navegador no deja copiar, se muestra la dirección ya seleccionada. En iPhone con Chrome, Firefox o Edge (que no abren `webcal://`) sale una línea que sugiere usar Safari o copiar. Se ofrece igual con la sesión iniciada: la página es para quien llega de fuera, y el calendario personal se consulta desde el perfil en la web.
- **Bloques de otros módulos** (core ≥ 3.80, sitio `link_page` de los bloques del sitio): en *Sistema → Configuración → Página de enlaces → Bloques* se añaden hasta 3 bloques que otro módulo ofrezca para la página de enlaces (la suscripción al boletín, por ejemplo), cada uno con un título opcional (hasta 80 caracteres) y sus ajustes. Se guardan en los ajustes del módulo (`blocks`: lista de `{key, title, settings, position}`), cada uno en una tarjeta con los colores de la página. La posición (#53) es `before_calendar` (después de los enlaces posteriores a los eventos, la de siempre y la de un bloque nuevo) o `after_calendar` (tras el calendario y su suscripción, antes de las redes si van abajo); lo guardado sin posición o con una desconocida sale antes del calendario, y dentro de cada posición se respeta el orden de la lista. El módulo no depende de ningún otro: solo de los contratos del core (`SiteBlockRegistryInterface`, `SiteBlockRendererInterface`, `SiteBlockPlacement::LinkPage`).
  - **Panel**: se ofrecen todos los bloques válidos del sitio `link_page`, pero solo se pueden añadir los que se pueden mostrar ahora; sin ninguno, la sección lo dice y no deja añadir. Un bloque guardado que ahora no está disponible, o cuyo módulo está desactivado, se conserva al guardar con su título, sus ajustes y su posición; una clave que nunca se guardó y llega en el formulario se descarta.
  - **Página**: cada bloque se resuelve en el servidor para quien visita (`resolveBlock(…, SiteBlockPlacement::LinkPage, $user)`) y falla cerrado bloque a bloque: uno desconocido, no disponible, no ofrecido para la página o que falla no se dibuja, y los demás sí. Se dibujan con `SiteBlock.vue` del core (`placement="link_page"`), en una `<section>` con su `<h2>` si tiene título (si no, con el nombre del bloque como `aria-label`). Con colores propios, el botón principal, los enlaces, los bordes de los campos y los errores del bloque toman los pares que la página ya comprueba.
- **Panel**: *Sistema → Configuración → Página de enlaces*, con el permiso «Configurar la página de enlaces» (`link-page:settings.manage`). Los ajustes se guardan en la tabla `settings` del core y sobreviven a las actualizaciones.
- **Códigos QR** (*Sitio web → Página de enlaces → Códigos QR*, permiso «Gestionar e imprimir los códigos QR», `link-page:qr_codes.manage`): uno por cada sitio donde va impreso (cartel del local, mesas, tarjetas, jornadas…), con su nombre y un código fijo de seis caracteres.
  - El QR lleva a **`/qr/{código}`**, que redirige a `/enlaces` (a la portada si la página está apagada). Ese destino es fijo, nunca sale de la petición. Un código desactivado o borrado sigue llevando a la página, así que un cartel impreso no da error nunca; solo un código desconocido responde 404.
  - **Borrar un QR** pide doble confirmación y no tiene vuelta atrás, pero su código queda reservado para siempre: nunca se reutiliza.
  - **Diseño**: colores del código y del fondo, margen y logo en el centro (ninguno, el del sitio o una imagen propia, subida o elegida entre los logos de otros QR con «Elegir de la biblioteca»), con vista previa en directo. Se dibuja con el generador de QR del core: si el contraste no permite leerlo con el móvil, no se guarda.
  - **Descarga** en SVG o PNG de 256, 512, 1024 o 2048 px, y una **hoja para imprimir** en A4 o A5 con el nombre del sitio, el QR, su frase («Escanea para ver los próximos eventos» por defecto) y la dirección corta. El navegador la imprime o la guarda como PDF.
  - Los escaneos de los QR activos se cuentan en las estadísticas (`QrScanRecorderInterface`); los desactivados y borrados no suman.
- **Estadísticas anónimas**: contadores por día (zona de visualización) de visitas de `/enlaces`, escaneos por código QR y clics por elemento, en la tabla `link_page_stats` (tipo, elemento, día y cuenta). Nunca se guarda la IP, la cuenta, el agente de usuario ni cookies, así que no necesitan aviso de cookies.
  - **Cómo llegan**: el escaneo se cuenta en el servidor, en `/qr/{código}`. La visita y los clics los manda la página con `navigator.sendBeacon` a `POST /api/link-page/stats`, una ruta `api` sin sesión ni cookies (composable `useLinkPageStats`). Los enlaces van directos a su destino, sin redirección intermedia, así que funcionan aunque el aviso falle o lo bloqueen. El endpoint solo acepta lo que la página muestra en ese momento (enlaces activos y en fecha, redes con dirección, eventos de la lista, el destacado del momento, el enlace del aviso mientras se ve, `home`, y entradas del calendario reconocidas por su dirección entre los tres meses anteriores y el año siguiente); lo demás responde 422.
  - **Qué no cuenta**: recargas y atrás o adelante (Navigation Timing, sin guardar nada en el navegador), precargas, agentes automáticos (buscadores, vistas previas de WhatsApp, Telegram, Facebook o Discord, monitores, `curl`, navegadores sin interfaz o con `navigator.webdriver`), quien tiene acceso al panel, y la misma cosa desde el mismo dispositivo en pocos segundos (30 s visitas y escaneos, 10 s clics). Para reconocer el dispositivo se usa un hash con clave de la dirección (IPv6 por su /64) y del agente que vive un minuto como mucho en la caché y nunca pasa a la tabla.
  - **Límites**: el endpoint admite 30 peticiones por minuto y dispositivo y 120 por dirección (429 al pasarse). En `/qr/` la redirección nunca se bloquea, pero dejan de contar los escaneos que pasan de 10 por minuto y dispositivo o de 60 por dirección.
  - **Panel** (permiso «Ver las estadísticas de la página de enlaces», `link-page:stats.view`, sugerido para editor): widget del escritorio con los últimos 30 días y *Sitio web → Página de enlaces → Estadísticas de enlaces* con el periodo (7, 30, 90 o 365 días), la evolución por día y los rankings de códigos QR y de enlaces. La guía de ayuda `link-page.panel.stats` explica qué representan las cifras y qué no.
  - **Poda**: `link-page:prune-stats [--days=]`, programada cada noche a las 03:40, borra los días anteriores al plazo de *Sistema → Configuración → Página de enlaces → Estadísticas* (365 días por defecto, entre 30 y 3650).
- **Eventos de uso** (analítica de uso del core ≥ 3.105, declarados con `registerUsageEvents()`; no se envía nada mientras la analítica esté apagada, la persona pida no ser medida o se esté impersonando). Nunca llevan una dirección, un identificador de enlace, evento o QR, ni el código del QR: solo valores cerrados.
  - `link-page.link.clicked` (navegador, `trackUsage()` desde `useLinkPageStats`): un clic contado, justo antes de mandar el aviso propio de estadísticas, así que se salta en los mismos casos (acceso al panel, navegadores automáticos, el mismo clic repetido en pocos segundos). Propiedades: `target`, el tipo de cosa pulsada (`link`, `social`, `event`, `featured`, `calendar`, `home` o `notice`: el prefijo de su `data-link-id`, nunca lo que va detrás), y `position`, dónde está (`before` o `after` para los enlaces propios, `top` o `bottom` para la fila de redes, `na` para el resto), tomada del atributo `data-link-position`. Se llama `target` y no `block` porque «bloque» ya es el de los bloques del sitio. Limitación conocida: los enlaces propios abren otra página y el tracker del core pone cada evento en cola tras las respuestas de los anteriores, así que un clic en un enlace propio a otra página del sitio, hecho poco después de cargar, puede perderse (DavidMRGaona/GuildForge#990). El contador propio del módulo no depende de ello: se manda antes y por su cuenta.
  - `link-page.qr.visited` (servidor, sin propiedades): un escaneo de QR que el filtro de tráfico ha contado (`CountingQrScanRecorder`), así que no suman los agentes automáticos, las precargas ni el mismo dispositivo en 30 s, ni los códigos desactivados o borrados. Cuenta también con la página de enlaces apagada, cuando la redirección va a la portada. La petición se marca como nunca medida (`AnalyticsExclusions::exclude()`), así que el evento sale con la dirección fija `/_server/link-page` y nunca con `/qr/<código>`.
- **Guías de ayuda del panel** (base de conocimiento del core, categoría *content*, en `resources/knowledge/es/panel/`): `link-page.panel.settings` (ajustes, eventos, bloques, calendario y tarjeta al compartir), `link-page.panel.appearance` (plantillas, colores y contraste), `link-page.panel.notice-and-featured-event` (aviso temporal y evento destacado), `link-page.panel.links-and-socials` (enlaces propios y redes), `link-page.panel.qr-codes` (crear, descargar e imprimir) y `link-page.panel.stats`. Cada una se ve solo con el permiso de lo que explica (la de enlaces y redes, con `links.manage` o `settings.manage`). Los ajustes, la lista de códigos QR, la de enlaces propios y las estadísticas llevan un botón de ayuda que abre su guía. `php artisan knowledge:lint --module=link-page` y `KnowledgeGuidesTest` las validan.

## Datos personales

El módulo declara que no guarda datos personales (`keepsNoPersonalData()`). Las estadísticas son totales por día de una cosa contada (un código, un botón, un evento), sin visitante, cuenta ni dirección, y los enlaces y los ajustes son lo que la propia web publica. El nombre de un código QR no se publica: solo sirve para distinguirlo dentro del panel.

Un botón `mailto:` o `tel:` lleva un correo o un teléfono que queda a la vista de cualquiera: usa contactos de la asociación, no los de una persona.

Para no contar dos veces al mismo dispositivo y limitar el abuso, el filtro de tráfico usa en la caché dos hashes con clave: uno de la dirección y el navegador, y otro de la dirección sola para los límites por dirección. Ninguno llega a las estadísticas ni se usa pasado un minuto. Cuándo se borra la entrada caducada depende del almacén de caché: con el de base de datos, la fila se queda hasta que se vuelve a pedir esa clave. `PersonalDataTest` falla si aparece una columna nueva sin un motivo escrito.

## Requisitos

- GuildForge core `^3.117.0` (contrato de datos personales, core#1055 y #1083; eventos de uso de la analítica, core#943 y #945; las miniaturas de la biblioteca de medios con `ShowsMediaPreviews` necesitan ≥ 3.90, core#837)
- PHP >= 8.5, Laravel >= 13, Filament 5

El core rechaza el módulo si no se cumplen (`module.json` → `requires`).

## Instalación

1. Descarga `link-page-X.Y.Z.zip` de la última release de `DavidMRGaona/guildforge-link-page` en GitHub.
2. En el panel, activa el modo mantenimiento (**Configuración del sitio** → pestaña **Mantenimiento**).
3. En **Módulos**, pulsa **Instalar / actualizar** y sube el ZIP.
4. Pulsa **Habilitar** en el módulo: la primera vez ejecuta sus migraciones.
5. Desactiva el modo mantenimiento.

Las versiones nuevas se aplican desde **Actualizaciones de módulos** (también con el modo mantenimiento activo) o con `php artisan module:update link-page`.

### En desarrollo

Con el repositorio clonado en `src/modules/link-page`, desde `src/`:

```bash
php artisan module:discover
php artisan module:enable link-page
```

Los componentes Vue se compilan con las herramientas del core:

```bash
docker exec guildforge_node npm run build:module -- link-page
```

En las releases los assets los compila el CI y van dentro del ZIP.

## Tests

Desde `src/` (o dentro del contenedor `guildforge_app`):

```bash
XDEBUG_MODE=off vendor/bin/phpunit -c modules/link-page/phpunit.xml
```

`php artisan test` no ejecuta los tests de los módulos.

Los componentes Vue tienen sus tests en `tests/js` (Vitest, Vue Test Utils y happy-dom) y se ejecutan con las herramientas del core, porque importan sus fuentes con `@/`:

```bash
docker exec guildforge_node sh -c 'cd modules/link-page && ../../node_modules/.bin/vitest run'
```

`tests/js/setup.ts` carga los textos del core y del módulo en castellano y sustituye Inertia (router y enlaces) y el layout del sitio.

## Calidad del código

El módulo pasa las mismas herramientas que el core, con su configuración: Rector, Pint, PHPStan, ESLint, Prettier, `vue-tsc` y Vitest. En cada pull request las ejecuta el job *Quality* de `tests.yml`. Desde la raíz del core:

```bash
make check MODULE=link-page
```

## Publicar una versión

1. Sube `version` en `module.json` (un módulo nuevo empieza en `0.0.0`, sin publicar).
2. Crea y empuja la etiqueta `vX.Y.Z` (debe coincidir con `version`).
3. El workflow `release.yml` ejecuta los tests contra el core (`main`, o la variable `GUILDFORGE_HOST_REF`), compila los assets y publica `link-page-X.Y.Z.zip` con su `.sha256` en la release.

## Biblioteca de medios

Registra dos fuentes para la biblioteca de medios del panel (core ≥ 3.53): `link-page.settings` (logo y fondo de la apariencia, imagen para compartir; reclama `link-page/` salvo `qr/`) y `link-page.qr_logos` (logos de los códigos QR en `link-page/qr/`; un QR en la papelera sigue usando su logo). Los usos se actualizan al guardar los ajustes o un QR. Las dos llevan la marca `ReleasesMediaThroughCoreInterface` (core ≥ 3.55, core#480): el módulo nunca borra archivos a mano, sino que los entrega a `MediaFileReleaserInterface::release()`, así que sus campos ofrecen el selector de la biblioteca. El logo del QR solo admite archivos de `link-page/qr/`, porque sus reglas (SVG saneado, tamaño) solo se aplican al subirlo.

Las dos declaran también `ShowsMediaPreviews` (core ≥ 3.90, core#837), así que la biblioteca enseña sus miniaturas y las ofrece en «Elegir de la biblioteca». Ninguna imagen del módulo es privada: el logo, el fondo y la imagen para compartir son lo que dibujan la página pública y su tarjeta, y el logo de un QR es parte de un diseño del equipo hecho para imprimirse, así que se enseña también con el QR desactivado o en la papelera. Ningún uso se marca como oculto. Tras instalar la versión, la biblioteca las enseña desde la siguiente sincronización.
