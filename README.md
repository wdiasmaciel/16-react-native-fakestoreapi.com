# Exemplo CRUD em React Native

Aplicativo Expo que demonstra as operações CRUD de produtos usando `fetch` e a
[Fake Store API](https://fakestoreapi.com/products/).

## Executar

```bash
cd meu-app
npm install
npm start
```

## Operações demonstradas

- **Read:** `GET /products` carrega e atualiza a lista.
- **Create:** `POST /products` envia um novo produto.
- **Update:** `PUT /products/:id` atualiza o produto selecionado.
- **Delete:** `DELETE /products/:id` exclui o produto selecionado.

As operações de escrita da Fake Store API são simuladas e não ficam salvas no
servidor. Por isso, o aplicativo também atualiza a lista local para demonstrar
o resultado até a tela ser carregada novamente.