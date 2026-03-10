(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.sticky-top').css('top', '0px');
        } else {
            $('.sticky-top').css('top', '-100px');
        }
    });
    
    
    // Dropdown on mouse hover
    const $dropdown = $(".dropdown");
    const $dropdownToggle = $(".dropdown-toggle");
    const $dropdownMenu = $(".dropdown-menu");
    const showClass = "show";
    
    $(window).on("load resize", function() {
        if (this.matchMedia("(min-width: 992px)").matches) {
            $dropdown.hover(
            function() {
                const $this = $(this);
                $this.addClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "true");
                $this.find($dropdownMenu).addClass(showClass);
            },
            function() {
                const $this = $(this);
                $this.removeClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "false");
                $this.find($dropdownMenu).removeClass(showClass);
            }
            );
        } else {
            $dropdown.off("mouseenter mouseleave");
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Date and time picker
    $('.date').datetimepicker({
        format: 'L'
    });
    $('.time').datetimepicker({
        format: 'LT'
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        center: true,
        margin: 25,
        dots: true,
        loop: true,
        nav : false,
        responsive: {
            0:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });


    // Inicializa TODOS os carrosséis de parceiros
    const partnerCarousels = document.querySelectorAll('.partners-carousel .carousel');
    partnerCarousels.forEach(function(carousel) {
        new bootstrap.Carousel(carousel, {
            interval: 4000,
            pause: 'hover',
            wrap: true
        });
    });


    /* =================================================================== */
    /* --- LÓGICA PARA O FORMULÁRIO DE CONTATO E SELETOR DE DEPARTAMENTO --- */
    /* =================================================================== */
    // O $(function() { ... }) é uma forma curta de $(document).ready(function() { ... })
    // Ele garante que o código só rode depois que a página inteira for carregada.
    $(function() {
        var form = $('#contactForm');

        if (form.length > 0) {
            var formMessages = $('#form-messages');

            $(form).submit(function(event) {
                event.preventDefault();
                var formData = $(form).serialize();

                $.ajax({
                    type: 'POST',
                    url: $(form).attr('action'),
                    data: formData
                })
                .done(function(response) {
                    $(formMessages).removeClass('alert-danger').addClass('alert alert-success');
                    $(formMessages).text(response.message);
                    form[0].reset();
                })
                .fail(function(data) {
                    $(formMessages).removeClass('alert-success').addClass('alert alert-danger');
                    if (data.responseJSON && data.responseJSON.message) {
                        $(formMessages).text(data.responseJSON.message);
                    } else {
                        $(formMessages).text('Oops! Ocorreu um erro e sua mensagem não pôde ser enviada.');
                    }
                });
            });
        }
    });

    /* =================================================================== */
    /* --        LÓGICA PARA O FORMULÁRIO DE Parceiros SeloForti         --*/
    /* =================================================================== */
const CONFIG = {
    // URL do webhook - verifica se precisa usar versão com CORS
    WEBHOOK_URL: (() => {
        const baseUrl = 'https://script.google.com/macros/s/AKfycbxUvl0vG0iNjn5iqrPIUmC1kKci6MbaTY6KAeTLuuEqqfd1UbFDcBCdpHAA9AUOGw5fIQ/exec';
        
        // Se estiver rodando localmente, pode haver problemas de CORS
        if (window.location.hostname === 'localhost' || 
            window.location.hostname === '127.0.0.1' || 
            window.location.protocol === 'file:') {
            console.log('🏠 Ambiente local detectado - configurando para CORS');
        }
        
        return baseUrl;
    })(),
    FORM_TIMEOUT: 15000,
    DEBUG: true,
    MAX_RETRIES: 2,
    RETRY_DELAY: 2000,
    // Configurações específicas para CORS
    CORS_FALLBACK: true,
    FALLBACK_DELAY: 2000
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando aplicação Selo Forte...');
    initializeForms();
    setupFormValidation();
});

// Initialize forms - Adaptado para o novo HTML
function initializeForms() {
    // Procura por qualquer formulário que contenha os inputs específicos
    const forms = document.querySelectorAll('form');
    
    forms.forEach((form, index) => {
        // Verifica se o formulário tem os campos esperados
        const hasRequiredFields = form.querySelector('input[placeholder*="Nome do Responsável"]') &&
                                 form.querySelector('input[placeholder*="Razão Social"]') &&
                                 form.querySelector('input[placeholder*="E-mail"]') &&
                                 form.querySelector('select') &&
                                 form.querySelector('input[placeholder*="Whatsapp"]');
        
        if (hasRequiredFields) {
            form.id = form.id || `seloforte-form-${index}`;
            form.addEventListener('submit', handleFormSubmit);
            console.log(`✅ Formulário ${form.id} inicializado`);
            
            // Adiciona classes e atributos necessários aos campos
            setupFormFields(form);
        }
    });
}

// Setup form fields - Configura os campos do formulário
function setupFormFields(form) {
    // Configura os campos com nomes apropriados
    const nomeInput = form.querySelector('input[placeholder*="Nome do Responsável"]');
    if (nomeInput) {
        nomeInput.name = 'nome';
        nomeInput.required = true;
    }
    
    const razaoInput = form.querySelector('input[placeholder*="Razão Social"]');
    if (razaoInput) {
        razaoInput.name = 'razaoSocial';
        razaoInput.required = true;
    }
    
    const emailInput = form.querySelector('input[placeholder*="E-mail"]');
    if (emailInput) {
        emailInput.name = 'email';
        emailInput.type = 'email';
        emailInput.required = true;
    }
    
    const whatsappInput = form.querySelector('input[placeholder*="Whatsapp"]');
    if (whatsappInput) {
        whatsappInput.name = 'whatsapp';
        whatsappInput.type = 'tel';
        whatsappInput.required = true;
    }
    
    const tipoSelect = form.querySelector('select');
    if (tipoSelect) {
        tipoSelect.name = 'tipo';
        tipoSelect.required = true;
    }
    
    // Adiciona campo oculto para cidade (se não existir)
    if (!form.querySelector('input[name="cidade"]')) {
        const cidadeInput = document.createElement('input');
        cidadeInput.type = 'hidden';
        cidadeInput.name = 'cidade';
        cidadeInput.value = 'Não informado'; // Valor padrão
        form.appendChild(cidadeInput);
    }
    
    // Cria div para mensagens se não existir
    if (!form.querySelector('.form-message')) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'form-message';
        messageDiv.style.cssText = `
            display: none;
            margin-top: 15px;
            padding: 12px;
            border-radius: 4px;
            font-weight: 500;
            text-align: center;
        `;
        form.appendChild(messageDiv);
    }
}

// Handle form submission - Adaptado para o novo formato
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const messageDiv = form.querySelector('.form-message') || createMessageDiv(form);
    
    console.log('📝 Enviando formulário SeloForte');
    
    // Coleta os dados do formulário
    const formData = getFormData(form);
    console.log('📋 Dados coletados:', formData);
    
    // Valida os dados
    if (!validateFormData(formData)) {
        showMessage(messageDiv, 'Por favor, preencha todos os campos corretamente.', 'error');
        return;
    }
    
    // Mostra estado de carregamento
    setLoadingState(submitBtn, true);
    hideMessage(messageDiv);
    
    // Envia os dados
    const success = await submitToGoogleForms(formData);
    
    // Remove estado de carregamento
    setLoadingState(submitBtn, false);
    
    // Mostra mensagem final
    if (success) {
        showMessage(messageDiv, 
            `✅ Obrigado! Seu cadastro como ${formData.tipo.toLowerCase()} foi enviado com sucesso. Em breve entraremos em contato!`, 
            'success'
        );
        form.reset();
        resetSelectToDefault(form);
    } else {
        showMessage(messageDiv, 
            '❌ Ocorreu um erro ao enviar seus dados. Por favor, verifique sua conexão e tente novamente em alguns instantes.', 
            'error'
        );
    }
}

// Get form data - Adaptado para a nova estrutura
function getFormData(form) {
    const formData = new FormData(form);
    
    // Pega o valor do select e converte para texto
    const tipoSelect = form.querySelector('select[name="tipo"]');
    let tipoTexto = 'Não informado';
    if (tipoSelect && tipoSelect.value && tipoSelect.value !== '0') {
        const selectedOption = tipoSelect.options[tipoSelect.selectedIndex];
        tipoTexto = selectedOption.text;
    }
    
    const data = {
        tipo: tipoTexto,
        responsavel: formData.get('nome')?.trim() || '',
        razaoSocial: formData.get('razaoSocial')?.trim() || '',
        cidade: formData.get('cidade')?.trim() || 'Não informado',
        email: formData.get('email')?.trim().toLowerCase() || '',
        whatsapp: formatPhoneNumber(formData.get('whatsapp')?.trim() || ''),
        data: new Date().toLocaleString('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }),
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
    };
    
    return data;
}

// Validate form data
function validateFormData(data) {
    const requiredFields = ['responsavel', 'razaoSocial', 'email', 'whatsapp', 'tipo'];
    
    console.log('🔍 Validando dados:', data);
    
    // Check required fields
    for (const field of requiredFields) {
        if (!data[field] || data[field].length < 2) {
            console.error(`❌ Campo inválido: ${field} = "${data[field]}"`);
            return false;
        }
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        console.error('❌ Email inválido:', data.email);
        return false;
    }
    
    // Validate phone (more flexible)
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    if (!phoneRegex.test(data.whatsapp)) {
        console.error('❌ Telefone inválido:', data.whatsapp);
        return false;
    }
    
    // Validate tipo selection
    if (data.tipo === 'Selecione uma opção' || data.tipo === 'Não informado') {
        console.error('❌ Tipo não selecionado');
        return false;
    }
    
    console.log('✅ Todos os campos válidos');
    return true;
}

// Format phone number
function formatPhoneNumber(phone) {
    const numbers = phone.replace(/\D/g, '');
    
    if (numbers.length === 11) {
        return `(${numbers.substring(0, 2)}) ${numbers.substring(2, 7)}-${numbers.substring(7)}`;
    } else if (numbers.length === 10) {
        return `(${numbers.substring(0, 2)}) ${numbers.substring(2, 6)}-${numbers.substring(6)}`;
    }
    
    return phone;
}

// Submit to Google Sheets
async function submitToGoogleForms(data) {
    // Mapeie os nomes dos seus campos para os 'entry' IDs do Google Form
    const googleFormMap = {
        // SUBSTITUA PELOS SEUS DADOS REAIS DO GOOGLE FORM
        responsavel: 'entry.1436684265', 
        razaoSocial: 'entry.403744926',
        cidade:      'entry.794988430',
        email:       'entry.491485859',
        whatsapp:    'entry.449026770',
        tipo:        'entry.1304026714'
    };

    // A URL de ação do seu Google Form (termina com /formResponse)
    const GOOGLE_ACTION_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSelDLOCSRtCuOLaKPYheiI-zmt4W_97CeaHBZ-2EnHqsj7aSA/formResponse';

    const formData = new FormData();
    for (const key in googleFormMap) {
        formData.append(googleFormMap[key], data[key]);
    }

    try {
        await fetch(GOOGLE_ACTION_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors'
        });
        
        console.log('✅ Dados enviados para o Google Forms com sucesso.');
        return true;

    } catch (error) {
        console.error('❌ Erro ao enviar dados para o Google Forms:', error);
        return false;
    }
}

// Create message div if it doesn't exist
function createMessageDiv(form) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'form-message';
    messageDiv.style.cssText = `
        display: none;
        margin-top: 15px;
        padding: 12px;
        border-radius: 4px;
        font-weight: 500;
        text-align: center;
    `;
    form.appendChild(messageDiv);
    return messageDiv;
}

// Show message
function showMessage(messageDiv, message, type) {
    if (!messageDiv) {
        console.warn('⚠️ Message div não encontrado');
        return;
    }
    
    console.log(`💬 Mostrando mensagem (${type}):`, message);
    
    messageDiv.textContent = message;
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
    
    // Estilos baseados no tipo
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#d4edda';
        messageDiv.style.color = '#155724';
        messageDiv.style.border = '1px solid #c3e6cb';
        setTimeout(() => hideMessage(messageDiv), 8000);
    } else if (type === 'error') {
        messageDiv.style.backgroundColor = '#f8d7da';
        messageDiv.style.color = '#721c24';
        messageDiv.style.border = '1px solid #f5c6cb';
    }
}

// Hide message
function hideMessage(messageDiv) {
    if (!messageDiv) return;
    messageDiv.style.display = 'none';
}

// Set loading state
function setLoadingState(button, loading) {
    if (!button) {
        console.warn('⚠️ Botão não encontrado');
        return;
    }
    
    console.log(`🔄 Alterando estado do botão para: ${loading ? 'loading' : 'normal'}`);
    
    if (loading) {
        button.disabled = true;
        button.classList.add('loading');
        button.originalText = button.textContent;
        
        // Cria spinner
        button.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Enviando...
        `;
        
    } else {
        button.disabled = false;
        button.classList.remove('loading');
        button.textContent = button.originalText || 'Cadastrar';
    }
}

// Reset select to default
function resetSelectToDefault(form) {
    const select = form.querySelector('select');
    if (select) {
        select.selectedIndex = 0;
    }
}

// Setup form validation
function setupFormValidation() {
    console.log('🔧 Configurando validação de formulários...');
    
    // Aguarda um pouco para os formulários serem inicializados
    setTimeout(() => {
        setupPhoneValidation();
        setupEmailValidation();
        setupRequiredFieldValidation();
        setupSelectValidation();
    }, 100);
}

// Setup phone validation
function setupPhoneValidation() {
    const phoneInputs = document.querySelectorAll('input[name="whatsapp"]');
    console.log(`📱 Configurando ${phoneInputs.length} inputs de telefone`);
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            // Limita a 11 dígitos
            if (value.length > 11) {
                value = value.substring(0, 11);
            }
            
            // Formata conforme o tamanho
            if (value.length <= 2) {
                value = value.replace(/(\d{1,2})/, '($1');
            } else if (value.length <= 6) {
                value = value.replace(/(\d{2})(\d{1,4})/, '($1) $2');
            } else if (value.length <= 10) {
                value = value.replace(/(\d{2})(\d{4})(\d{1,4})/, '($1) $2-$3');
            } else {
                value = value.replace(/(\d{2})(\d{5})(\d{1,4})/, '($1) $2-$3');
            }
            
            e.target.value = value;
        });

        input.addEventListener('blur', function(e) {
            const phone = e.target.value.trim();
            const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
            
            if (phone && !phoneRegex.test(phone)) {
                e.target.setCustomValidity('Por favor, insira um telefone válido no formato (11) 99999-9999');
                e.target.classList.add('invalid');
            } else {
                e.target.setCustomValidity('');
                e.target.classList.remove('invalid');
            }
        });
    });
}

// Setup email validation
function setupEmailValidation() {
    const emailInputs = document.querySelectorAll('input[name="email"]');
    console.log(`📧 Configurando ${emailInputs.length} inputs de email`);
    
    emailInputs.forEach(input => {
        input.addEventListener('blur', function(e) {
            const email = e.target.value.trim().toLowerCase();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (email && !emailRegex.test(email)) {
                e.target.setCustomValidity('Por favor, insira um e-mail válido');
                e.target.classList.add('invalid');
            } else {
                e.target.setCustomValidity('');
                e.target.classList.remove('invalid');
                e.target.value = email;
            }
        });
    });
}

// Setup required field validation
function setupRequiredFieldValidation() {
    const requiredInputs = document.querySelectorAll('input[required]');
    console.log(`✅ Configurando ${requiredInputs.length} campos obrigatórios`);
    
    requiredInputs.forEach(input => {
        input.addEventListener('blur', function(e) {
            const value = e.target.value.trim();
            
            if (!value || value.length < 2) {
                e.target.setCustomValidity('Este campo é obrigatório e deve ter pelo menos 2 caracteres');
                e.target.classList.add('invalid');
            } else {
                e.target.setCustomValidity('');
                e.target.classList.remove('invalid');
            }
        });
        
        input.addEventListener('input', function(e) {
            if (e.target.value.trim().length >= 2) {
                e.target.classList.remove('invalid');
            }
        });
    });
}

// Setup select validation
function setupSelectValidation() {
    const selects = document.querySelectorAll('select[name="tipo"]');
    console.log(`📋 Configurando ${selects.length} selects`);
    
    selects.forEach(select => {
        select.addEventListener('change', function(e) {
            if (!e.target.value || e.target.value === '0' || e.target.selectedIndex === 0) {
                e.target.setCustomValidity('Por favor, selecione uma opção');
                e.target.classList.add('invalid');
            } else {
                e.target.setCustomValidity('');
                e.target.classList.remove('invalid');
            }
        });
    });
}

// Utility functions
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function isMobileDevice() {
    return window.innerWidth <= 768 || 
           /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Export for external use
window.SeloForte = {
    scrollToElement,
    isMobileDevice,
    CONFIG
};

// Error handling
window.addEventListener('unhandledrejection', function(event) {
    console.error('❌ Erro não tratado:', event.reason);
    event.preventDefault();
});

// Log when page is loaded
window.addEventListener('load', function() {
    console.log('✅ Página Selo Forte totalmente carregada');
});


})(jQuery);
