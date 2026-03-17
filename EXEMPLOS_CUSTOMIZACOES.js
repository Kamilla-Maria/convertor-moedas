/**
 * EXEMPLOS DE USO E CUSTOMIZAÇÕES
 * ================================
 * 
 * Este arquivo contém exemplos práticos de como usar
 * e customizar o conversor de moedas.
 */

// ============================================
// 1️⃣ USAR A FUNÇÃO DE CONVERSÃO DIRETAMENTE
// ============================================

/**
 * Você pode chamar handleConversion() direto no console
 * ou integrar em seu próprio código
 */

// Exemplo 1: Converter 100 USD para BRL quando a página carrega
function convertOnPageLoad() {
    document.addEventListener('DOMContentLoaded', () => {
        elements.amount.value = 100;
        elements.fromCurrency.value = 'USD';
        elements.toCurrency.value = 'BRL';
        handleConversion();
    });
}

// Exemplo 2: Usar em um setTimeout (delay)
setTimeout(() => {
    elements.amount.value = 50;
    handleConversion();
}, 3000);

// Exemplo 3: Converter programaticamente
async function customConversion(amount, from, to) {
    try {
        const rates = await getRates('USD');
        const result = convertCurrency(amount, from, to, rates);
        const formatted = formatCurrency(result, to);
        console.log(`${amount} ${from} = ${formatted}`);
        return result;
    } catch (error) {
        console.error('Erro:', error);
    }
}

// Usar: await customConversion(100, 'EUR', 'BRL');

// ============================================
// 2️⃣ EXEMPLOS DE CONVERSÃO CRUZADA
// ============================================

/**
 * A lógica de conversão cruzada pode ser usada
 * para qualquer par de moedas, não apenas USD como base
 */

// Exemplo: EUR → JPY
async function euroToYen(amount) {
    const rates = await getRates('USD');
    // EUR → USD → JPY
    const result = amount * (rates['JPY'] / rates['EUR']);
    console.log(`€${amount} = ¥${result.toFixed(2)}`);
    return result;
}

// Exemplo: GBP → BRL
async function poundToReal(amount) {
    const rates = await getRates('USD');
    // GBP → USD → BRL
    const result = amount * (rates['BRL'] / rates['GBP']);
    console.log(`£${amount} = R$${result.toFixed(2)}`);
    return result;
}

// ============================================
// 3️⃣ VERIFICAR TAXAS EM TEMPO REAL
// ============================================

/**
 * Função para debug: ver todas as taxas disponíveis
 */
async function showAllRates() {
    try {
        const rates = await getRates('USD');
        console.table(rates);
        return rates;
    } catch (error) {
        console.error('Erro ao obter taxas:', error);
    }
}

// Usar no console: await showAllRates();

/**
 * Ver taxa de câmbio entre duas moedas
 */
async function getExchangeRate(from, to) {
    try {
        const rates = await getRates('USD');
        const distance = rates[to] / rates[from];
        console.log(`1 ${from} = ${distance.toFixed(4)} ${to}`);
        return distance;
    } catch (error) {
        console.error('Erro:', error);
    }
}

// Usar: await getExchangeRate('EUR', 'BRL');

// ============================================
// 4️⃣ MANIPULAR O RESULTADO PROGRAMATICAMENTE
// ============================================

/**
 * Pegar o valor convertido do resultado
 */
async function getConvertedValue() {
    await handleConversion();
    const convertedValue = elements.toValue.textContent;
    console.log('Valor convertido:', convertedValue);
    return convertedValue;
}

/**
 * Exportar resultado como JSON
 */
function exportResult() {
    const result = {
        from: elements.fromCurrencyLabel.textContent,
        to: elements.toCurrencyLabel.textContent,
        originalAmount: elements.fromValue.textContent,
        convertedAmount: elements.toValue.textContent,
        rate: elements.exchangeRate.textContent,
        timestamp: elements.timestamp.textContent,
    };
    console.log(JSON.stringify(result, null, 2));
    return result;
}

// ============================================
// 5️⃣ CUSTOMIZAÇÕES DE UI
// ============================================

/**
 * Desabilitar botão durante conversão
 */
function disableConvertButton() {
    elements.convertBtn.disabled = true;
    elements.convertBtn.textContent = 'Carregando...';
}

function enableConvertButton() {
    elements.convertBtn.disabled = false;
    elements.convertBtn.textContent = 'Converter';
}

/**
 * Adicionar evento customizado após conversão
 */
function onConversionComplete(callback) {
    const originalHandle = window.handleConversion;
    
    window.handleConversion = async function() {
        await originalHandle.call(this);
        callback({
            from: elements.fromCurrencyLabel.textContent,
            to: elements.toCurrencyLabel.textContent,
            result: elements.toValue.textContent,
        });
    };
}

// Usar:
// onConversionComplete((data) => {
//     console.log('Conversão concluída:', data);
//     // Enviar para servidor, salvar em BD, etc
// });

// ============================================
// 6️⃣ GERENCIAR CACHE
// ============================================

/**
 * Limpar cache manualmente
 */
function clearCache() {
    ratesCache.data = null;
    ratesCache.timestamp = null;
    console.log('✅ Cache limpo');
}

/**
 * Ver informações do cache
 */
function getCacheInfo() {
    const info = {
        isCached: ratesCache.data !== null,
        timestamp: new Date(ratesCache.timestamp),
        isValid: isCacheValid(),
        timeRemaining: ratesCache.expirationTime - (Date.now() - ratesCache.timestamp),
    };
    console.table(info);
    return info;
}

/**
 * Modificar tempo de expiração do cache
 */
function setCacheExpiration(ms) {
    ratesCache.expirationTime = ms;
    console.log(`Cache expirará em: ${ms / 1000}s`);
}

// Exemplos:
// setCacheExpiration(300000);  // 5 minutos
// setCacheExpiration(60000);   // 1 minuto
// setCacheExpiration(1800000); // 30 minutos

// ============================================
// 7️⃣ VALIDAÇÃO CUSTOMIZADA
// ============================================

/**
 * Validar moeda
 */
function isValidCurrency(currency) {
    return CONFIG.SUPPORTED_CURRENCIES.includes(currency);
}

/**
 * Validar intervalo de valor
 */
function isValueInRange(value, min = 0, max = 1000000) {
    const num = parseFloat(value);
    return num >= min && num <= max;
}

/**
 * Validação completa
 */
function validateConversion(amount, from, to) {
    const errors = [];
    
    if (!isValueInRange(amount)) {
        errors.push('Valor fora do intervalo permitido');
    }
    
    if (!isValidCurrency(from)) {
        errors.push(`${from} não é uma moeda válida`);
    }
    
    if (!isValidCurrency(to)) {
        errors.push(`${to} não é uma moeda válida`);
    }
    
    if (from === to) {
        errors.push('As moedas não podem ser iguais');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors,
    };
}

// Usar:
// const validation = validateConversion(100, 'EUR', 'BRL');
// console.log(validation);

// ============================================
// 8️⃣ ENVIAR RESULTADO PARA SERVIDOR
// ============================================

/**
 * Salvar conversão no backend
 */
async function saveConversionToServer(data) {
    try {
        const response = await fetch('/api/conversions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: data.from,
                to: data.to,
                originalAmount: parseFloat(data.originalAmount),
                convertedAmount: parseFloat(data.convertedAmount),
                rate: parseFloat(data.rate),
                timestamp: new Date().toISOString(),
            }),
        });
        
        if (response.ok) {
            console.log('✅ Conversão salva no servidor');
            return await response.json();
        }
    } catch (error) {
        console.error('❌ Erro ao salvar:', error);
    }
}

/**
 * Integrar com formulário de envio
 */
function setupServerSync() {
    onConversionComplete(async (data) => {
        await saveConversionToServer({
            from: data.from,
            to: data.to,
            originalAmount: elements.fromValue.textContent,
            convertedAmount: data.result,
            rate: elements.exchangeRate.textContent,
        });
    });
}

// ============================================
// 9️⃣ TRABALHOS EM BATCH (Múltiplas Conversões)
// ============================================

/**
 * Converter um array de valores
 */
async function batchConvert(amounts, from, to) {
    try {
        const rates = await getRates('USD');
        const results = amounts.map(amount => {
            const converted = convertCurrency(amount, from, to, rates);
            return {
                original: amount,
                converted: converted.toFixed(2),
                rate: (rates[to] / rates[from]).toFixed(4),
            };
        });
        
        console.table(results);
        return results;
    } catch (error) {
        console.error('Erro:', error);
    }
}

// Usar:
// await batchConvert([10, 50, 100, 500], 'USD', 'BRL');

/**
 * Converter para todas as moedas
 */
async function convertToAllCurrencies(amount, from) {
    try {
        const rates = await getRates('USD');
        const results = {};
        
        CONFIG.SUPPORTED_CURRENCIES.forEach(currency => {
            if (currency !== from) {
                results[currency] = convertCurrency(amount, from, currency, rates).toFixed(2);
            }
        });
        
        console.table(results);
        return results;
    } catch (error) {
        console.error('Erro:', error);
    }
}

// Usar:
// await convertToAllCurrencies(100, 'USD');

// ============================================
// 🔟 DEBUGGING E LOGS
// ============================================

/**
 * Modo debug: Registra todos os eventos
 */
const DEBUG_MODE = true;

function debugLog(message, data) {
    if (DEBUG_MODE) {
        console.log(`%c[DEBUG] ${message}`, 'color: #00d4ff; font-weight: bold;', data);
    }
}

/**
 * Monitorar todas as conversões
 */
function enableConversionMonitoring() {
    const originalHandle = window.handleConversion;
    
    window.handleConversion = async function() {
        const startTime = performance.now();
        
        debugLog('Iniciando conversão...', {
            from: elements.fromCurrency.value,
            to: elements.toCurrency.value,
            amount: elements.amount.value,
        });
        
        try {
            await originalHandle.call(this);
            const endTime = performance.now();
            debugLog('Conversão concluída', {
                duration: `${(endTime - startTime).toFixed(2)}ms`,
                result: elements.toValue.textContent,
            });
        } catch (error) {
            debugLog('Erro na conversão', error);
        }
    };
}

/**
 * Ativar monitoramento: enableConversionMonitoring();
 */

// ============================================
// 📌 EXEMPLOS NO CONSOLE
// ============================================

/**
 * Cole os seguintes comandos no console (F12) para testar:
 * 
 * 1. Ver todas as taxas:
 *    await showAllRates();
 * 
 * 2. Obter taxa específica:
 *    await getExchangeRate('EUR', 'BRL');
 * 
 * 3. Converter um valor:
 *    await customConversion(100, 'USD', 'BRL');
 * 
 * 4. Ver informações do cache:
 *    getCacheInfo();
 * 
 * 5. Converter em lote:
 *    await batchConvert([10, 50, 100], 'EUR', 'BRL');
 * 
 * 6. Converter para todas as moedas:
 *    await convertToAllCurrencies(1, 'BRL');
 * 
 * 7. Ativar modo debug:
 *    DEBUG_MODE = true; enableConversionMonitoring();
 * 
 * 8. Limpar cache:
 *    clearCache();
 */
