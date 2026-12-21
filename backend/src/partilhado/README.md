# Codigo partilhado do backend

Esta pasta contem implementacoes partilhadas entre os modulos da API. Cada subpasta indica a responsabilidade do codigo; nao representa uma funcionalidade de negocio propria.

- `erros/`: erros padronizados enviados pela API.
- `validacao/`: regras e pipe de validacao dos pedidos.
- `paginacao.ts`: parametros e formato comum das listagens paginadas.
- `resposta.ts`: formato uniforme das respostas HTTP.
- `i18n/`: idioma associado ao pedido.

Os modulos (`auth`, `utilizadores`, `papeis`, etc.) importam daqui quando precisam dessas regras partilhadas, evitando duplicar codigo.
