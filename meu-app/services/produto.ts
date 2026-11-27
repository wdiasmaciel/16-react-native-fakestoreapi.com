const urlDaApi = 'https://fakestoreapi.com/products';

export interface Produto {
  id: number;
  titulo: string;
  preco: number;
  descricao: string;
  categoria: string;
  imagem: string;
}

/*
 * Em TypeScript, o Omit<Type, Keys> é um tipo utilitário que 
 * cria um novo tipo pegando todas as propriedades de Type e 
 * removendo as chaves especificadas em Keys. Ele funciona apenas 
 * em tempo de compilação e evita duplicar interfaces ou tipos 
 * semelhantes.
 */
export type DadosProduto = Omit<Produto, 'id'>;

interface ProdutoDaApi {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

function converterProduto(produtoDaApi: ProdutoDaApi): Produto {
  return {
    id: produtoDaApi.id,
    titulo: produtoDaApi.title,
    preco: produtoDaApi.price,
    descricao: produtoDaApi.description,
    categoria: produtoDaApi.category,
    imagem: produtoDaApi.image,
  };
}

function converterDadosProduto(produto: DadosProduto): Omit<ProdutoDaApi, 'id'> {
  return {
    title: produto.titulo,
    price: produto.preco,
    description: produto.descricao,
    category: produto.categoria,
    image: produto.imagem,
  };
}

export async function buscarProdutos(): Promise<Produto[]> {
  const resposta = await fetch(urlDaApi);

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  const produtosDaApi = (await resposta.json()) as ProdutoDaApi[];
  return produtosDaApi.map(converterProduto);
}

export async function criarProduto(produto: DadosProduto): Promise<Produto> {
  const resposta = await fetch(urlDaApi, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(converterDadosProduto(produto)),
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  const produtoCriado = (await resposta.json()) as ProdutoDaApi;
  return converterProduto(produtoCriado);
}

export async function atualizarProduto(
  id: number,
  produto: DadosProduto,
): Promise<Produto> {
  const resposta = await fetch(`${urlDaApi}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(converterDadosProduto(produto)),
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }

  const produtoAtualizado = (await resposta.json()) as ProdutoDaApi;
  return converterProduto(produtoAtualizado);
}

export async function excluirProduto(id: number): Promise<void> {
  const resposta = await fetch(`${urlDaApi}/${id}`, {
    method: 'DELETE',
  });

  if (!resposta.ok) {
    throw new Error(`A requisição falhou (HTTP ${resposta.status}).`);
  }
}
