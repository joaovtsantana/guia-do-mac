# Action Extension do Finder

Esta pasta contém a primeira ponte nativa entre o Finder e o Guia do Mac.

## Criar o target no Xcode

1. Abra o projeto no Xcode.
2. Adicione um target **Action Extension** para macOS.
3. Dê o nome `FinderAction`.
4. Substitua o `ActionViewController.swift` gerado pelo arquivo desta pasta.
5. Use o `Info.plist` desta pasta no target da extensão.
6. No target da extensão, configure `NSExtensionPrincipalClass` como `$(PRODUCT_MODULE_NAME).ActionViewController`.
7. Compile e execute o app host uma vez para instalar a extensão.
8. No Finder, selecione um arquivo e procure `Perguntar ao Guia` no menu de Quick Actions.

A extensão abre `http://127.0.0.1:3000/?path=...`. Portanto, o servidor do Guia precisa estar rodando antes de usar a ação.
