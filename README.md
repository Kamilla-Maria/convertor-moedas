# 💱 Conversor de Moedas - Documentação Completa

## 📋 Visão Geral

Uma aplicação web moderna de conversão de moedas com taxas de câmbio em tempo real. Interface profissional no estilo de aplicativos bancários, com suporte a conversão cruzada entre múltiplas moedas.

**Moedas Suportadas:**
- 🇺🇸 USD - Dólar Americano
- 🇧🇷 BRL - Real Brasileiro
- 🇪🇺 EUR - Euro
- 🇬🇧 GBP - Libra Esterlina
- 🇯🇵 JPY - Iene Japonês

---

## 🚀 Como Usar

### 1. Acesso Rápido
Basta abrir o arquivo `index.html` no navegador. Não requer instalação!

```bash
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

### 2. Uso Básico
1. Digite o valor a converter
2. Selecione a moeda de origem
3. Selecione a moeda de destino
4. Clique em "Converter"
5. Veja o resultado em tempo real

**Dicas:**
- Pressione Enter no campo de valor para converter automaticamente
- Clique no botão ⇄ para trocar as moedas
- O resultado é atualizado automaticamente se você mudar as moedas

---

## 🔌 API Utilizada

### ExchangeRate-API

**URL Base:** `https://api.exchangerate-api.com/v4/latest/`

**Exemplo de Requisição:**
```
https://api.exchangerate-api.com/v4/latest/USD
```

**Exemplo de Resposta:**
```json
{
  "rates": {
    "USD": 1,
    "BRL": 5.12,
    "EUR": 0.92,
    "GBP": 0.82,
    "JPY": 149.50
  },
  "base": "USD",
  "date": "2024-01-15"
}
```

### ✅ Vantagens da API Gratuita
- ✓ 1.500 requisições/mês
- ✓ Sem necessidade de API Key
- ✓ Dados atualizados diariamente
- ✓ Suporte HTTPS
- ✓ Rápida e confiável

---

## 📊 Como Funciona a Conversão Cruzada

A API usa USD como moeda base. Para converter entre quaisquer duas moedas:

### Exemplo: EUR → BRL

```
1. Converter EUR para USD:
   amount_em_usd = amount / rates[EUR]
   
2. Converter USD para BRL:
   amount_em_brl = amount_em_usd * rates[BRL]

Fórmula simplificada:
   resultado = amount * (rates[BRL] / rates[EUR])
```

**Implementação no código:**
```javascript
function convertCurrency(amount, fromCurrency, toCurrency, rates) {
    return amount * (rates[toCurrency] / rates[fromCurrency]);
}
```

---

## 💾 Sistema de Cache

A aplicação implementa cache automático para otimizar:

- **Tempo de Carregamento:** Evita requisições desnecessárias
- **Limite de API:** Economiza requisições do plano gratuito
- **Experiência do Usuário:** Conversões mais rápidas

**Configuração:**
```javascript
expirationTime: 3600000  // 1 hora em ms
```

O cache é automaticamente renovado quando expira.

---

## 🎨 Estrutura de Arquivos

```
convertor-moeda/
├── index.html          # Interface (HTML semântico)
├── css/
│   └── style.css       # Estilos (Design responsivo, moderno)
├── js/
│   └── script.js       # Lógica (Consumo API, conversão, validação)
└── README.md           # Este arquivo
```

---

## 🔧 Estrutura do JavaScript

### Seções Principais

#### 1️⃣ Configurações
```javascript
const CONFIG = {
    API_URL: 'https://api.exchangerate-api.com/v4/latest/',
    REQUEST_TIMEOUT: 8000,
};
```

#### 2️⃣ Funções de API
- `fetchWithTimeout()` - Requisição com timeout
- `getRates()` - Obtém taxas de câmbio com cache
- `isCacheValid()` - Verifica validade do cache

#### 3️⃣ Funções de Conversão
- `convertCurrency()` - Conversão cruzada
- `formatCurrency()` - Formatação com Intl.NumberFormat

#### 4️⃣ Funções de Interface
- `showLoading()`, `hideError()`, `showResult()` - Controle visual
- `updateResultDisplay()` - Atualiza exibição de resultado

#### 5️⃣ Validação
- `validateAmount()` - Valida entrada do usuário

#### 6️⃣ Handlers Principais
- `handleConversion()` - Orquestra a conversão completa
- `swapCurrencies()` - Troca moedas de origem/destino

---

## 🎯 Funcionalidades

### ✨ Recursos Implementados

✅ **Interface Responsiva**
- Design mobile-first
- Funciona em smartphones, tablets e desktops
- Layout flexível com meldia queries

✅ **Conversão Cruzada**
- Suporta qualquer par de moedas
- Precisão matemática garantida
- Funciona com USD como base

✅ **Tratamento de Erros**
- Validação de entrada
- Timeout de requisição
- Mensagens amigáveis ao usuário
- Console logs para debug

✅ **UX Profissional**
- Loading spinner durante requisição
- Timestamps de atualização
- Animações suaves
- Trocar moedas com botão inteligente

✅ **Formatação Correta**
- Intl.NumberFormat para cada moeda
- Respeita locale do navegador
- Símbolo de moeda automático

✅ **Cache Inteligente**
- Reduz requisições à API
- Experiência mais rápida
- Cache por 1 hora

---

## 📱 Design Responsivo

### Breakpoints
- **Desktop:** 1024px+
- **Tablet:** 768px - 1023px
- **Mobile:** < 768px

### Características
- ✓ Toca-amigável
- ✓ Letras legíveis
- ✓ Botões grandes
- ✓ Layout fluido

---

## 🔐 Segurança & Performance

✅ **CORS Handling**
- API pública permite CORS
- Sem necessidade de backend proxy

✅ **HTTPS Only**
- API requer HTTPS
- Seguro para informações financeiras

✅ **Rate Limiting**
- 1.500 requisições/mês
- Cache reduz consumo
- Timeout previne travamentos

---

## 🛠️ Como Adicionar Outras Moedas

### Passo 1: Adicione ao HTML
```html
<option value="CAD">🇨🇦 CAD - Dólar Canadense</option>
<option value="AUD">🇦🇺 AUD - Dólar Australiano</option>
```

### Passo 2: Atualize a Configuração
```javascript
CONFIG.SUPPORTED_CURRENCIES = ['USD', 'BRL', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
```

### Pronto! 
A API suporta +160 moedas automaticamente.

---

## 📐 Fórmulas Matemáticas

### Conversão Simples
```
USD → BRL = amount * rates[BRL]
```

### Conversão Cruzada
```
EUR → BRL = amount * (rates[BRL] / rates[EUR])
```

### Taxa de Câmbio
```
1 EUR = ? BRL
1 EUR = rates[BRL] / rates[EUR]
```

---

## 🐛 Troubleshooting

### "Requisição expirou"
- Verifique conexão de internet
- Aguarde alguns segundos
- Tente novamente

### "Erro ao buscar taxas"
- Verifique se a URL está correta
- Teste em outro navegador
- Verifique console (F12)

### Cache não está limpando
- Cache expira a cada 1 hora
- Ou limpe localStorage do navegador
- DevTools → Application → Clear Storage

---

## 📈 Alternativas de API

Se quiser usar outra API, siga o padrão:

### Open Exchange Rates
```javascript
CONFIG.API_URL = 'https://openexchangerates.org/api/latest.json?app_id=YOUR_KEY';
```

### Fixer.io
```javascript
CONFIG.API_URL = 'https://data.fixer.io/latest?access_key=YOUR_KEY';
```

---

## 📝 Notas de Desenvolvimento

### Conceitos Utilizados
- ✓ Async/Await
- ✓ Fetch API
- ✓ Destructuring
- ✓ Template Literals
- ✓ Event Listeners
- ✓ DOM Manipulation
- ✓ Intl.NumberFormat
- ✓ LocalStorage (cache)

### Browser Support
- ✓ Chrome (recomendado)
- ✓ Firefox
- ✓ Safari
- ✓ Edge

---

## 🚀 Melhorias Futuras

Possíveis evoluções:

1. **Backend Node.js**
   - Cache server-side
   - Rate limiting próprio
   - Múltiplas APIs

2. **Banco de Dados**
   - Histórico de conversões
   - Favoritos do usuário

3. **Gráficos**
   - Histórico de taxas
   - Tendências de câmbio

4. **PWA**
   - Funciona offline
   - Instável no home

5. **Análise**
   - Google Analytics
   - Rastreie uso

---

## 📄 Licença

Projeto educacional - Use livremente!

---

## 💬 Suporte

Para dúvidas ou problemas:

1. Verifique este README
2. Abra o DevTools (F12)
3. Simule a requisição da API
4. Verifique a resposta em Network

---

**Desenvolvido com ❤️ em JavaScript**

*Última atualização: Março 2026*
