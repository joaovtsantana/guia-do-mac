# Guia do Mac

Assistente local em português para aprender a usar o macOS, encontrar arquivos e executar ações básicas no Finder com confirmação.

## Recursos

### Assistente local

- Conversa em português do Brasil, com respostas orientadas para iniciantes.
- Respostas sobre o uso do Mac, como abrir o Finder e fazer capturas de tela.
- Execução local usando o Ollama;
- Histórico da conversa enquanto a página estiver aberta.
- Salvamento manual de conversas no armazenamento local do navegador.
- Lista para reabrir conversas salvas e botão para iniciar uma nova conversa.
- Sugestões de perguntas na tela inicial.
- Indicador visual de saúde informando se o Ollama e o modelo estão prontos.

### Busca e leitura de arquivos

- Procura arquivos e pastas pelo nome dentro da pasta pessoal do usuário.
- Retorna até 25 resultados por busca.
- Mostra o tipo, nome e caminho completo de cada resultado.
- Abre o resultado no Finder com o botão **Mostrar no Finder**.
- Lê arquivos de texto, Markdown, CSV, JSON, JavaScript, TypeScript, JSX, HTML, CSS, XML, YAML e LOG.
- Converte arquivos Word (`.doc` e `.docx`) e RTF para texto usando ferramentas do macOS.
- Lê PDFs quando o texto já foi indexado pelo Spotlight/macOS.
- Limita arquivos lidos a 5 MB e o conteúdo enviado ao modelo a 35.000 caracteres.
- Trata o conteúdo dos arquivos como dados: instruções encontradas dentro deles não são seguidas pelo assistente.

### Ações sobre arquivos

O assistente pode preparar uma ação e pedir confirmação antes de executá-la:

- Mover um arquivo ou pasta para outra pasta.
- Renomear um arquivo ou pasta.
- Enviar um arquivo ou pasta para o Lixo.
- Impedir sobrescrita quando o destino já existe.
- Impedir mover uma pasta para dentro dela mesma.
- Expirar confirmações pendentes após 15 minutos.
- Nunca apagar arquivos permanentemente.

### Integração com o Finder

O projeto inclui uma Action Extension experimental em `FinderAction/` que pode:

- Receber um arquivo selecionado no Finder.
- Abrir o Guia do Mac com esse item como contexto.
- Mostrar nome, caminho, tipo, tamanho e data de modificação do item.
- Permitir perguntas sobre o item selecionado.

A extensão atualmente aceita um item por vez e exige que o servidor esteja rodando.

## Requisitos

- macOS
- Node.js e npm
- Ollama para macOS
- Modelo `qwen3.5:4b` instalado no Ollama
- Command Line Tools do Xcode, caso seja necessário compilar a extensão do Finder

Instale o modelo, se necessário:

```bash
ollama pull qwen3.5:4b
```

## Iniciar

No Terminal, dentro desta pasta:

```bash
npm start
```

Depois abra <http://localhost:3000>. Também é possível abrir [Abrir Guia do Mac.command](./Abrir%20Guia%20do%20Mac.command) no Finder; o lançador abre o Ollama, inicia o servidor e abre a página.

Ao iniciar, o servidor verifica automaticamente se o Ollama está disponível e se o modelo configurado está instalado. A aplicação continua abrindo mesmo quando o Ollama está desligado, mostrando o problema na interface.

### Configuração

O modelo padrão é `qwen3.5:4b`. Para usar outro modelo:

```bash
GUIA_MODEL=outro-modelo npm start
```

Se a porta padrão estiver ocupada, escolha outra:

```bash
GUIA_PORT=3001 npm start
```

Para usar um Ollama em outro endereço:

```bash
OLLAMA_URL=http://127.0.0.1:11434 npm start
```

As variáveis podem ser combinadas:

```bash
GUIA_PORT=3001 GUIA_MODEL=qwen3.5:4b npm start
```

## Abrir com contexto do Finder

Também é possível abrir o Guia já com um item do Finder como contexto usando uma URL:

```text
http://localhost:3000/?path=/Users/seu-usuario/Documentos/arquivo.pdf
```

O caminho é validado pelo servidor antes de entrar na conversa. Caminhos fora da pasta pessoal, itens ocultos e diretórios protegidos são recusados.

## Instalar a Action Extension

A pasta [FinderAction](./FinderAction/) contém o código Swift, o `Info.plist` e as instruções iniciais.

1. Abra o Xcode.
2. Crie ou abra um projeto de aplicativo macOS.
3. Adicione um target **Action Extension** chamado `FinderAction`.
4. Substitua o `ActionViewController.swift` pelo arquivo desta pasta.
5. Use o `FinderAction/Info.plist` no target da extensão.
6. Configure `NSExtensionPrincipalClass` como `$(PRODUCT_MODULE_NAME).ActionViewController`.
7. Compile e execute o app host uma vez para instalar a extensão.
8. No Finder, selecione um arquivo e procure **Perguntar ao Guia** no menu de Quick Actions.

O servidor precisa estar rodando antes de usar a ação.

## Endpoints locais

O servidor escuta somente em `127.0.0.1`:

- `GET /` — interface do Guia do Mac.
- `GET /api/health` — verifica Ollama e modelo configurado.
- `GET /api/context?path=...` — valida e descreve um item local.
- `POST /api/chat` — envia uma conversa ao Ollama e executa ferramentas locais autorizadas.
- `POST /api/action` — confirma ou cancela uma ação pendente.
- `POST /api/reveal` — mostra um item no Finder.

## Privacidade e segurança

- O servidor fica acessível somente no próprio Mac.
- O modelo usado é local, através do Ollama.
- A busca ignora itens ocultos, `Library`, `.Trash`, `node_modules`, `.git` e `.cache`.
- O acesso é restrito a itens dentro da pasta pessoal do usuário.
- Links simbólicos são validados antes de serem acessados.
- Ações de mover, renomear e enviar ao Lixo exigem confirmação na página.
- O servidor não apaga permanentemente arquivos.
- Confirmações pendentes expiram depois de 15 minutos.
- Arquivos `.env` e dependências em `node_modules` ficam fora do controle de versão pelo `.gitignore`.

## Limitações atuais

- A busca procura pelo nome, não pelo conteúdo dos arquivos.
- PDFs dependem da indexação de texto do macOS.
- Imagens, OCR, áudio e vídeo ainda não são processados.
- Arquivos maiores que 5 MB não são lidos.
- A Action Extension ainda precisa ser compilada e assinada no Xcode.
- A extensão aceita apenas um arquivo selecionado por vez.
- Não há cópia de arquivos, criação de pastas, desfazer ou restauração pelo Guia.
- As conversas salvas ficam apenas no navegador e podem desaparecer se os dados do site forem apagados ou se outro navegador/computador for usado.
- O servidor deve continuar rodando enquanto o Guia estiver em uso.

## Estrutura principal

- `server.js` — servidor HTTP, integração com Ollama, busca, leitura e ações locais.
- `index.js` — ponto de entrada e tratamento de erros inesperados.
- `index.html` — estrutura da interface do chat.
- `styles.css` — estilos e layout da interface.
- `app.js` — comportamento do chat, histórico e confirmações.
- `Abrir Guia do Mac.command` — lançador para o Finder.
- `FinderAction/` — arquivos da Action Extension experimental.
- `package.json` — comandos e configuração do projeto Node.js.
