const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');

// Modal elements (schedule)
const scheduleOverlay = document.getElementById('scheduleOverlay');
const scheduleCloseBtn = document.getElementById('scheduleClose');
const scheduleCancelBtn = document.getElementById('scheduleCancel');
const scheduleForm = document.getElementById('scheduleForm');

// Modal elements (complaint)
const complaintOverlay = document.getElementById('complaintOverlay');
const complaintCloseBtn = document.getElementById('complaintClose');
const complaintCancelBtn = document.getElementById('complaintCancel');
const complaintForm = document.getElementById('complaintForm');
const complaintPreview = document.getElementById('complaintPreview');
const complaintCopyBtn = document.getElementById('complaintCopy');
const complaintDownloadBtn = document.getElementById('complaintDownload');
const complaintLinks = document.getElementById('complaintLinks');

let isRestoringHistory = false;

// Nationwide distributors (major companies and cooperatives). URLs provided when publicly available.
const DISTRIBUTORS = [
    { id: 'enel', name: 'Enel Distribución (RM)', url: 'https://www.enel.cl/es/clientes/servicios-en-linea/reclamos.html' },
    { id: 'cge', name: 'CGE (zonas norte/centro/sur)', url: 'https://www.cge.cl/servicio-al-cliente/reclamos/' },
    { id: 'chilquinta', name: 'Chilquinta (Valparaíso)', url: 'https://www.chilquinta.cl/servicio-al-cliente/reclamos/' },
    { id: 'saesa', name: 'SAESA (Los Lagos/Los Ríos)', url: 'https://www.saesa.cl/atencion-al-cliente/reclamos' },
    { id: 'frontel', name: 'Frontel (Biobío/Araucanía)', url: 'https://www.frontel.cl/atencion-al-cliente/reclamos' },
    { id: 'edelaysen', name: 'Edelaysen (Aysén)', url: 'https://www.edelaysen.cl/atencion-al-cliente/reclamos' },
    { id: 'edelmag', name: 'Edelmag (Magallanes)', url: 'https://www.edelmag.cl/atencion-al-cliente/reclamos' },
    // Cooperativas y otras distribuidoras locales (URL general o a través de SEC)
    { id: 'copelec', name: 'Copelec (Ñuble)', url: 'https://www.copelec.cl/' },
    { id: 'coopelan', name: 'Cooperativa Eléctrica Los Ángeles (COOPELAN)', url: 'https://www.coopelan.cl/' },
    { id: 'paillaco', name: 'Cooperativa Eléctrica Paillaco', url: null },
    { id: 'copelecpeumo', name: 'Cooperativa Eléctrica de Peumo', url: null },
    { id: 'sanpedro', name: 'Cooperativa Eléctrica San Pedro', url: null },
    { id: 'codiner', name: 'CODINER', url: null },
    { id: 'luzandina', name: 'Luz Andina', url: null },
    { id: 'luzparral', name: 'Luz Parral', url: null },
    { id: 'elecda', name: 'ELECDA', url: null },
    { id: 'emelca', name: 'EMELCA', url: null },
    { id: 'arauco', name: 'Eléctrica Arauco', url: null },
    { id: 'litoral', name: 'Eléctrica Litoral', url: null },
    { id: 'coquimbo', name: 'Distribuidora Coquimbo', url: null },
];

// Authoritative resources
const LINKS_INFO = {
    sernac: 'https://www.sernac.cl/portal/604/w3-channel.html',
    sec: 'https://www.sec.cl/',
    sec_normativa: 'https://www.sec.cl/normativa/',
    minenergia_consumidores: 'https://www.minenergia.cl/temas/consumidores/',
    minenergia: 'https://www.minenergia.cl/'
};

function populateDistributors() {
    const select = document.getElementById('company');
    if (!select || select.dataset.populated === 'true') return;
    // Keep existing first option (Selecciona...)
    DISTRIBUTORS.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = d.name;
        select.appendChild(opt);
    });
    select.dataset.populated = 'true';
}

// Respuestas específicas para acciones rápidas
const quickResponses = {
    "¿Cómo reclamar mi cuenta de luz?": "Abriré el asistente de reclamos. Completa los datos y te generaré una carta formal para enviar a tu empresa, además de los enlaces para ingresar el reclamo online y, si es necesario, escalar a SERNAC y SEC.",
    
    "Subsidios disponibles": "El Estado ofrece varios subsidios para reducir tu cuenta de luz:\n\n💰 Subsidio Eléctrico (SE): hasta 15 kWh gratis mensual para familias vulnerables\n🏠 Tarifa de Protección al Cliente Final: para consumos bajo 200 kWh\n⚡ Subsidio para calefacción: descuentos en consumo invernal\n\nPara postular necesitas estar en el Registro Social de Hogares. ¿Te ayudo con los requisitos específicos?",
    
    "Paneles solares": "Los paneles solares pueden reducir tu cuenta hasta un 90%:\n\n☀️ Sistema residencial: entre $2-4 millones instalado\n📊 Retorno de inversión: 5-7 años promedio\n🔌 Inyección a la red: vende excedentes a la empresa eléctrica\n📋 Ley de Generación Distribuida: te protege legalmente\n\n¿Quieres que te conecte con proveedores certificados en tu zona?",
    
    "Mis derechos como consumidor": "Como consumidor eléctrico en Chile tienes derecho a:\n\n✅ Suministro continuo y de calidad\n📄 Información clara en tu boleta y contratos\n⏰ Plazos máximos para reparaciones (24-48 horas)\n💸 Compensación por interrupciones prolongadas\n🛡️ No corte por deudas menores a 3 UF o sin previo aviso\n📞 Atención gratuita de reclamos\n\n¿Tienes algún problema específico con tu empresa eléctrica?",
    
    "Programar consulta gratuita": "Excelente, abriré el formulario para agendar tu consulta gratuita. Completa tus datos y te contactaremos en 24 horas.",
    
    "Tips ahorro energético": "Aquí tienes consejos prácticos para reducir tu consumo:\n\n💡 Iluminación: cambia a LED (90% menos consumo)\n🌡️ Calefacción: usa termostato, sella ventanas\n❄️ Refrigerador: mantén temperatura 3-5°C, no sobrecargues\n👕 Lavadora: usa agua fría, carga completa\n📺 Electrónicos: desconecta en stand-by\n⏰ Horarios: usa electrodomésticos en horario valle (23:00-07:00)\n\n¿Quieres tips específicos para algún electrodoméstico?"
};

// Auto-resize del textarea
chatInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 100) + 'px';
    sendButton.disabled = this.value.trim() === '';
});

// Enviar mensaje con Enter (Shift+Enter para nueva línea)
chatInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

function sendMessage() {
    const message = chatInput.value.trim();
    if (message === '') return;

    addMessage(message, 'user');
    chatInput.value = '';
    chatInput.style.height = 'auto';
    sendButton.disabled = true;

    showTypingIndicator();

    setTimeout(() => {
        hideTypingIndicator();
        const response = getAssistantResponse(message);
        addMessage(response, 'assistant');

        const m = message.toLowerCase();
        if (m.includes('reclamo') || m.includes('reclamación') || m.includes('sernac') || m.includes('cobro') || m.includes('enel') || m.includes('cge') || m.includes('chilquinta') || m.includes('saesa') || m.includes('frontel')) {
            openComplaintModal();
        }
        if (m.includes('programar consulta') || m.includes('agendar consulta') || m.includes('consulta gratuita')) {
            openScheduleModal();
        }
    }, 1000 + Math.random() * 1200);
}

function sendQuickMessage(message) {
    addMessage(message, 'user');
    showTypingIndicator();
    
    setTimeout(() => {
        hideTypingIndicator();
        const response = quickResponses[message] || getAssistantResponse(message);
        addMessage(response, 'assistant');

        if (message === '¿Cómo reclamar mi cuenta de luz?') openComplaintModal();
        if (message === 'Programar consulta gratuita') openScheduleModal();
    }, 700 + Math.random() * 900);
}

function addMessage(content, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content; // sanitize

    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    const time = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    timeDiv.textContent = time;

    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(timeDiv);

    chatMessages.insertBefore(messageDiv, typingIndicator);
    scrollToBottom();

    if (!isRestoringHistory) saveHistoryEntry({ sender, content, time });
}

function showTypingIndicator() {
    typingIndicator.style.display = 'flex';
    chatInput.disabled = true;
    sendButton.disabled = true;
    scrollToBottom();
}

function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
    chatInput.disabled = false;
}

function getAssistantResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    if (message.includes('hola') || message.includes('saludo')) {
        return "¡Hola! Soy tu asesor en ahorro energético y derechos del consumidor. Si tienes un problema con tu cuenta de luz, puedo guiarte y generar tu carta de reclamo.";
    }
    
    if (message.includes('enel') || message.includes('cge') || message.includes('chilquinta') || message.includes('saesa') || message.includes('frontel')) {
        return "Entendido. Puedo ayudarte a ingresar un reclamo formal a tu distribuidora y, si es necesario, a escalar a SERNAC y SEC. Abriré el asistente para completar los datos.";
    }
    
    if (message.includes('reclamo') || message.includes('sernac') || message.includes('cobro')) {
        return "Para cobros excesivos o problemas de facturación, es clave dejar constancia con una carta clara y respaldos. Te abriré el asistente para generarla al instante.";
    }

    if (message.includes('derecho') || message.includes('reclam') || message.includes('sec')) {
        return "Puedes reclamar ante la empresa y, si no tienes respuesta satisfactoria, ante SERNAC (consumo) o SEC (aspectos técnicos). Uso el asistente para generar tu carta y te doy los enlaces oficiales.";
    }

    if (message.includes('subsidio') || (message.includes('ayuda') && message.includes('estado'))) {
        return "El Estado ofrece subsidios eléctricos y beneficios complementarios. Puedo evaluar tu caso y derivarte a los formularios de postulación.";
    }

    const projectResponses = [
        "Puedo orientarte paso a paso. Si es sobre reclamos, usaré el asistente para generar tu carta formal y los enlaces de envío.",
        "Tengo recomendaciones específicas para tu caso. Dime si se trata de cobros, medidor, o cortes y abrimos el asistente de reclamos.",
        "Listo para ayudarte con ahorro energético y defensa del consumidor. Si quieres, generamos ahora tu carta de reclamo."
    ];
    return projectResponses[Math.floor(Math.random() * projectResponses.length)];
}

function scrollToBottom() {
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 50);
}

// Persistencia de chat
function getHistory() { try { return JSON.parse(localStorage.getItem('chatHistory') || '[]'); } catch { return []; } }
function saveHistoryEntry(entry) {
    const history = getHistory();
    history.push(entry);
    localStorage.setItem('chatHistory', JSON.stringify(history.slice(-200)));
}
function restoreHistory() {
    const history = getHistory();
    if (!history.length) return false;
    isRestoringHistory = true;
    history.forEach(m => addMessage(m.content, m.sender));
    isRestoringHistory = false;
    return true;
}

// Schedule modal helpers
function openScheduleModal() {
    scheduleOverlay.classList.add('active');
    scheduleOverlay.setAttribute('aria-hidden', 'false');
    const nameInput = document.getElementById('name');
    if (nameInput) nameInput.focus();
}
function closeScheduleModal() {
    scheduleOverlay.classList.remove('active');
    scheduleOverlay.setAttribute('aria-hidden', 'true');
}

function setFieldError(formEl, field, message) {
    const err = formEl.querySelector(`.error-message[data-error-for="${field.id}"]`);
    if (err) err.textContent = message || '';
}

function validateScheduleForm() {
    let valid = true;
    const name = scheduleForm.name;
    const email = scheduleForm.email;
    const phone = scheduleForm.phone;
    const comuna = scheduleForm.comuna;
    [name, email, phone, comuna].forEach(f => setFieldError(scheduleForm, f, ''));

    if (!name.value.trim()) { setFieldError(scheduleForm, name, 'Ingresa tu nombre'); valid = false; }
    const emailVal = email.value.trim();
    if (!emailVal) { setFieldError(scheduleForm, email, 'Ingresa tu email'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) { setFieldError(scheduleForm, email, 'Email inválido'); valid = false; }
    const phoneVal = phone.value.trim();
    if (!/^[0-9+\-\s]{6,}$/.test(phoneVal)) { setFieldError(scheduleForm, phone, 'Teléfono inválido'); valid = false; }
    if (!comuna.value.trim()) { setFieldError(scheduleForm, comuna, 'Ingresa tu comuna'); valid = false; }
    return valid;
}

function saveAppointment(data) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('appointments') || '[]'); } catch {}
    list.push(data);
    localStorage.setItem('appointments', JSON.stringify(list));
}

// Complaint modal helpers
function openComplaintModal() {
    populateDistributors();
    complaintOverlay.classList.add('active');
    complaintOverlay.setAttribute('aria-hidden', 'false');
    (document.getElementById('company') || {}).focus?.();
    updateComplaintLinks();
}
function closeComplaintModal() {
    complaintOverlay.classList.remove('active');
    complaintOverlay.setAttribute('aria-hidden', 'true');
}

function updateComplaintLinks() {
    const companyId = (complaintForm.company?.value || '').toLowerCase();
    const d = DISTRIBUTORS.find(x => x.id === companyId);
    const companyLink = d?.url ? `<a href="${d.url}" target="_blank">Reclamo en ${d.name}</a>` : 'Selecciona una empresa para ver su enlace de reclamos.';
    complaintLinks.innerHTML = `${companyLink} | <a href="${LINKS_INFO.sernac}" target="_blank">SERNAC (consumo)</a> | <a href="${LINKS_INFO.sec}" target="_blank">SEC (técnico)</a> | <a href="${LINKS_INFO.minenergia_consumidores}" target="_blank">Ministerio de Energía</a>`;
}

function validateComplaintForm() {
    let valid = true;
    const fields = ['company','holder','rut','address','comuna2','email2','phone2','reason','description'];
    fields.forEach(id => setFieldError(complaintForm, complaintForm[id], ''));

    if (!complaintForm.company.value) { setFieldError(complaintForm, complaintForm.company, 'Selecciona la empresa'); valid = false; }
    if (!complaintForm.holder.value.trim()) { setFieldError(complaintForm, complaintForm.holder, 'Ingresa el titular'); valid = false; }
    if (!/^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/.test(complaintForm.rut.value.trim())) { setFieldError(complaintForm, complaintForm.rut, 'RUT inválido (formato 11.111.111-1)'); valid = false; }
    if (!complaintForm.address.value.trim()) { setFieldError(complaintForm, complaintForm.address, 'Ingresa la dirección'); valid = false; }
    if (!complaintForm.comuna2.value.trim()) { setFieldError(complaintForm, complaintForm.comuna2, 'Ingresa la comuna'); valid = false; }
    const emailVal = complaintForm.email2.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) { setFieldError(complaintForm, complaintForm.email2, 'Email inválido'); valid = false; }
    const phoneVal = complaintForm.phone2.value.trim();
    if (!/^[0-9+\-\s]{6,}$/.test(phoneVal)) { setFieldError(complaintForm, complaintForm.phone2, 'Teléfono inválido'); valid = false; }
    if (!complaintForm.reason.value) { setFieldError(complaintForm, complaintForm.reason, 'Selecciona un motivo'); valid = false; }
    if (!complaintForm.description.value.trim()) { setFieldError(complaintForm, complaintForm.description, 'Describe el problema'); valid = false; }

    return valid;
}

function buildComplaintLetter() {
    const companyId = complaintForm.company.value;
    const companyName = (DISTRIBUTORS.find(d => d.id === companyId)?.name) || companyId || 'Distribuidora';

    const reasonLabel = {
        cobro_excesivo: 'Cobro excesivo / error de facturación',
        lectura_estimada: 'Lectura estimada incorrecta',
        medidor: 'Mal funcionamiento del medidor',
        cortes: 'Cortes reiterados / mala calidad del servicio',
        otro: 'Otro'
    }[complaintForm.reason.value];

    const today = new Date().toLocaleDateString('es-CL');

    const amount = complaintForm.amount.value ? Intl.NumberFormat('es-CL', { style:'currency', currency:'CLP' }).format(complaintForm.amount.value) : '—';
    const billDate = complaintForm.billDate.value ? new Date(complaintForm.billDate.value).toLocaleDateString('es-CL') : '—';

    return `A: ${companyName}\nAsunto: Reclamo por ${reasonLabel}\nFecha: ${today}\n\nYo, ${complaintForm.holder.value} (RUT ${complaintForm.rut.value}), titular del suministro en ${complaintForm.address.value}, comuna de ${complaintForm.comuna2.value}, vengo a presentar reclamo formal por: ${reasonLabel}.\n\nDescripción: ${complaintForm.description.value}\n\nFecha de boleta/cobro: ${billDate}\nMonto cuestionado: ${amount}\nNúmero de cliente/servicio: ${complaintForm.clientNumber.value || '—'}\n\nSolicito:\n1) Revisión y recálculo sin costo.\n2) Devolución/nota de crédito por los montos cobrados en exceso (si procede).\n3) Plan de pago sin intereses mientras se resuelve (si aplica).\n4) Revisión técnica del medidor/instalación en caso de corresponder.\n\nAdjunto respaldo${complaintForm.evidence.checked ? '' : ' (de ser requerido)'}: boletas, fotos, correos y demás antecedentes.\n\nDatos de contacto: ${complaintForm.email2.value} / ${complaintForm.phone2.value}\n\nEn caso de no obtener respuesta adecuada en el plazo legal, escalaré el reclamo ante SERNAC y la SEC según corresponda.\n\nAtentamente,\n${complaintForm.holder.value}\n${complaintForm.email2.value} | ${complaintForm.phone2.value}`;
}

function updateComplaintPreview() {
    complaintPreview.textContent = buildComplaintLetter();
}

function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    sendButton.disabled = true;
    sendButton.style.opacity = '0.5';

    // Ensure distributors are populated
    populateDistributors();

    // Schedule modal
    if (scheduleCloseBtn) scheduleCloseBtn.addEventListener('click', closeScheduleModal);
    if (scheduleCancelBtn) scheduleCancelBtn.addEventListener('click', closeScheduleModal);
    if (scheduleOverlay) scheduleOverlay.addEventListener('click', (e) => { if (e.target === scheduleOverlay) closeScheduleModal(); });

    // Complaint modal
    if (complaintCloseBtn) complaintCloseBtn.addEventListener('click', closeComplaintModal);
    if (complaintCancelBtn) complaintCancelBtn.addEventListener('click', closeComplaintModal);
    if (complaintOverlay) complaintOverlay.addEventListener('click', (e) => { if (e.target === complaintOverlay) closeComplaintModal(); });
    if (complaintForm) {
        ['company','holder','rut','clientNumber','address','comuna2','email2','phone2','billDate','amount','reason','description','evidence']
            .forEach(id => complaintForm[id]?.addEventListener('input', () => { updateComplaintPreview(); updateComplaintLinks(); }));
        complaintForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validateComplaintForm()) return;
            updateComplaintPreview();
            addMessage('Tu carta de reclamo ha sido generada. Usa Copiar o Descargar y entra al enlace de la empresa. Si no hay respuesta satisfactoria en 15 días hábiles, escala a SERNAC/SEC.', 'assistant');
        });
    }

    if (complaintCopyBtn) complaintCopyBtn.addEventListener('click', async () => {
        const text = buildComplaintLetter();
        try { await navigator.clipboard.writeText(text); addMessage('Carta copiada al portapapeles.', 'assistant'); } catch { addMessage('No se pudo copiar automáticamente. Selecciona el texto y copia manualmente.', 'assistant'); }
    });
    if (complaintDownloadBtn) complaintDownloadBtn.addEventListener('click', () => {
        const file = `reclamo-electrico-${new Date().toISOString().slice(0,10)}.txt`;
        downloadText(file, buildComplaintLetter());
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (scheduleOverlay?.classList.contains('active')) closeScheduleModal();
            if (complaintOverlay?.classList.contains('active')) closeComplaintModal();
        }
    });

    const hadHistory = restoreHistory();
    if (!hadHistory) {
        setTimeout(() => {
            showTypingIndicator();
            setTimeout(() => {
                hideTypingIndicator();
                addMessage('He revisado las últimas alzas en las tarifas eléctricas y tengo información actualizada sobre subsidios y opciones de ahorro. ¿Te preocupa el alto costo de tu cuenta de luz?', 'assistant');
                chatInput.focus();
                chatInput.disabled = false;
            }, 1600);
        }, 1400);
    } else {
        chatInput.focus();
        chatInput.disabled = false;
    }

    console.log('🤖 Asistente EcoAhorro Chile cargado correctamente');
});