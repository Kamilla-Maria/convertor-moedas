/**
 * ============================================
 * CONVERSOR DE MOEDAS - APLICAÇÃO COMPLETA
 * ============================================
 * 
 * Aplicação dinâmica de conversão de moedas com:
 * - Consumo de API de taxas de câmbio em tempo real
 * - Conversão cruzada entre moedas
 * - Interface moderna e responsiva
 * - Tratamento robusto de erros
 * 
 * API: ExchangeRate-API (https://www.exchangerate-api.com/)
 * Versão Gratuita: até 1.500 requisições/mês
 */

// ============================================
// 🔧 CONFIGURAÇÕES
// ============================================

const CONFIG = {
      API_KEY: '225ab81c3fdd57390ce7cecc',
    // URL base da API (sem necessidade de chave na versão gratuita)
    API_URL: 'https://api.exchangerate-api.com/v4/latest/',
    
    // Moedas suportadas
    SUPPORTED_CURRENCIES: ['USD', 'BRL', 'EUR', 'GBP', 'JPY'],
    
    // Timeout para requisições (em ms)
    REQUEST_TIMEOUT: 8000,
};

// Cache para armazenar taxas e evitar requisições desnecessárias
const ratesCache = {
    data: null,
    timestamp: null,
    expirationTime: 1800000, // 30 minutos em ms (era 1 hora) - para maior precisão
};

// LocalStorage para salvar preferências do usuário
const STORAGE_KEYS = {
    FROM_CURRENCY: 'conversor_from_currency',
    TO_CURRENCY: 'conversor_to_currency',
};

// ============================================
// 📍 ELEMENTOS DO DOM
// ============================================

const elements = {
    amount: document.getElementById('amount'),
    fromCurrency: document.getElementById('fromCurrency'),
    toCurrency: document.getElementById('toCurrency'),
    convertBtn: document.getElementById('convertBtn'),
    swapBtn: document.getElementById('swapBtn'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage'),
    resultSection: document.getElementById('resultSection'),
    fromValue: document.getElementById('fromValue'),
    toValue: document.getElementById('toValue'),
    exchangeRate: document.getElementById('exchangeRate'),
    fromCurrencyLabel: document.getElementById('fromCurrencyLabel'),
    toCurrencyLabel: document.getElementById('toCurrencyLabel'),
    timestamp: document.getElementById('timestamp'),
};

// ============================================
// 🌐 FUNÇÕES DE API
// ============================================

/**
 * Faz requisição à API com timeout
 * @param {string} url - URL da requisição
 * @param {number} timeout - Tempo de espera (ms)
 * @returns {Promise} - Response da API
 */
async function fetchWithTimeout(url, timeout = CONFIG.REQUEST_TIMEOUT) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(id);

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        clearTimeout(id);
        
        if (error.name === 'AbortError') {
            throw new Error('Requisição expirou. Tente novamente.');
        }
        
        throw error;
    }
}

/**
 * Busca as taxas de câmbio da API
 * Utiliza cache para evitar requisições desnecessárias
 * 
 * @param {string} baseCurrency - Moeda base (padrão: USD)
 * @returns {Promise<Object>} - Objeto com taxas de câmbio
 */
async function getRates(baseCurrency = 'USD') {
    // Verifica se cache é válido
    if (isCacheValid()) {
        console.log('📦 Usando taxas em cache (30 min)');
        console.log('💱 Taxas em cache:', ratesCache.data.rates);
        return ratesCache.data.rates;
    }

    try {
        showLoading(true);
        hideError();

        const url = `${CONFIG.API_URL}${baseCurrency}`;
        console.log(`🌐 Buscando taxas atualizadas de: ${url}`);
        const data = await fetchWithTimeout(url);

        // Armazena no cache
        ratesCache.data = data;
        ratesCache.timestamp = Date.now();

        showLoading(false);
        
        // Loga as taxas com precisão
        console.log(`✅ Taxas Atualizadas em ${new Date().toLocaleString('pt-BR')}:`);
        console.table(data.rates);

        return data.rates;
    } catch (error) {
        showLoading(false);
        showError(`❌ Erro ao buscar taxas: ${error.message}`);
        throw error;
    }
}

/**
 * Verifica se o cache ainda é válido
 * @returns {boolean}
 */
function isCacheValid() {
    if (!ratesCache.data || !ratesCache.timestamp) {
        return false;
    }

    const timeSinceCache = Date.now() - ratesCache.timestamp;
    return timeSinceCache < ratesCache.expirationTime;
}

// ============================================
// 🔄 FUNÇÕES DE CONVERSÃO
// ============================================

/**
 * Realiza conversão cruzada entre moedas com ALTA PRECISÃO
 * 
 * Lógica:
 * - A API usa USD como moeda base
 * - Para converter EUR → BRL:
 *   1. Converter EUR para USD: dividir pelo valor de EUR
 *   2. Converter USD para BRL: multiplicar pelo valor de BRL
 * - Fórmula: amount * (ratesUSD[toCurrency] / ratesUSD[fromCurrency])
 * 
 * @param {number} amount - Valor a converter
 * @param {string} fromCurrency - Moeda de origem
 * @param {string} toCurrency - Moeda de destino
 * @param {Object} rates - Objeto com as taxas (com base em USD)
 * @returns {number} - Valor convertido com máxima precisão
 */
function convertCurrency(amount, fromCurrency, toCurrency, rates) {
    // Se as moedas são iguais, retorna o valor original
    if (fromCurrency === toCurrency) {
        return amount;
    }

    // Validação: ambas as moedas devem estar nas taxas
    if (!rates[fromCurrency] || !rates[toCurrency]) {
        throw new Error('Moedas não encontradas nas taxas disponíveis');
    }

    /**
     * 📐 FÓRMULA DE CONVERSÃO CRUZADA COM ALTA PRECISÃO:
     * 
     * Passo 1: Converter de fromCurrency para USD
     *   amount_em_usd = amount / rates[fromCurrency]
     * 
     * Passo 2: Converter de USD para toCurrency
     *   amount_em_toCurrency = amount_em_usd * rates[toCurrency]
     * 
     * Simplificado:
     *   resultado = amount * (rates[toCurrency] / rates[fromCurrency])
     * 
     * Mantemos máxima precisão até o final
     */
    const taxaConversao = rates[toCurrency] / rates[fromCurrency];
    const convertedAmount = amount * taxaConversao;
    
    // Registra no console para debug
    console.log(`🔄 Debug Conversão:`);
    console.log(`   Taxa ${fromCurrency}: ${rates[fromCurrency]}`);
    console.log(`   Taxa ${toCurrency}: ${rates[toCurrency]}`);
    console.log(`   Fator conversão: ${taxaConversao}`);
    console.log(`   Valor preciso: ${convertedAmount}`);

    return convertedAmount;
}

/**
 * Formata um valor numérico de acordo com a moeda
 * Utiliza Intl.NumberFormat para formatar corretamente
 * Mantém alta precisão nos cálculos
 * 
 * @param {number} amount - Valor a formatar
 * @param {string} currency - Código da moeda (USD, BRL, EUR, etc)
 * @returns {string} - Valor formatado
 */
function formatCurrency(amount, currency) {
    // Primeiro, arredonda para a precisão máxima necessária (6 casas decimais)
    // antes de formatar com Intl
    const preciseAmount = Math.round(amount * 1000000) / 1000000;
    
    const formatter = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return formatter.format(preciseAmount);
}

/**
 * Retorna o valor preciso SEM formatação para cálculos
 * Mantém máxima precisão com 10 casas decimais
 * 
 * @param {number} amount - Valor a processar
 * @returns {number} - Valor com alta precisão
 */
function getPreciseValue(amount) {
    return Math.round(amount * 10000000000) / 10000000000;
}

// ============================================
// 🎨 FUNÇÕES DE INTERFACE
// ============================================

/**
 * Exibe ou oculta o estado de loading
 * @param {boolean} show
 */
function showLoading(show) {
    elements.loading.style.display = show ? 'block' : 'none';
}

/**
 * Exibe mensagem de erro
 * @param {string} message
 */
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.style.display = 'block';
}

/**
 * Oculta mensagem de erro
 */
function hideError() {
    elements.errorMessage.style.display = 'none';
}

/**
 * Exibe a seção de resultado
 */
function showResult() {
    elements.resultSection.style.display = 'block';
}

/**
 * Oculta a seção de resultado
 */
function hideResult() {
    elements.resultSection.style.display = 'none';
}

/**
 * Atualiza o display de resultado com os valores convertidos
 * Mantém máxima precisão em todos os cálculos
 * 
 * @param {number} sourceAmount - Valor em moeda de origem
 * @param {number} convertedAmount - Valor convertido (com precisão máxima)
 * @param {string} fromCurrency - Moeda de origem
 * @param {string} toCurrency - Moeda de destino
 * @param {number} rate - Taxa de câmbio
 */
function updateResultDisplay(sourceAmount, convertedAmount, fromCurrency, toCurrency, rate) {
    // Garante máxima precisão nos valores
    const precisoSourceAmount = getPreciseValue(sourceAmount);
    const precisoConvertedAmount = getPreciseValue(convertedAmount);
    const precisoRate = getPreciseValue(rate);
    
    // Atualiza os valores com formatação de moeda
    elements.fromValue.textContent = formatCurrency(precisoSourceAmount, fromCurrency).replace(/^\D+/, '');
    elements.toValue.textContent = formatCurrency(precisoConvertedAmount, toCurrency).replace(/^\D+/, '');

    // Atualiza os rótulos de moeda
    elements.fromCurrencyLabel.textContent = fromCurrency;
    elements.toCurrencyLabel.textContent = toCurrency;

    // Atualiza a taxa de câmbio com alta precisão (6 casas decimais)
    const rateFormatted = precisoRate.toFixed(6);
    elements.exchangeRate.textContent = `1 ${fromCurrency} = ${rateFormatted} ${toCurrency}`;

    // Atualiza timestamp
    const now = new Date();
    const timeString = now.toLocaleTimeString('pt-BR');
    elements.timestamp.textContent = `Atualizado em ${timeString}`;

    // Log de debug com precisão
    console.log(`✅ Resultado Final:`);
    console.log(`   Valor original: ${precisoSourceAmount}`);
    console.log(`   Valor convertido: ${precisoConvertedAmount}`);
    console.log(`   Taxa precisa: ${precisoRate}`);

    // Exibe resultado
    showResult();
    
    // Cria confete de sucesso!
    createSuccessConfetti();
}

// ============================================
// ✅ FUNÇÕES DE VALIDAÇÃO
// ============================================

/**
 * Valida o valor de entrada
 * @param {string|number} value - Valor a validar
 * @returns {Object} - { isValid: boolean, error: string }
 */
function validateAmount(value) {
    if (!value || value.trim() === '') {
        return { isValid: false, error: 'Por favor, digite um valor.' };
    }

    const numValue = parseFloat(value);

    if (isNaN(numValue)) {
        return { isValid: false, error: 'O valor deve ser um número válido.' };
    }

    if (numValue < 0) {
        return { isValid: false, error: 'O valor deve ser maior que zero.' };
    }

    if (numValue === 0) {
        return { isValid: false, error: 'Digite um valor maior que zero.' };
    }

    return { isValid: true, error: null };
}

// ============================================
// � GERENCIAMENTO DE LOCALSTORAGE
// ============================================

/**
 * Salva as moedas escolhidas no localStorage
 * Chamado toda vez que o usuário muda a seleção
 */
function saveCurrenciesToStorage() {
    const fromCurrency = elements.fromCurrency.value;
    const toCurrency = elements.toCurrency.value;

    localStorage.setItem(STORAGE_KEYS.FROM_CURRENCY, fromCurrency);
    localStorage.setItem(STORAGE_KEYS.TO_CURRENCY, toCurrency);

    console.log(`💾 Moedas salvas: ${fromCurrency} ↔ ${toCurrency}`);
}

/**
 * Carrega as moedas salvas do localStorage
 * Chamado quando a página carrega
 */
function loadCurrenciesFromStorage() {
    const savedFromCurrency = localStorage.getItem(STORAGE_KEYS.FROM_CURRENCY);
    const savedToCurrency = localStorage.getItem(STORAGE_KEYS.TO_CURRENCY);

    if (savedFromCurrency && CONFIG.SUPPORTED_CURRENCIES.includes(savedFromCurrency)) {
        elements.fromCurrency.value = savedFromCurrency;
        console.log(`✅ Moeda de origem restaurada: ${savedFromCurrency}`);
    }

    if (savedToCurrency && CONFIG.SUPPORTED_CURRENCIES.includes(savedToCurrency)) {
        elements.toCurrency.value = savedToCurrency;
        console.log(`✅ Moeda de destino restaurada: ${savedToCurrency}`);
    }
}

// ============================================
// �🚀 PRINCIPAL - CONVERSÃO
// ============================================

/**
 * Função principal - Realiza a conversão de moedas
 * Orquestra todas as etapas: validação → API → conversão → exibição
 */
async function handleConversion() {
    // Limpa erros e resultado anterior
    hideError();
    hideResult();

    // Obtém os valores
    const amount = elements.amount.value.trim();
    const fromCurrency = elements.fromCurrency.value;
    const toCurrency = elements.toCurrency.value;

    // Valida quantidade
    const validation = validateAmount(amount);
    if (!validation.isValid) {
        showError(validation.error);
        return;
    }

    // Converte para número com máxima precisão
    const numAmount = parseFloat(amount);

    try {
        // Busca as taxas da API
        const rates = await getRates('USD');

        // Realiza a conversão com máxima precisão
        const convertedAmount = convertCurrency(numAmount, fromCurrency, toCurrency, rates);

        // Calcula a taxa de câmbio com máxima precisão
        const rate = rates[toCurrency] / rates[fromCurrency];

        // Atualiza a interface
        updateResultDisplay(numAmount, convertedAmount, fromCurrency, toCurrency, rate);

        console.log(`✅ Conversão Realizada com Sucesso!`);
        console.log(`📊 ${numAmount} ${fromCurrency} = ${convertedAmount.toFixed(8)} ${toCurrency}`);
    } catch (error) {
        console.error('❌ Erro na conversão:', error);
        showError('❌ Falha na conversão. Tente novamente.');
    }
}

/**
 * Troca as moedas de origem e destino
 */
function swapCurrencies() {
    const temp = elements.fromCurrency.value;
    elements.fromCurrency.value = elements.toCurrency.value;
    elements.toCurrency.value = temp;
    
    // Salva a troca no localStorage
    saveCurrenciesToStorage();
    
    // Reconverte com as moedas trocadas
    if (elements.amount.value && !isNaN(elements.amount.value) && parseFloat(elements.amount.value) > 0) {
        handleConversion();
    }
}

// ============================================
// 📌 EVENT LISTENERS
// ============================================

// ============================================
// 📌 EVENT LISTENERS
// ============================================

/**
 * Cria partículas flutuantes Hello Kitty
 */
function createParticles() {
    const container = document.getElementById('particles');
    const emojis = ['🎀', '💖', '💗', '✨', '🌸', '💕'];
    
    // Criar partículas iniciais
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = -50 + 'px';
            particle.style.animation = `floatParticle ${3 + Math.random() * 4}s ease-in forwards`;
            particle.style.opacity = Math.random() * 0.5 + 0.3;
            
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 7000);
        }, i * 100);
    }
}

/**
 * Adiciona animação explosiva ao primeiro acesso
 */
function addEntranceExplosion() {
    const header = document.querySelector('.header');
    const card = document.querySelector('.converter-card');
    
    if (!header.classList.contains('entrance-explosion')) {
        header.classList.add('entrance-explosion');
    }
    
    if (!card.classList.contains('wow-effect')) {
        card.classList.add('wow-effect');
    }
    
    // Criar sparkles no carregamento
    createSparkles();
}

/**
 * Cria sparkles especiais na entrada
 */
function createSparkles() {
    const container = document.getElementById('particles');
    const particles = ['✨', '🌟', '💫', '⭐'];
    
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.textContent = particles[Math.floor(Math.random() * particles.length)];
            sparkle.style.left = Math.random() * 80 + 10 + '%';
            sparkle.style.top = Math.random() * 60 + 20 + '%';
            sparkle.style.fontSize = Math.random() * 2 + 1 + 'rem';
            sparkle.style.animation = `sparkleAnimation ${1.5 + Math.random()}s ease-out forwards`;
            
            container.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 2000);
        }, i * 50);
    }
}

/**
 * Cria confete de sucesso ao converter
 */
function createSuccessConfetti() {
    const container = document.getElementById('particles');
    const confetti = ['🎀', '💖', '✨', '🌸', '💕', '🎉'];
    
    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = confetti[Math.floor(Math.random() * confetti.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = 50 + '%';
        particle.style.fontSize = Math.random() * 1.5 + 1 + 'rem';
        particle.style.animation = `confetiFall ${2 + Math.random() * 2}s ease-in forwards`;
        particle.style.opacity = 1;
        
        container.appendChild(particle);
        setTimeout(() => particle.remove(), 4000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('💱 Aplicação de Conversão de Moedas iniciada');

    // Adicionar explosão de entrada
    addEntranceExplosion();
    
    // Criar partículas flutuantes contínuas
    createParticles();
    
    // Criar mais partículas periodicamente
    setInterval(createParticles, 5000);

    // Carrega moedas salvas do localStorage
    loadCurrenciesFromStorage();

    // Botão de conversão
    elements.convertBtn.addEventListener('click', handleConversion);

    // Conversão automática ao digitar
    elements.amount.addEventListener('input', () => {
        if (elements.amount.value && !isNaN(elements.amount.value) && parseFloat(elements.amount.value) > 0) {
            handleConversion();
        } else if (!elements.amount.value) {
            hideResult();
            hideError();
        }
    });

    // Permitir conversão ao pressionar Enter
    elements.amount.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleConversion();
        }
    });

    // Botão de trocar moedas
    elements.swapBtn.addEventListener('click', swapCurrencies);

    // Conversão automática ao mudar seleção
    elements.fromCurrency.addEventListener('change', () => {
        saveCurrenciesToStorage();
        if (elements.amount.value && !isNaN(elements.amount.value) && parseFloat(elements.amount.value) > 0) {
            handleConversion();
        }
    });

    elements.toCurrency.addEventListener('change', () => {
        saveCurrenciesToStorage();
        if (elements.amount.value && !isNaN(elements.amount.value) && parseFloat(elements.amount.value) > 0) {
            handleConversion();
        }
    });
});

// ============================================
// 💡 NOTAS DE IMPLEMENTAÇÃO
// ============================================

/**
 * SOBRE A API:
 * - Endpoint: https://api.exchangerate-api.com/v4/latest/{currency}
 * - Exemplo: https://api.exchangerate-api.com/v4/latest/USD
 * - Versão Gratuita: 1.500 requisições/mês (suficiente para testes)
 * - Sem necessidade de API Key para a versão gratuita
 * 
 * SOBRE O CACHE:
 * - As taxas são armazenadas em cache por 1 hora
 * - Evita requisições desnecessárias e economiza limite da API
 * - Ideal para aplicações com múltiplas conversões
 * 
 * SOBRE CRIPTOGRAFIA/HTTPS:
 * - A API funciona apenas com HTTPS
 * - Use sempre https:// ao fazer requisições
 * 
 * ALTERNATIVAS DE API:
 * 1. Open Exchange Rates (https://openexchangerates.org/)
 *    - Requer API Key (gratuito: 1.000 req/mês)
 * 
 * 2. Fixer.io (https://fixer.io/)
 *    - Requer API Key (gratuito: 100 req/mês)
 * 
 * 3. Banco Central do Brasil
 *    - Dados oficiais brasileiros
 */
