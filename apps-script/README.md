# Contador privado de plays

Este Apps Script cria uma planilha privada no Google Drive e registra a data e a hora de cada início de reprodução do vídeo. A página não recebe acesso de leitura à planilha.

## Ativar

1. Entre na conta Google onde quer guardar os dados e abra [script.new](https://script.new).
2. Apague o conteúdo inicial e cole o código de `Code.gs`.
3. No seletor de funções, escolha `setup` e clique em **Executar**. Autorize o acesso solicitado. A planilha será criada no seu Drive; o link aparece no registro de execução.
4. Clique em **Implantar → Nova implantação**, escolha **App da Web**, selecione **Executar como: eu** e **Quem pode acessar: qualquer pessoa**. Clique em **Implantar** e autorize a implantação.
5. Copie a URL terminada em `/exec`. Ela já está ligada ao vídeo neste projeto; se criar uma nova implantação, atualize `playTrackerEndpoint` no `wrap-up-2026.js`.

O endpoint público só aceita gravações do evento `play`; não há uma função para ler os dados. A planilha permanece na sua conta e privada até você compartilhá-la.
