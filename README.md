# VíaFuturo AFP — Oficina virtual con asistente Chatin

Prototipo web estático (HTML5, CSS3 y JavaScript Vanilla) de una Administradora de Fondos de Pensiones ficticia ubicada en San Martín de Porres, Lima. Incluye un asistente virtual flotante, **Chatin**, con respuestas simuladas y arquitectura lista para conectarse a un LLM.

> **Prototipo educativo.** Todos los datos (saldos, rentabilidades, DNI, RUC, contactos) son ficticios. Ninguna operación es real.

## Contexto y objetivo

- **Negocio:** AFP del sistema privado de pensiones del Perú, supervisada por la SBS.
- **Público objetivo:** trabajadores dependientes e independientes, personas con ahorro voluntario y empresas empleadoras.
- **Objetivo:** oficina virtual de autogestión y transparencia para captar afiliados (afiliación y traspaso), fidelizar a los actuales y facilitar el cumplimiento de los empleadores (AFPnet).
- **Identidad:** azul cerúleo `#1A73E8`, verde menta `#00BFA5`, tipografía Plus Jakarta Sans, estilo "Clean Fintech".

## Funcionalidades implementadas

- Navegación por perfiles (Personas, Empresas, Nosotros), barra sticky y menú móvil.
- Hero con CTA al simulador y a "Afíliate o Traspásate".
- Tarjetas de multifondos (0, 1, 2 y 3), aportes voluntarios y seguros, con filtros y modales de detalle.
- Simulador de pensión con validación y cálculo en tiempo real.
- Comparador de rentabilidad (datos referenciales SBS) por 1, 3 y 5 años.
- Zona privada simulada: saldo, cambio de fondo y aporte con Yape/Plin/tarjeta.
- Portal AFPnet simulado para empleadores.
- Formularios con validación (DNI de 8 dígitos, RUC de 11, correo, fecha futura): afiliación/traspaso, videollamada, libro de reclamaciones.
- Preguntas frecuentes con buscador y acordeón.
- Modales de privacidad y términos, notificaciones tipo toast, accesibilidad básica (skip link, foco visible, ARIA, `prefers-reduced-motion`).

## Estructura

```text
proyecto/
├── index.html
├── css/
│   ├── styles.css        # estilos generales y responsive
│   └── chatbot.css       # estilos del asistente
├── js/
│   ├── main.js               # interacciones generales
│   ├── chatbot.js            # interfaz e historial del chat
│   └── assistant-service.js  # respuestas simuladas + futura API
├── assets/
│   ├── images/           # fotografías locales (hero, asesoría, jubilación)
│   └── icons/            # logo, avatar de Chatin, libro de reclamaciones
└── README.md
```

Todas las rutas internas son relativas (`./css/...`, `./js/...`, `./assets/...`). Las únicas URLs absolutas son recursos externos permitidos: Google Fonts, la librería de íconos Lucide (CDN unpkg) y los enlaces a redes sociales.

## Ejecutar localmente

Opción 1: abrir `index.html` con doble clic en el navegador.

Opción 2 (recomendada), servidor estático local:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Chatbot simulado (Chatin)

- `chatbot.js` gestiona la interfaz: botón flotante, ventana, burbujas, sugerencias rápidas, indicador de escritura, historial y nueva conversación. El texto se inserta con `textContent` (sin HTML ejecutable).
- `assistant-service.js` contiene la configuración del asistente, el motor de palabras clave (normaliza tildes y mayúsculas) y la función asíncrona `getAssistantResponse(userMessage, conversationHistory)`.
- Temas cubiertos: multifondos y servicios, jubilación, beneficiarios por fallecimiento, invalidez, Bono de Reconocimiento, traspaso (hacia y desde otra AFP), recomendaciones, empresas/AFPnet, ubicación y reclamos. Si no reconoce la consulta, responde de forma genérica.
- Retardo artificial de 800 a 1500 ms, envío con Enter, bloqueo de mensajes vacíos y de envíos duplicados, y manejo de errores.
- El historial usa el formato `{ role: 'user' | 'assistant', content: '...' }`, y se conserva al minimizar y reabrir.
- Chatin se presenta como asistente de demostración, no como IA funcional.

## Subir a GitHub

1. Crea un repositorio vacío en https://github.com/new (por ejemplo `viafuturo-afp`).
2. Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Primera versión de VíaFuturo AFP"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/viafuturo-afp.git
git push -u origin main
```

También puedes usar "Add file → Upload files" en la web de GitHub y arrastrar el contenido (con `index.html` en la raíz).

## Desplegar en Vercel

1. Entra a https://vercel.com e inicia sesión con GitHub.
2. **Add New → Project** e importa el repositorio.
3. Configuración:
   - Framework Preset: **Other**
   - Root Directory: `./`
   - Build Command: *(vacío)*
   - Output Directory: `.`
   - Install Command: *(vacío)*
   - Environment Variables: *(ninguna)*
4. Pulsa **Deploy**. Obtendrás una URL `https://tu-proyecto.vercel.app` con HTTPS.

> El plan gratuito **Vercel Hobby** está orientado a proyectos personales y no comerciales. Es adecuado para este prototipo educativo dentro de sus límites; un uso comercial requiere un plan de pago.

## Actualizar después de publicar

Edita los archivos, luego `git add . && git commit -m "Descripción" && git push`. Cada push a `main` dispara un nuevo despliegue automático.

## Integrar un LLM más adelante

Arquitectura objetivo: Usuario → Interfaz web → API Backend → LLM → API Backend → Interfaz web.

1. Crea un backend (por ejemplo, una función serverless) con un endpoint `POST /api/chat` que reciba `{ message, history }`, agregue un *system prompt* con la identidad de Chatin y llame al proveedor del LLM.
2. En `assistant-service.js`, dentro de `getAssistantResponse`, reemplaza el bloque simulado por el `fetch()` que ya aparece comentado. `chatbot.js` y los estilos no requieren cambios.
3. Define en el servidor límites de uso, validación de entrada y restricciones de contenido.

### Seguridad

- Las API Keys se guardan **solo en el backend** (variables de entorno del servidor), nunca en JS del navegador ni en el repositorio.
- Configura CORS para aceptar solo tu dominio y aplica *rate limiting*.
- No envíes datos personales o financieros reales al LLM sin base legal y anonimización (Ley N.° 29733).
- Mantén `textContent` al mostrar respuestas, ya que el texto del modelo no es confiable.
- Declara que Chatin es un asistente automatizado y deriva casos sensibles a un asesor humano.

## Validación realizada

Revisión estática: sintaxis de JS, rutas relativas y existencia de todos los archivos referenciados. Quedan pendientes las pruebas visuales en navegador (responsive, consola) y el despliegue real.
