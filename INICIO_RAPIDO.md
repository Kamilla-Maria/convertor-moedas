# 🚀 INÍCIO RÁPIDO - Conversor de Moedas

## 💨 5 Segundos para Começar

1. **Abra o arquivo:** Clique duplo em `index.html`
2. **Pronto!** A aplicação abre no navegador

---

## ✨ Como Usar

```
┌─────────────────────────────────────┐
│  💱 Conversor de Moedas             │
├─────────────────────────────────────┤
│ Valor: [100.00]                     │
│ De:    [BRL ▼]  ⇄  Para: [USD ▼]   │
│            [CONVERTER]               │
├─────────────────────────────────────┤
│ Resultado: 100 BRL = 19.50 USD      │
└─────────────────────────────────────┘
```

1. Digite um valor
2. Escolha as moedas
3. Clique "Converter"
4. Veja o resultado em tempo real! ⚡

---

## 🌐 API Utilizada

**Serviço:** ExchangeRate-API (Gratuito)

- ✅ Sem necessidade de configuração
- ✅ Sem API Key necessária
- ✅ 1.500 requisições/mês
- ✅ Funciona on-the-fly

---

## 📁 Estrutura

```
convertor-moeda/
├── 📄 index.html       ← Abra aqui!
├── 📁 css/
│   └── style.css
├── 📁 js/
│   └── script.js
└── 📄 README.md        ← Documentação completa
```

---

## 💡 Recursos

✅ Conversão cruzada (qualquer moeda → qualquer moeda)
✅ Formatação automática de moedas
✅ Cache inteligente (1 hora)
✅ Tratamento de erros
✅ Design responsivo (mobile + desktop)
✅ Loading visual
✅ Trocar moedas com 1 clique

---

## 🪙 Moedas Suportadas

- 🇺🇸 USD - Dólar Americano
- 🇧🇷 BRL - Real Brasileiro
- 🇪🇺 EUR - Euro
- 🇬🇧 GBP - Libra Esterlina
- 🇯🇵 JPY - Iene Japonês

**Quer mais?** A API suporta 160+ moedas. Basta adicionar no HTML!

---

## ⚙️ Configurações

**Arquivo:** `js/script.js`

```javascript
const CONFIG = {
    API_URL: 'https://api.exchangerate-api.com/v4/latest/',
    REQUEST_TIMEOUT: 8000,
};
```

---

## 🆘 Problema? Solução Rápida

| Problema | Solução |
|----------|---------|
| Não funciona | Verifique internet |
| Erro de API | Aguarde 1 segundo |
| Cache velho | Limpe: DevTools → Application → Clear Storage |
| Moeda não aparece | Adicione no `<select>` do HTML |

---

## 🔧 Customizações Fáceis

### Mudar cor do botão
**Arquivo:** `css/style.css`

```css
.convert-btn {
    background: linear-gradient(135deg, #NEW_COLOR_1, #NEW_COLOR_2);
}
```

### Mudar fonte
```css
body {
    font-family: 'Sua Fonte', sans-serif;
}
```

### Adicionar emoji no título
**Arquivo:** `index.html`

```html
<h1>💱 Seu Título Aqui</h1>
```

---

## 🎓 Conceitos Aprendidos

✓ Fetch API + Async/Await
✓ Consumo de API REST
✓ Conversão cruzada
✓ Cache com LocalStorage
✓ Intl.NumberFormat
✓ DOM Manipulation
✓ Event Listeners
✓ Error Handling
✓ Responsive Design

---

## 📚 Documentação Completa

Veja `README.md` para:
- ✓ Estrutura detalhada do código
- ✓ Lógica matemática de conversão
- ✓ Como adicionar novas moedas
- ✓ Alternativas de API
- ✓ Troubleshooting avançado

---

## 🎉 Pronto!

Seu conversor de moedas está **100% funcional** e pronto para uso!

---

**Desenvolvido em JavaScript Puro - Nenhuma dependência externa!**

*Dúvidas? Abra DevTools (F12) e veja o console!* 🔍
