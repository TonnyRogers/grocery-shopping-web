@AGENTS.md

## Notas específicas para o Claude Code

- Edite arquivos com as ferramentas Edit/Write (o usuário revisa o diff na IDE), não com `sed`/heredoc no shell.
- Arquivos temporários (API simulada, screenshots, scripts de teste) vão no scratchpad da sessão, nunca dentro do repo.
- Ao terminar uma mudança de UI, informe o que foi verificado visualmente e o que não foi (ex.: interações que o screenshot headless não cobre).
