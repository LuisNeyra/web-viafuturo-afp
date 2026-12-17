/**
 * VíaFuturo AFP — Servicio del Asistente Virtual "Chatin"
 *
 * Responsabilidad única:
 * - Centralizar la configuración del asistente y la obtención de respuestas.
 * - En esta primera etapa utiliza un motor de respuestas simuladas (mock)
 *   con retardo artificial de 800 a 1500 ms.
 * - En una segunda etapa, solo se reemplaza la lógica interna de
 *   `getAssistantResponse` por una llamada `fetch()` al backend propio
 *   que se comunique con el LLM (nunca exponiendo API Keys en el frontend).
 */

(function (global) {
  'use strict';

  const ASSISTANT_CONFIG = {
    name: 'Chatin',
    role: 'Asistente virtual de VíaFuturo AFP',
    personality: 'Amable, cercano y profesional',
    tone: 'Casual y amistoso',
    minDelayMs: 800,
    maxDelayMs: 1500,
    welcomeMessage:
      '¡Hola! Soy Chatin, tu asistente virtual en VíaFuturo AFP. Estoy aquí para orientarte sobre nuestros multifondos, trámites de jubilación, traspasos, Bono de Reconocimiento y más. ¿En qué te ayudo hoy?',
    quickSuggestions: [
      '¿Qué multifondos y servicios ofrecen?',
      'Estoy próximo a jubilarme, ¿qué debo hacer?',
      '¿Qué hacen los beneficiarios si fallece el afiliado?',
      '¿Cómo funciona el Bono de Reconocimiento?',
      'Quiero traspasarme a VíaFuturo AFP'
    ]
  };

  /**
   * Normaliza texto eliminando tildes y pasando a minúsculas para coincidencia flexible.
   * @param {string} text
   * @returns {string}
   */
  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /**
   * Genera una respuesta simulada coherente según la intención detectada.
   * @param {string} userMessage
   * @returns {string}
   */
  function buildMockReply(userMessage) {
    const q = normalizeText(userMessage);

    // 1. Saludos
    if (/^(hola|buenos dias|buenas tardes|buenas noches|que tal|hey|saludos)\b/.test(q)) {
      return (
        '¡Hola! Qué gusto saludarte. Soy Chatin de VíaFuturo AFP. ' +
        'Puedo orientarte sobre nuestros 4 multifondos, jubilación, Bono de Reconocimiento, pensión por invalidez o sobrevivencia, y traspasos 100% en línea. ¿Sobre qué tema te gustaría consultar?'
      );
    }

    // 1b. Recomendaciones y promociones
    if (q.includes('recomend') || q.includes('conviene') || q.includes('que fondo me') || q.includes('promocion') || q.includes('beneficio')) {
      const ageMatch = q.match(/(\d{2})\s*anos?/);
      if (ageMatch) {
        const age = Number(ageMatch[1]);
        const fund = age >= 60 ? 'Fondo 0 (Protección)' : age >= 55 ? 'Fondo 1 (Conservador)' : age >= 30 ? 'Fondo 2 (Mixto)' : 'Fondo 3 (Crecimiento)';
        return 'Con ' + age + ' años, una opción referencial para tu perfil sería el ' + fund + '. Es una orientación general de demostración: la elección final depende de tu tolerancia al riesgo. Puedes probarlo en el Simulador de Pensión.';
      }
      return (
        'Te cuento cómo te orientamos de forma referencial según tu edad:\n\n' +
        '• Menos de 30 años: Fondo 3 (Crecimiento)\n' +
        '• 30 a 54 años: Fondo 2 (Mixto)\n' +
        '• 55 a 59 años: Fondo 1 (Conservador)\n' +
        '• 60 años o más: Fondo 0 (Protección)\n\n' +
        'Cuéntame tu edad (por ejemplo "tengo 40 años") y te doy una sugerencia más precisa. Promoción de demostración: traspaso gratuito y asesoría por videollamada sin costo.'
      );
    }

    // 2. Próximo a jubilarse
    if (
      q.includes('jubil') ||
      q.includes('65 anos') ||
      q.includes('reja') ||
      q.includes('95.5') ||
      q.includes('modalidad de pension')
    ) {
      return (
        'Si estás próximo a jubilarte (65 años o cumples requisitos de Jubilación Anticipada / REJA), estos son los pasos recomendados:\n\n' +
        '1. Revisa tus aportes y datos de beneficiarios en "Mi Cuenta / Zona Privada".\n' +
        '2. Solicita tu Estimado de Pensión comparando modalidades: Retiro Programado, Renta Vitalicia o Renta Temporal con Vitalicia Diferida (o retiro de hasta el 95.5% si aplica).\n' +
        '3. Agenda una videollamada gratuita con nuestros asesores para elegir la opción que mejor proteja a tu familia.\n\n' +
        'Puedes proyectar tu pensión ahora mismo en nuestro Simulador de Pensión en esta página.'
      );
    }

    // 3. Fallecimiento del afiliado / Beneficiarios
    if (
      q.includes('fallec') ||
      q.includes('murio') ||
      q.includes('beneficiario') ||
      q.includes('sobrevivencia') ||
      q.includes('sepelio') ||
      q.includes('viud') ||
      q.includes('herencia')
    ) {
      return (
        'Lamentamos mucho la pérdida. Si el afiliado falleció, los beneficiarios acreditados (cónyuge/concubino, hijos menores o mayores incapacitados, o padres dependientes) deben realizar lo siguiente:\n\n' +
        '1. Presentar el acta o certificado de defunción y documentos que acrediten el vínculo familiar.\n' +
        '2. Iniciar el trámite de Pensión de Sobrevivencia y reembolso de Gastos de Sepelio.\n' +
        '3. Si no existen beneficiarios con derecho a pensión, el saldo de la Cuenta Individual (CIC) pasa a los herederos legales mediante sucesión intestada o testamento.\n\n' +
        'Nota: Esta es una orientación informativa de demostración; en un caso real puedes agendar asesoría personalizada.'
      );
    }

    // 4. Persona no apta para trabajar / Invalidez
    if (
      q.includes('no apta') ||
      q.includes('no apto') ||
      q.includes('invalidez') ||
      q.includes('incapacidad') ||
      q.includes('enfermedad') ||
      q.includes('comafp') ||
      q.includes('comec')
    ) {
      return (
        'Si un afiliado es declarado persona no apta para seguir trabajando por enfermedad o accidente:\n\n' +
        '1. Debe solicitar la evaluación médica ante el Comité Médico de las AFP (COMAFP).\n' +
        '2. Con el dictamen que certifique menoscabo igual o mayor al 50% de su capacidad de trabajo (parcial o total), accede a una Pensión de Invalidez.\n' +
        '3. Si contaba con aportes regulares previos, el Seguro de Invalidez y Sobrevivencia (SIS) complementa el fondo para garantizar la pensión.\n\n' +
        '¿Deseas que te ayude a agendar una orientación con un especialista?'
      );
    }

    // 5. Bono de Reconocimiento
    if (q.includes('bono') || q.includes('reconocimiento') || q.includes('onp')) {
      return (
        'El Bono de Reconocimiento es un certificado emitido por la ONP que reconoce los aportes que realizaste al Sistema Nacional de Pensiones antes de pasar al Sistema Privado (SPP).\n\n' +
        '• Tipos vigentes según año de corte: Bonos 1992, 1996 y 2001.\n' +
        '• Se actualiza por inflación (IPC) y se suma a tu Cuenta Individual (CIC) cuando te jubilas, o en caso de invalidez o fallecimiento.\n' +
        '• Puedes iniciar la verificación de tus boletas o constancias de trabajo desde nuestra Zona Privada o con un asesor.'
      );
    }

    // 6. Traspaso hacia otra AFP o hacia VíaFuturo AFP
    if (q.includes('traspas') || q.includes('cambiarme') || q.includes('otra afp') || q.includes('afili')) {
      return (
        '¡Puedes gestionar tu afiliación o traspaso 100% en línea!\n\n' +
        '• Si deseas traspasarte a VíaFuturo AFP: Solo necesitas tu DNI vigente y realizar la validación biométrica desde el botón "Afíliate o Traspásate". El trámite es gratuito y se hace efectivo al mes siguiente del periodo de devengue.\n' +
        '• Si deseas traspasarte a otra AFP: El proceso también es digital y gratuito desde la plataforma de la AFP de destino, manteniendo intacto tu fondo acumulado.\n\n' +
        'Nota: Los formularios de esta web son una demostración interactiva y no ejecutan operaciones reales.'
      );
    }

    // 7. Productos, multifondos y servicios
    if (
      q.includes('producto') ||
      q.includes('servicio') ||
      q.includes('multifondo') ||
      q.includes('fondo') ||
      q.includes('voluntario') ||
      q.includes('ofrecen') ||
      q.includes('comision')
    ) {
      return (
        'En VíaFuturo AFP ofrecemos soluciones pensadas para cada etapa de tu vida:\n\n' +
        '• 4 Multifondos (Fondo 0 Protección, Fondo 1 Conservador, Fondo 2 Mixto y Fondo 3 Crecimiento).\n' +
        '• Aportes Voluntarios con y sin fin previsional (libre disponibilidad vía Yape, Plin o tarjeta).\n' +
        '• Seguro de Invalidez, Sobrevivencia y Gastos de Sepelio.\n' +
        '• Oficina Virtual 24/7, Simulador de Pensión, comparador SBS y portal AFPnet para empresas.\n\n' +
        'Puedes explorar las tarjetas de Multifondos y filtrar por categoría aquí mismo.'
      );
    }

    // 8. Empresas / AFPnet
    if (q.includes('empresa') || q.includes('empleador') || q.includes('afpnet') || q.includes('planilla')) {
      return (
        'Para empleadores contamos con acceso directo a AFPnet para declarar y pagar planillas, consultar estados de deuda y emitir Certificados de No Adeudo en línea.\n\n' +
        'Puedes probar el acceso simulado en la sección "Empresas" de esta página (es una demostración sin operaciones reales).'
      );
    }

    // 9. Simulador / Zona Privada / Ubicación / Reclamaciones
    if (
      q.includes('simulador') ||
      q.includes('calcular') ||
      q.includes('mi cuenta') ||
      q.includes('zona privada') ||
      q.includes('yape') ||
      q.includes('plin')
    ) {
      return (
        'Puedes usar nuestro Simulador de Pensión interactivo bajando a la sección "Simulador" o ingresar a "Mi Cuenta / Zona Privada" en la barra superior para probar el cambio de fondo y aportes voluntarios simulados con Yape o Plin.'
      );
    }

    if (q.includes('donde') || q.includes('ubicacion') || q.includes('direccion') || q.includes('san martin') || q.includes('horario')) {
      return (
        'Nuestra sede institucional se encuentra en Av. Alfredo Mendiola 3450, San Martín de Porres, Lima, Perú. Atendemos de lunes a viernes de 8:30 a.m. a 6:00 p.m. y sábados de 9:00 a.m. a 1:00 p.m., además de nuestra Oficina Virtual 24/7.'
      );
    }

    if (q.includes('reclamo') || q.includes('queja') || q.includes('sbs')) {
      return (
        'VíaFuturo AFP opera bajo la supervisión de la Superintendencia de Banca, Seguros y AFP (SBS). Si deseas registrar una consulta o reclamo, puedes usar el "Libro de Reclamaciones Virtual" ubicado en el pie de página.'
      );
    }

    if (q.includes('asesor') || q.includes('humano') || q.includes('videollamada') || q.includes('contacto')) {
      return (
        'Con gusto te conectamos con un asesor humano. Puedes agendar una videollamada gratuita desde el botón "Agendar videollamada" en la sección Nosotros o llamarnos al (01) 640-9000.'
      );
    }

    if (/^(gracias|muchas gracias|genial|perfecto|listo|ok)\b/.test(q)) {
      return '¡Con mucho gusto! Si tienes otra consulta sobre tu fondo, jubilación o trámites en VíaFuturo AFP, aquí estoy para ayudarte.';
    }

    // 10. Respuesta genérica
    return (
      'Gracias por tu consulta. Como asistente virtual de demostración en VíaFuturo AFP, puedo ayudarte con información sobre:\n\n' +
      '• Multifondos (0, 1, 2 y 3) y Aportes Voluntarios\n' +
      '• Qué hacer si estás próximo a jubilarte\n' +
      '• Trámites de beneficiarios por fallecimiento o pensión por invalidez\n' +
      '• Bono de Reconocimiento y traspasos entre AFP\n\n' +
      '¿Cuál de estos temas te gustaría revisar?'
    );
  }

  /**
   * Función asíncrona principal preparada para integrarse con un backend LLM.
   *
   * @param {string} userMessage - Mensaje actual del usuario.
   * @param {Array<{role: 'user'|'assistant', content: string}>} conversationHistory - Historial en formato estándar LLM.
   * @returns {Promise<string>} Respuesta del asistente.
   */
  async function getAssistantResponse(userMessage, conversationHistory) {
    if (!userMessage || !String(userMessage).trim()) {
      throw new Error('El mensaje no puede estar vacío.');
    }

    // Referencia explícita al historial para mantener compatibilidad con la futura firma de API.
    const safeHistory = Array.isArray(conversationHistory) ? conversationHistory : [];

    /* ========================================================================
     * FUTURA INTEGRACIÓN CON BACKEND + LLM (Etapa 2):
     * Reemplazar el bloque de simulación inferior por una llamada HTTP segura:
     *
     * const response = await fetch('https://tu-backend.com/api/chat', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify({
     *     message: userMessage,
     *     history: safeHistory
     *   })
     * });
     * if (!response.ok) throw new Error('Error de comunicación con el servidor');
     * const data = await response.json();
     * return data.reply;
     * ======================================================================== */

    const delay =
      Math.floor(
        Math.random() * (ASSISTANT_CONFIG.maxDelayMs - ASSISTANT_CONFIG.minDelayMs + 1)
      ) + ASSISTANT_CONFIG.minDelayMs;

    return new Promise((resolve) => {
      setTimeout(() => {
        const reply = buildMockReply(userMessage, safeHistory);
        resolve(reply);
      }, delay);
    });
  }

  global.ViaFuturoAssistantService = {
    config: ASSISTANT_CONFIG,
    getAssistantResponse: getAssistantResponse
  };
})(window);
