const url = 'https://fakestoreapi.com/products';

export interface Produto {
  id: number;
  titulo: string;
  preco: number;
  descricao: string;
  categoria: string;
  imagem: string;
}

export async function buscarProdutos() {
  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  return await resposta.json();
}

export async function criarProduto(produto: Produto) {
  const resposta = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(converterDadosProduto(dadosProduto)),
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  return await resposta.json();
}

export async function atualizarProduto(id: number, produto: Produto) {
  const resposta = await fetch(`${url}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(produto),
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  return await resposta.json();
}

export async function excluirProduto(id: number) {
  const resposta = await fetch(`${url}/${id}`, {
    method: 'DELETE',
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }
}
