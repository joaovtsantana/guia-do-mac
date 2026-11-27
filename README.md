# Guia do Mac

Assistente local em português para aprender a usar o Mac e encontrar arquivos pelo nome.

## Requisitos

- macOS
- Node.js e npm
- Ollama para macOS
- Modelo `qwen3.5:4b` baixado no Ollama

## Iniciar

No Terminal, dentro desta pasta:

```bash
npm start
```

Depois abra <http://localhost:3000>. Também é possível abrir `Abrir Guia do Mac.command` no Finder; o lançador abre o Ollama, inicia o servidor e abre a página.

## Privacidade e ações

O servidor fica acessível somente no próprio Mac. As perguntas e os arquivos são enviados ao Ollama local, não à API da OpenAI. A busca usa nomes dentro da pasta pessoal e ignora itens ocultos, `Library`, `node_modules`, `.git` e `.cache`.

O assistente pode ler arquivos de texto, Markdown, CSV, JSON, código, Word e RTF. PDFs dependem de o macOS já ter indexado o texto. Mover, renomear ou enviar um item ao Lixo exige confirmação na página. O assistente não apaga permanentemente.

Arquivos locais como `.env` e dependências em `node_modules` estão excluídos pelo `.gitignore`.
