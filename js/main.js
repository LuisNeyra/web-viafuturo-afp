/**
 * VíaFuturo AFP — Lógica Principal de la Plataforma
 * Todas las operaciones se ejecutan localmente en el navegador como demostración interactiva.
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. Utilidades: Toast y Modales
     ========================================================================== */
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type ? 'toast--' + type : ''}`;
    toast.setAttribute('role', 'status');

    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4500);
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-open-modal');
      openModal(targetId);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeModal(backdrop);
      }
    });
    const closeBtn = backdrop.querySelector('[data-close-modal]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(backdrop));
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.is-open').forEach(closeModal);
    }
  });

  /* ==========================================================================
     2. Menú Móvil y Perfiles de Navegación
     ========================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.profile-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.profile-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
    });
  });

  /* ==========================================================================
     3. Filtro de Multifondos, Productos y Servicios
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const productCards = document.querySelectorAll('.product-card[data-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      productCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  // Botones "Simular este fondo" en las tarjetas
  const simFundSelect = document.getElementById('sim-fund');
  document.querySelectorAll('[data-select-fund]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fund = btn.getAttribute('data-select-fund');
      if (simFundSelect) {
        simFundSelect.value = fund;
        calculateSimulation();
        document.getElementById('simulador').scrollIntoView({ behavior: 'smooth' });
        showToast(`Fondo ${fund} seleccionado en el simulador.`, 'success');
      }
    });
  });

  // Botón "Ver detalle" en tarjetas
  const productDetailTitle = document.getElementById('product-detail-title');
  const productDetailBody = document.getElementById('product-detail-body');
  const PRODUCT_DETAILS = {
    fondo0: {
      title: 'Fondo 0 — Protección de Capital',
      desc: 'Diseñado para afiliados mayores de 60 años o próximos a jubilarse que priorizan estabilidad absoluta frente a fluctuaciones de mercado.',
      details: [
        'Inversión 100% en instrumentos de renta fija de muy corto plazo y alta liquidez.',
        'Rentabilidad anual estimada referencial: 4.9% anual.',
        'Comisión mixta referencial: 0.00% sobre flujo + 0.78% anual sobre saldo.'
      ]
    },
    fondo1: {
      title: 'Fondo 1 — Preservación de Capital',
      desc: 'Ideal para afiliados a pocos años de su jubilación o con perfil conservador que buscan rendimiento estable con bajo riesgo.',
      details: [
        'Hasta 90% en renta fija soberana y corporativa grado de inversión; hasta 10% en renta variable.',
        'Rentabilidad histórica referencial: 6.4% anual.',
        'Cambio de fondo gratuito en línea desde Zona Privada.'
      ]
    },
    fondo2: {
      title: 'Fondo 2 — Balanceado / Mixto',
      desc: 'El fondo más elegido del Perú: combina crecimiento a mediano plazo con control de volatilidad.',
      details: [
        'Hasta 45% en renta variable global y local; 55% en renta fija diversificada.',
        'Rentabilidad histórica referencial: 8.45% anual.',
        'Recomendado para trabajadores entre 30 y 55 años.'
      ]
    },
    fondo3: {
      title: 'Fondo 3 — Apreciación de Capital',
      desc: 'Orientado a jóvenes profesionales con horizonte de largo plazo que buscan maximizar su pensión futura.',
      details: [
        'Hasta 80% en renta variable internacional y local de alto potencial.',
        'Rentabilidad histórica referencial: 10.2% anual.',
        'Mayor horizonte permite absorber ciclos del mercado.'
      ]
    },
    voluntario: {
      title: 'Aportes Voluntarios (Con y Sin Fin Previsional)',
      desc: 'Haz crecer tus metas personales o adelanta tu jubilación invirtiendo en los mismos portafolios institucionales de la AFP.',
      details: [
        'Aportes Sin Fin Previsional: liquidez con retiros programados en línea sin monto mínimo.',
        'Aportes Con Fin Previsional: incrementan directamente tu fondo de jubilación.',
        'Recarga al instante desde Zona Privada con Yape, Plin o tarjeta.'
      ]
    },
    seguros: {
      title: 'Seguro de Invalidez, Sobrevivencia y Gastos de Sepelio',
      desc: 'Respaldo integral para ti y tu familia frente a imprevistos médicos o fallecimiento.',
      details: [
        'Cobertura del SIS regulada por licitación SBS.',
        'Pensión de invalidez previa evaluación médica ante COMAFP.',
        'Pensión de sobrevivencia para cónyuge, hijos o padres dependientes.'
      ]
    }
  };

  document.querySelectorAll('[data-product-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-product-detail');
      const info = PRODUCT_DETAILS[key];
      if (!info || !productDetailTitle || !productDetailBody) return;

      productDetailTitle.textContent = info.title;
      productDetailBody.innerHTML = '';

      const p = document.createElement('p');
      p.textContent = info.desc;
      p.style.marginBottom = '14px';
      productDetailBody.appendChild(p);

      const ul = document.createElement('ul');
      ul.className = 'product-card__list';
      info.details.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = '• ' + item;
        ul.appendChild(li);
      });
      productDetailBody.appendChild(ul);
      openModal('modal-product');
    });
  });

  /* ==========================================================================
     4. Simulador de Pensión Interactivo
     ========================================================================== */
  const simForm = document.getElementById('simulator-form');
  const simAge = document.getElementById('sim-age');
  const simRetireAge = document.getElementById('sim-retire-age');
  const simSalary = document.getElementById('sim-salary');
  const simBalance = document.getElementById('sim-balance');
  const simVoluntary = document.getElementById('sim-voluntary');

  const outPension = document.getElementById('sim-out-pension');
  const outFund = document.getElementById('sim-out-fund');
  const outYears = document.getElementById('sim-out-years');
  const outBarContrib = document.getElementById('sim-bar-contrib');
  const outBarGain = document.getElementById('sim-bar-gain');
  const outPctContrib = document.getElementById('sim-pct-contrib');
  const outPctGain = document.getElementById('sim-pct-gain');

  const FUND_RATES = {
    '0': 0.049,
    '1': 0.064,
    '2': 0.0845,
    '3': 0.102
  };

  function formatPEN(amount) {
    return 'S/ ' + Math.round(amount).toLocaleString('es-PE');
  }

  function setFieldError(inputEl, hasError) {
    if (!inputEl) return;
    const field = inputEl.closest('.field');
    if (field) {
      field.classList.toggle('has-error', hasError);
    }
  }

  function calculateSimulation() {
    if (!simForm) return;
    const age = Number(simAge.value);
    const retireAge = Number(simRetireAge.value);
    const salary = Number(simSalary.value);
    const balance = Number(simBalance.value);
    const voluntary = Number(simVoluntary.value || 0);
    const fundKey = simFundSelect.value;

    let valid = true;
    if (isNaN(age) || age < 18 || age > 64) {
      setFieldError(simAge, true);
      valid = false;
    } else {
      setFieldError(simAge, false);
    }

    if (isNaN(retireAge) || retireAge <= age || retireAge > 75) {
      setFieldError(simRetireAge, true);
      valid = false;
    } else {
      setFieldError(simRetireAge, false);
    }

    if (isNaN(salary) || salary < 1025) {
      setFieldError(simSalary, true);
      valid = false;
    } else {
      setFieldError(simSalary, false);
    }

    if (isNaN(balance) || balance < 0) {
      setFieldError(simBalance, true);
      valid = false;
    } else {
      setFieldError(simBalance, false);
    }

    if (!valid) return;

    const years = retireAge - age;
    const months = years * 12;
    const annualRate = FUND_RATES[fundKey] || 0.0845;
    const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;

    // Aporte obligatorio a la CIC (10% de la remuneración bruta) + aporte voluntario
    const monthlyContribution = salary * 0.1 + Math.max(0, voluntary);

    const fvBalance = balance * Math.pow(1 + monthlyRate, months);
    const fvContribs =
      monthlyContribution * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

    const totalFund = fvBalance + fvContribs;
    const totalContributed = balance + monthlyContribution * months;
    const totalGain = Math.max(0, totalFund - totalContributed);

    // Estimación referencial de pensión mensual (factor actuarial ~ 210 meses / 17.5 años)
    const estimatedMonthlyPension = totalFund / 210;

    const contribPct = totalFund > 0 ? Math.round((totalContributed / totalFund) * 100) : 50;
    const gainPct = 100 - contribPct;

    outPension.textContent = formatPEN(estimatedMonthlyPension) + ' / mes';
    outFund.textContent = formatPEN(totalFund);
    outYears.textContent = `${years} años`;
    outBarContrib.style.width = `${contribPct}%`;
    outBarGain.style.width = `${gainPct}%`;
    outPctContrib.textContent = `Aportes: ${contribPct}%`;
    outPctGain.textContent = `Rentabilidad: ${gainPct}%`;
  }

  if (simForm) {
    simForm.addEventListener('submit', (event) => {
      event.preventDefault();
      calculateSimulation();
      showToast('Proyección actualizada con éxito (cálculo referencial).', 'success');
    });

    [simAge, simRetireAge, simSalary, simBalance, simVoluntary, simFundSelect].forEach((el) => {
      if (el) el.addEventListener('input', calculateSimulation);
    });

    calculateSimulation();
  }

  /* ==========================================================================
     5. Comparador de Rentabilidad Histórica (Datos Referenciales SBS)
     ========================================================================== */
  const SBS_DATA = {
    '1y': [
      { fondo: 'Fondo 0 — Protección', viafuturo: '5.10%', mercado: '4.65%', diff: '+0.45%' },
      { fondo: 'Fondo 1 — Conservador', viafuturo: '6.85%', mercado: '6.10%', diff: '+0.75%' },
      { fondo: 'Fondo 2 — Mixto', viafuturo: '9.20%', mercado: '8.30%', diff: '+0.90%' },
      { fondo: 'Fondo 3 — Crecimiento', viafuturo: '11.40%', mercado: '10.15%', diff: '+1.25%' }
    ],
    '3y': [
      { fondo: 'Fondo 0 — Protección', viafuturo: '4.95%', mercado: '4.50%', diff: '+0.45%' },
      { fondo: 'Fondo 1 — Conservador', viafuturo: '6.40%', mercado: '5.85%', diff: '+0.55%' },
      { fondo: 'Fondo 2 — Mixto', viafuturo: '8.45%', mercado: '7.70%', diff: '+0.75%' },
      { fondo: 'Fondo 3 — Crecimiento', viafuturo: '10.20%', mercado: '9.25%', diff: '+0.95%' }
    ],
    '5y': [
      { fondo: 'Fondo 0 — Protección', viafuturo: '4.80%', mercado: '4.40%', diff: '+0.40%' },
      { fondo: 'Fondo 1 — Conservador', viafuturo: '6.25%', mercado: '5.70%', diff: '+0.55%' },
      { fondo: 'Fondo 2 — Mixto', viafuturo: '8.60%', mercado: '7.85%', diff: '+0.75%' },
      { fondo: 'Fondo 3 — Crecimiento', viafuturo: '10.85%', mercado: '9.70%', diff: '+1.15%' }
    ]
  };

  const sbsTableBody = document.getElementById('sbs-table-body');
  const sbsPeriodBtns = document.querySelectorAll('[data-sbs-period]');

  function renderSbsTable(period) {
    if (!sbsTableBody) return;
    const rows = SBS_DATA[period] || SBS_DATA['3y'];
    sbsTableBody.innerHTML = '';

    rows.forEach((row) => {
      const tr = document.createElement('tr');

      const tdFondo = document.createElement('td');
      tdFondo.textContent = row.fondo;
      tdFondo.style.fontWeight = '700';

      const tdVf = document.createElement('td');
      tdVf.textContent = row.viafuturo;
      tdVf.className = 'sbs-highlight';

      const tdMkt = document.createElement('td');
      tdMkt.textContent = row.mercado;

      const tdDiff = document.createElement('td');
      tdDiff.textContent = row.diff;
      tdDiff.className = 'sbs-highlight';

      tr.appendChild(tdFondo);
      tr.appendChild(tdVf);
      tr.appendChild(tdMkt);
      tr.appendChild(tdDiff);
      sbsTableBody.appendChild(tr);
    });
  }

  sbsPeriodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sbsPeriodBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderSbsTable(btn.getAttribute('data-sbs-period'));
    });
  });

  renderSbsTable('3y');

  /* ==========================================================================
     6. Preguntas Frecuentes (Buscador + Acordeón)
     ========================================================================== */
  const faqSearch = document.getElementById('faq-search-input');
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    if (!trigger || !content) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      content.style.maxHeight = isOpen ? content.scrollHeight + 'px' : null;
    });
  });

  if (faqSearch) {
    faqSearch.addEventListener('input', () => {
      const term = faqSearch.value.trim().toLowerCase();
      faqItems.forEach((item) => {
        const text = item.textContent.toLowerCase();
        item.classList.toggle('is-hidden', Boolean(term) && !text.includes(term));
      });
    });
  }

  /* ==========================================================================
     7. Zona Privada / Mi Cuenta (Interacciones Simuladas)
     ========================================================================== */
  document.querySelectorAll('.private-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-private-tab');
      document.querySelectorAll('.private-tab').forEach((t) => t.classList.remove('is-active'));
      document.querySelectorAll('.private-pane').forEach((p) => p.classList.remove('is-active'));
      tab.classList.add('is-active');
      const pane = document.getElementById(target);
      if (pane) pane.classList.add('is-active');
    });
  });

  const privateBalanceEl = document.getElementById('private-balance');
  const privateCurrentFundEl = document.getElementById('private-current-fund');
  let demoBalance = 68450;

  const btnSwitchFund = document.getElementById('btn-switch-fund');
  if (btnSwitchFund) {
    btnSwitchFund.addEventListener('click', () => {
      const selected = document.getElementById('private-fund-select').value;
      if (privateCurrentFundEl) {
        privateCurrentFundEl.textContent = `Fondo ${selected}`;
      }
      showToast(`Solicitud simulada: Cambio a Fondo ${selected} registrado (demostración).`, 'success');
    });
  }

  const voluntaryForm = document.getElementById('voluntary-deposit-form');
  if (voluntaryForm) {
    voluntaryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(document.getElementById('voluntary-amount').value);
      const method = document.getElementById('voluntary-method').value;
      if (isNaN(amount) || amount < 10) {
        showToast('Ingresa un monto mínimo de S/ 10 para el aporte simulado.', 'error');
        return;
      }
      demoBalance += amount;
      if (privateBalanceEl) {
        privateBalanceEl.textContent = formatPEN(demoBalance);
      }
      showToast(
        `Aporte simulado de ${formatPEN(amount)} vía ${method} registrado en tu cuenta demo.`,
        'success'
      );
      voluntaryForm.reset();
    });
  }

  const btnDownloadStatement = document.getElementById('btn-download-statement');
  if (btnDownloadStatement) {
    btnDownloadStatement.addEventListener('click', () => {
      showToast('Estado de cuenta referencial generado en modo demostración.', 'success');
    });
  }

  /* ==========================================================================
     8. Formularios Simulados (Afiliación/Traspaso, AFPnet, Videollamada, Reclamo)
     ========================================================================== */
  function isFieldValueValid(input, val) {
    if (input.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
    if (input.id === 'onb-dni') return /^\d{8}$/.test(val);
    if (input.id === 'afpnet-ruc') return /^(10|15|17|20)\d{9}$/.test(val);
    if (input.type === 'date') return new Date(val + 'T00:00:00') >= new Date(new Date().toDateString());
    if (input.id === 'onb-name' || input.id === 'vc-name' || input.id === 'rec-name') return val.length >= 3;
    if (input.id === 'rec-detail') return val.length >= 10;
    return true;
  }

  function attachDemoForm(formId, successMessage, modalToClose) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;

      form.querySelectorAll('[required]').forEach((input) => {
        const val = String(input.value || '').trim();
        const invalid = !val || !isFieldValueValid(input, val);
        setFieldError(input, invalid);
        if (invalid) isValid = false;
      });

      if (!isValid) {
        showToast('Por favor, completa los campos obligatorios.', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Procesando...';
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
        form.reset();
        if (modalToClose) {
          closeModal(document.getElementById(modalToClose));
        }
        showToast(successMessage, 'success');
      }, 750);
    });
  }

  attachDemoForm(
    'onboarding-form',
    'Solicitud simulada registrada. Validación biométrica completada en modo demostración.',
    'modal-onboarding'
  );

  attachDemoForm(
    'afpnet-form',
    'Consulta AFPnet simulada procesada: Planilla al día — Certificado de No Adeudo disponible.',
    'modal-afpnet'
  );

  attachDemoForm(
    'videocall-form',
    'Videollamada de asesoría agendada (simulación). Recibirás el enlace referencial por correo.',
    'modal-videocall'
  );

  attachDemoForm(
    'reclamo-form',
    'Hoja de reclamación simulada registrada con código VF-2026-00418.',
    'modal-reclamo'
  );

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
})();
