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

Depois abra <http://localhost:3000>. O Guia verifica automaticamente se o Ollama e o modelo estão disponíveis e mostra o diagnóstico no topo da página. Também é possível abrir `Abrir Guia do Mac.command` no Finder; o lançador abre o Ollama, inicia o servidor e abre a página.

Se a porta padrão estiver ocupada, escolha outra antes de iniciar:

```bash
GUIA_PORT=3001 npm start
```

O modelo padrão é `qwen3.5:4b`. Para usar outro modelo:

```bash
GUIA_MODEL=outro-modelo npm start
```

Para abrir o Guia já com um item do Finder como contexto, use uma URL neste formato:

```text
http://localhost:3000/?path=/Users/seu-usuario/Documentos/arquivo.pdf
```

Essa é a ponte usada pela futura Action Extension do Finder. O caminho é validado pelo servidor antes de entrar na conversa.

## Privacidade e ações

O servidor fica acessível somente no próprio Mac. As perguntas e os arquivos são enviados ao Ollama local, não à API da OpenAI. A busca usa nomes dentro da pasta pessoal e ignora itens ocultos, `Library`, `node_modules`, `.git` e `.cache`.

O assistente pode ler arquivos de texto, Markdown, CSV, JSON, código, Word e RTF. PDFs dependem de o macOS já ter indexado o texto. Mover, renomear ou enviar um item ao Lixo exige confirmação na página. O assistente não apaga permanentemente.

Arquivos locais como `.env` e dependências em `node_modules` estão excluídos pelo `.gitignore`.
