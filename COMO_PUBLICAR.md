# 🚀 Como hospedar no Vercel — Passo a Passo

## O que você vai precisar
- Computador (Windows, Mac ou Linux)
- Conta no GitHub (gratuita) → github.com
- Conta no Vercel (gratuita) → vercel.com

---

## PARTE 1 — Preparar os arquivos no seu computador

### 1. Instale o Node.js
Acesse **nodejs.org** e baixe a versão LTS (botão verde grande).
Instale normalmente. Isso também instala o `npm`.

### 2. Extraia a pasta do projeto
- Baixe o arquivo `meus-apps.zip` que você recebeu
- Extraia em algum lugar fácil, como `Documentos/meus-apps`

### 3. Abra o Terminal na pasta do projeto
**Windows:** Clique com botão direito dentro da pasta → "Abrir no Terminal"
**Mac:** Arraste a pasta para o Terminal, ou use Finder → clique direito → "Nova aba do terminal aqui"

### 4. Instale as dependências
No terminal, digite:
```
npm install
```
Aguarde terminar (pode demorar 1-2 minutos na primeira vez).

### 5. Teste localmente (opcional mas recomendado)
```
npm start
```
O app vai abrir no seu navegador em `http://localhost:3000`
Se estiver funcionando, pressione `Ctrl+C` no terminal para parar.

---

## PARTE 2 — Colocar o código no GitHub

### 6. Crie uma conta no GitHub
Acesse **github.com** → Sign up → crie uma conta gratuita.

### 7. Crie um novo repositório
- Clique no `+` no canto superior direito → "New repository"
- Nome: `meus-apps` (ou qualquer nome)
- Deixe como **Public** (necessário para o Vercel gratuito)
- Clique em **"Create repository"**

### 8. Instale o Git (se não tiver)
Acesse **git-scm.com** e instale.

### 9. Envie o código para o GitHub
No terminal, dentro da pasta `meus-apps`, rode os comandos abaixo
um por um (substitua `SEU_USUARIO` pelo seu usuário do GitHub):

```
git init
git add .
git commit -m "primeiro commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/meus-apps.git
git push -u origin main
```

---

## PARTE 3 — Publicar no Vercel

### 10. Crie uma conta no Vercel
Acesse **vercel.com** → clique em "Sign Up" → escolha **"Continue with GitHub"**
Isso conecta os dois serviços automaticamente.

### 11. Importe o projeto
- No painel do Vercel, clique em **"Add New… → Project"**
- Você verá seu repositório `meus-apps` listado
- Clique em **"Import"**

### 12. Configure o deploy
O Vercel detecta que é um projeto React automaticamente.
Não precisa mudar nada. Clique em **"Deploy"**.

### 13. Aguarde o deploy
Leva cerca de 1-2 minutos. Quando terminar, você verá:
✅ **"Congratulations! Your project has been deployed."**

### 14. Acesse seu app
O Vercel vai gerar um link como:
`https://meus-apps-seunome.vercel.app`

**Esse é o link do seu app!** Funciona em qualquer celular.

---

## PARTE 4 — Adicionar na tela inicial do celular

### iPhone (Safari)
1. Abra o link no **Safari** (não funciona em outros navegadores no iPhone)
2. Toque no botão de compartilhar (⬆️ na barra inferior)
3. Role para baixo e toque em **"Adicionar à Tela de Início"**
4. Dê um nome e toque em **"Adicionar"**
5. O ícone aparece na tela principal como um app normal ✅

### Android (Chrome)
1. Abra o link no **Chrome**
2. Toque nos 3 pontinhos (⋮) no canto superior direito
3. Toque em **"Adicionar à tela inicial"**
4. Confirme e pronto ✅

---

## PARTE 5 — Atualizar o app no futuro

Quando você quiser fazer alguma mudança no app, basta:
1. Editar os arquivos na pasta `meus-apps`
2. No terminal, rodar:
```
git add .
git commit -m "descricao da mudança"
git push
```
O Vercel detecta automaticamente e publica a nova versão em ~1 minuto.

---

## ⚠️ Observação importante sobre os dados

Atualmente os dados (transações, contas, manutenções) ficam salvos
apenas na memória do navegador — se fechar o app, os dados se perdem.

Para salvar os dados permanentemente, o próximo passo seria adicionar
`localStorage` ao código, que salva tudo no próprio celular, sem precisar
de servidor ou banco de dados. Avise quando quiser fazer isso!

---

## 🆘 Problemas comuns

| Problema | Solução |
|---|---|
| `npm install` dá erro | Verifique se o Node.js está instalado: `node --version` |
| Erro no `git push` | Confirme que o repositório foi criado no GitHub |
| App não aparece no Vercel | Verifique se o repositório é público |
| No iPhone não aparece "Adicionar à Tela de Início" | Use o Safari, não o Chrome |
