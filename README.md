# Connect English - Aprendizaje Activo de Inglés 🎧🇺🇸

Aplicación web de aprendizaje de inglés con **2.010 frases originales**, **4.000 fichas del manual A2–B1**, **366 atajos verbales** y **120 conectores**. Las siete secciones comparten búsqueda, favoritos, tarjetas y pronunciación.

---

## 🌟 Características Principales

* **Inicio:** Progreso muestra el tiempo de esta sesión, el total acumulado y las fichas distintas vistas en el curso y en cada sección. Prácticas da acceso a las siete secciones desde sus tarjetas. El avance se guarda en este navegador. De versiones anteriores se recupera la última ficha guardada de cada práctica.
* **2.010 Frases en 80 Categorías:** Desde expresiones cotidianas y saludos hasta vocabulario técnico avanzado (comunicación en equipos de ingeniería, desarrollo FullStack, arquitectura de software, IA y DevOps).
* **Construcción de frases:** 300 fichas repartidas entre afirmativas, negativas e interrogativas.
* **Tiempos verbales:** 600 ejemplos de seis tiempos verbales, con filtro por tiempo.
* **Vocabulario:** 2.000 palabras. Las 1.326 entradas sin traducción en el manual se muestran como «Traducción pendiente».
* **Preguntas y respuestas:** 1.100 preguntas de 11 tipos, con traducción y respuesta modelo bilingüe.
* **Atajos:** 21 botones permiten elegir el verbo. Cada uno ofrece **Atajos de [verbo]**, con el atajo y su traducción, y **Frases de atajos de [verbo]**, que alterna cada atajo con su frase de ejemplo. Las 366 expresiones comparten favoritos entre modos y conservan el avance por verbo y modo. La reproducción sigue siempre la secuencia inglés y después español. La búsqueda y la mezcla mantienen unidas las parejas de atajo y frase, también sin conexión.
* **Conectores:** Dos botones dan acceso a **Conectores**, con 120 conectores y sus traducciones, y **Frases de Conectores**, con 240 prácticas que alternan cada conector con su frase y traducción. Incluye diez categorías de uso, notas y fuentes. Los favoritos se comparten entre modos y cada modo conserva su avance. La búsqueda y la mezcla mantienen las parejas completas.
* **Modo Manos Libres (Autoplay):** Reproducción continua en secuencia: frase en inglés $\rightarrow$ pausa configurable $\rightarrow$ traducción en español $\rightarrow$ siguiente frase. Ideal para aprender mientras caminas, viajas o haces deporte.
* **Modo Flashcard (Quiz):** Oculta la traducción en español hasta que decidas revelarla para poner a prueba tu memoria.
* **Voces Sintéticas Nativas:** Pronunciación mediante la Web Speech API. El navegador guarda las voces elegidas, la velocidad (0.5x - 1.5x) y las pausas de reproducción.
* **Favoritos Persistentes:** Marca fichas con estrella ($\star$) para repasarlas por sección. Se guardan en el navegador del dispositivo.
* **Tiempo de uso:** Contadores de sesión y acumulado en formato horas, minutos y segundos. La sesión comienza al abrir o recargar la página. El acumulado se guarda en este navegador. Cuenta mientras la app está visible o la reproducción continua está activa.
* **Continuar por sección:** Al abrir una sección se muestra la ficha siguiente a la última visitada, con un botón para empezar desde el principio. El avance se guarda por separado para cada sección en este navegador. Al terminar la última ficha, el recorrido vuelve a la primera.
* **Aplicación instalable:** Icono propio y apertura en ventana independiente desde la pantalla de inicio.
* **Estudio sin conexión:** Tras completar la primera carga con conexión, quedan guardadas la interfaz y todas las prácticas de las siete secciones. La pronunciación depende de las voces disponibles en el dispositivo.
* **100% Responsivo:** Interfaz moderna y adaptable a ordenadores, tablets y teléfonos móviles (diseñada con Tailwind CSS).
* **Biblioteca de Audio MP3 (Offline):** El repositorio incluye 80 pistas de audio MP3 (una por categoría, ~87 MB en total) para reproducir con la pantalla bloqueada en apps como VLC.

---

## 📁 Estructura del Proyecto

```text
EnglishApp/
├── index.html                 # Interfaz de estudio
├── app.js                     # Tarjetas, favoritas y pronunciación
├── data.js                    # Base de datos de frases en JavaScript
├── phrases.json               # Frases estructuradas en formato JSON UTF-8
├── manual-data.js             # Fichas A2–B1 listas para el navegador
├── import_manual.py           # Importador del manual de Excel
├── generate_all_audios.ps1    # Script PowerShell generador de audios (SAPI5 + ffmpeg)
├── render.yaml                # Configuración para despliegue automático en Render
├── README.md                  # Documentación del proyecto
└── Audios/                    # 80 pistas MP3 ordenadas por categoría (01 a 80)
    ├── 01_1-25_Saludos_y_expresiones_basicas.mp3
    ├── 02_26-50_Vida_diaria.mp3
    └── ...
```

---

## 🚀 Despliegue en Render (Static Site)

El Blueprint `render.yaml` configura `npm run build` como comando de compilación,
`dist` como directorio publicado y las cabeceras de seguridad. Si el servicio se creó
manualmente en [Render Dashboard](https://dashboard.render.com/), aplica esos ajustes
al servicio existente antes de desplegar.

`npm run build` prepara los archivos de la PWA en `dist`. El Excel, los scripts
auxiliares y los MP3 quedan en el repositorio.

---

## 💻 Uso Local

Para probar el paquete que sirve Render, genera `dist` e inicia un servidor local:

```bash
npm run build
python -m http.server 8000 --directory dist
```
Y abrir `http://localhost:8000` en tu navegador.

Para actualizar el contenido del manual, guarda el Excel en
`doc/Manual_ingles_A2_B1_4000_elementos.xlsx` y ejecuta `python import_manual.py`.
El navegador carga `manual-data.js` directamente y no necesita el Excel.

## Instalación en el móvil

Dirección pública de la aplicación: https://englishapp-i6jf.onrender.com/

Abre la dirección HTTPS publicada y espera al mensaje «Fichas disponibles sin conexión».
En Android, pulsa **Instalar aplicación** o utiliza la opción de instalación de Chrome.
En iPhone, abre Safari y selecciona **Compartir → Añadir a pantalla de inicio**.
Activa **Abrir como app web** si aparece.

Los favoritos, el tiempo acumulado y el avance se guardan en el almacenamiento del navegador
o de la aplicación instalada. La transferencia de datos desde el navegador a la app instalada
depende del sistema y del navegador.

La caché incluye el contenido de estudio y los recursos de la interfaz.
Las pistas MP3 de `Audios/` están disponibles en el repositorio. Las voces del sistema
pueden requerir conexión según el dispositivo y la voz seleccionada.

Para comprobar la instalación localmente, utiliza `http://localhost:8000`.
El registro del service worker requiere HTTPS o localhost.

## Publicar una actualización

La versión de Connect English sigue el formato `MAJOR.MINOR.PATCH` y parte de
`v1.0.0`. La compilación lee `package.json` y añade la versión al final del pie
de página. Para verla en local, sirve el directorio `dist`.

Si cambias clases de estilo en el HTML o JavaScript, ejecuta `npm ci` y
`npm run build:css`, y guarda también el archivo generado `assets/app.css`.
Render sirve los archivos ya compilados del repositorio.

1. Integra los cambios en `main` y guarda en commits los archivos que quieras publicar.
   Si GitHub agrupa los commits al fusionar, usa el tipo correspondiente en el
   título del commit resultante.
2. Ejecuta `npm run release -- --dry-run` para previsualizar la próxima versión.
   El comando revisa los cambios de la app desde la etiqueta actual y aplica el
   incremento más alto que corresponda.

   | Cambio | Incremento |
   | --- | --- |
   | Un commit con `!` en el encabezado (p. ej. `feat!:`) o con `BREAKING CHANGE:` en el mensaje | Mayor |
   | Una funcionalidad con `feat:` o `feat(ámbito):` | Menor |
   | Correcciones con `fix:` y otros cambios que afecten a la app publicada | Parche |
   | Solo documentación, MP3 o scripts auxiliares | Sin nueva versión |

3. Ejecuta `npm run release`. El comando actualiza `package.json` y
   `package-lock.json`, genera `dist`, crea el commit `chore(release): vX.Y.Z`
   y añade la etiqueta Git correspondiente.
4. Publica el commit y su etiqueta juntos, sustituyendo `vX.Y.Z` por la etiqueta
   que imprimió el comando. Render construye la app a partir de `main`.

   ```bash
   git push --atomic origin main tag vX.Y.Z
   ```

La compilación genera la clave de la caché sin conexión a partir de la versión
y del contenido publicado. Los usuarios verán **Actualizar aplicación** cuando
la nueva compilación esté descargada. Al pulsarlo se recarga la app con la versión
nueva y se conservan los favoritos, el tiempo acumulado y el avance.

---

## 👤 Autor

**Carlos Juárez**  
© 2026 Carlos Juárez · Desplegado en Render con GitHub
