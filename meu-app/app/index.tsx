import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  SafeAreaView, // Renderiza o conteúdo do aplicativo dentro de uma área segura da tela, evitando que elementos visuais fiquem cobertos por entalhes de câmera, cantos arredondados ou barras do sistema.
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  buscarProdutos,
  criarProduto,
  atualizarProduto as atualizarProdutoNaApi,
  excluirProduto as excluirProdutoNaApi,
  type Produto,
  type DadosProduto,
} from '@/services/produto';

export default function TelaProdutos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [processando, setProcessando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState('');
  const [formularioVisivel, setFormularioVisivel] = useState(false);
  const [idEmEdicao, setIdEmEdicao] = useState<number | null>(null);
  const [titulo, setTitulo] = useState('');
  const [preco, setPreco] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');

  async function carregarProdutos() {
    setProcessando(true);
    setMensagemErro('');

    try {
      const dados = await buscarProdutos();
      setProdutos(dados);
    } catch (erro) {
      setMensagemErro(
        erro instanceof Error ? erro.message : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setProcessando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  function abrirFormularioParaCriacao() {
    setIdEmEdicao(null);
    setTitulo('');
    setPreco('');
    setCategoria('');
    setDescricao('');
    setFormularioVisivel(true);
    setMensagemErro('');
  }

  function abrirFormularioParaEdicao(produto: Produto) {
    setIdEmEdicao(produto.id);
    setTitulo(produto.titulo);
    setPreco(String(produto.preco));
    setCategoria(produto.categoria);
    setDescricao(produto.descricao);
    setFormularioVisivel(true);
    setMensagemErro('');
  }

  function fecharFormulario() {
    setFormularioVisivel(false);
    setIdEmEdicao(null);
  }

  function obterDadosDoFormulario(): DadosProduto | null {
    const precoConvertido = Number(preco.replace(',', '.'));

    if (
      !titulo.trim() ||
      !descricao.trim() ||
      !categoria.trim() ||
      !Number.isFinite(precoConvertido) ||
      precoConvertido <= 0
    ) {
      setMensagemErro('Informe título, descrição, categoria e um preço maior que zero.');
      return null;
    }

    return {
      titulo: titulo.trim(),
      preco: precoConvertido,
      descricao: descricao.trim(),
      categoria: categoria.trim(),
      imagem: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    };
  }

  async function salvarProduto() {
    const dadosDoProduto = obterDadosDoFormulario();

    if (dadosDoProduto === null) {
      return;
    }

    setProcessando(true);
    setMensagemErro('');

    try {
      const produtoCriado = await criarProduto(dadosDoProduto);
      const idJaExiste = produtos.some((produto) => produto.id === produtoCriado.id);
      const produtoComIdUnico = idJaExiste
        ? { ...produtoCriado, id: Date.now() }
        : produtoCriado;

      setProdutos((produtosAtuais) => [produtoComIdUnico, ...produtosAtuais]);
      fecharFormulario();
    } catch (erro) {
      setMensagemErro(
        erro instanceof Error ? erro.message : 'Não foi possível criar o produto.',
      );
    } finally {
      setProcessando(false);
    }
  }

  async function atualizarProduto() {
    if (idEmEdicao === null) {
      return;
    }

    const dadosDoProduto = obterDadosDoFormulario();

    if (dadosDoProduto === null) {
      return;
    }

    setProcessando(true);
    setMensagemErro('');

    try {
      const produtoAtualizado = await atualizarProdutoNaApi(idEmEdicao, dadosDoProduto);
      setProdutos((produtosAtuais) =>
        produtosAtuais.map((produto) =>
          produto.id === idEmEdicao
            ? { ...produto, ...produtoAtualizado, ...dadosDoProduto }
            : produto,
        ),
      );
      fecharFormulario();
    } catch (erro) {
      setMensagemErro(
        erro instanceof Error ? erro.message : 'Não foi possível atualizar o produto.',
      );
    } finally {
      setProcessando(false);
    }
  }

  function confirmarExclusao(produto: Produto) {
    Alert.alert('Excluir produto', `Deseja excluir "${produto.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          void excluirProduto(produto.id);
        },
      },
    ]);
  }

  async function excluirProduto(idProduto: number) {
    setMensagemErro('');

    try {
      await excluirProdutoNaApi(idProduto);
      setProdutos((produtosAtuais) =>
        produtosAtuais.filter((produto) => produto.id !== idProduto),
      );
    } catch (erro) {
      setMensagemErro(
        erro instanceof Error ? erro.message : 'Não foi possível excluir o produto.',
      );
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <FlatList
        contentContainerStyle={estilos.conteudo}
        data={produtos}
        keyExtractor={(produto) => String(produto.id)}
        onRefresh={carregarProdutos}
        refreshing={processando}
        ListHeaderComponent={
          <View>
            <Text style={estilos.tituloPagina}>Produtos</Text>
            <Text style={estilos.subtitulo}>CRUD com Fetch e Fake Store API</Text>

            <View style={estilos.aviso}>
              <Text style={estilos.textoAviso}>
                A API de exemplo simula criação, edição e exclusão. As alterações não ficam
                persistidas no servidor.
              </Text>
            </View>

            {mensagemErro ? (
              <View style={estilos.caixaErro}>
                <Text style={estilos.textoErro}>{mensagemErro}</Text>
                {!formularioVisivel && (
                  <Pressable onPress={carregarProdutos}>
                    <Text style={estilos.textoTentarNovamente}>Tentar novamente</Text>
                  </Pressable>
                )}
              </View>
            ) : null}

            {formularioVisivel ? (
              <View style={estilos.formulario}>
                <Text style={estilos.tituloFormulario}>
                  {idEmEdicao === null ? 'Novo produto' : 'Editar produto'}
                </Text>
                <TextInput
                  accessibilityLabel="Título do produto"
                  editable={!processando}
                  onChangeText={setTitulo}
                  placeholder="Título"
                  style={estilos.campoTexto}
                  value={titulo}
                />
                <TextInput
                  accessibilityLabel="Preço em dólares"
                  editable={!processando}
                  keyboardType="decimal-pad"
                  onChangeText={setPreco}
                  placeholder="Preço em USD"
                  style={estilos.campoTexto}
                  value={preco}
                />
                <TextInput
                  accessibilityLabel="Categoria do produto"
                  editable={!processando}
                  onChangeText={setCategoria}
                  placeholder="Categoria"
                  style={estilos.campoTexto}
                  value={categoria}
                />
                <TextInput
                  accessibilityLabel="Descrição do produto"
                  editable={!processando}
                  multiline
                  onChangeText={setDescricao}
                  placeholder="Descrição"
                  style={[estilos.campoTexto, estilos.campoDescricao]}
                  value={descricao}
                />
                <View style={estilos.acoesFormulario}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={processando}
                    onPress={fecharFormulario}
                    style={[estilos.botao, estilos.botaoSecundario]}>
                    <Text style={estilos.textoBotaoSecundario}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={processando}
                    onPress={idEmEdicao === null ? salvarProduto : atualizarProduto}
                    style={[
                      estilos.botao,
                      estilos.botaoPrimario,
                      processando && estilos.botaoDesabilitado,
                    ]}>
                    {processando ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={estilos.textoBotaoPrimario}>
                        {idEmEdicao === null ? 'Criar produto' : 'Atualizar produto'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={abrirFormularioParaCriacao}
                style={[estilos.botao, estilos.botaoPrimario, estilos.botaoAdicionar]}>
                <Text style={estilos.textoBotaoPrimario}>+ Adicionar produto</Text>
              </Pressable>
            )}

            <Text style={estilos.tituloSecao}>Lista de produtos</Text>
            {processando && produtos.length === 0 ? (
              <View style={estilos.indicadorCarregamento}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={estilos.textoCarregamento}>Carregando produtos...</Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          processando ? null : <Text style={estilos.textoListaVazia}>Nenhum produto encontrado.</Text>
        }
        renderItem={({ item: produto }) => (
          <View style={estilos.cartao}>
            <Image
              source={{ uri: produto.imagem }}
              style={estilos.imagemProduto}
              resizeMode="contain"
            />
            <View style={estilos.detalhesProduto}>
              <Text numberOfLines={2} style={estilos.tituloProduto}>
                {produto.titulo}
              </Text>
              <Text style={estilos.precoProduto}>${produto.preco.toFixed(2)} USD</Text>
              <Text numberOfLines={3} style={estilos.descricaoProduto}>
                {produto.descricao}
              </Text>
              <View style={estilos.acoesCartao}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => abrirFormularioParaEdicao(produto)}
                  style={[estilos.botao, estilos.botaoEditar]}>
                  <Text style={estilos.textoBotaoEditar}>Editar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => confirmarExclusao(produto)}
                  style={[estilos.botao, estilos.botaoExcluir]}>
                  <Text style={estilos.textoBotaoExcluir}>Excluir</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 36,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  tituloPagina: {
    color: '#0f172a',
    fontSize: 30,
    fontWeight: '700',
  },
  subtitulo: {
    color: '#64748b',
    fontSize: 16,
    marginTop: 4,
  },
  aviso: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 18,
    padding: 12,
  },
  textoAviso: {
    color: '#1e40af',
    fontSize: 13,
    lineHeight: 19,
  },
  caixaErro: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    marginTop: 14,
    padding: 12,
  },
  textoErro: {
    color: '#b91c1c',
  },
  textoTentarNovamente: {
    color: '#1d4ed8',
    fontWeight: '600',
    marginTop: 8,
  },
  formulario: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 18,
    padding: 16,
  },
  tituloFormulario: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  campoTexto: {
    backgroundColor: '#fff',
    borderColor: '#cbd5e1',
    borderRadius: 8,
    borderWidth: 1,
    color: '#0f172a',
    marginBottom: 10,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  campoDescricao: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  acoesFormulario: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  botao: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 14,
  },
  botaoPrimario: {
    backgroundColor: '#2563eb',
  },
  textoBotaoPrimario: {
    color: '#fff',
    fontWeight: '600',
  },
  botaoSecundario: {
    backgroundColor: '#f1f5f9',
  },
  textoBotaoSecundario: {
    color: '#334155',
    fontWeight: '600',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  botaoAdicionar: {
    alignSelf: 'flex-start',
    marginTop: 18,
  },
  tituloSecao: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 24,
  },
  indicadorCarregamento: {
    alignItems: 'center',
    padding: 24,
  },
  textoCarregamento: {
    color: '#64748b',
    marginTop: 8,
  },
  textoListaVazia: {
    color: '#64748b',
    paddingVertical: 20,
    textAlign: 'center',
  },
  cartao: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
    padding: 14,
  },
  imagemProduto: {
    height: 110,
    width: 90,
  },
  detalhesProduto: {
    flex: 1,
  },
  tituloProduto: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '600',
  },
  precoProduto: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  descricaoProduto: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  acoesCartao: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  botaoEditar: {
    backgroundColor: '#eff6ff',
  },
  textoBotaoEditar: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  botaoExcluir: {
    backgroundColor: '#fef2f2',
  },
  textoBotaoExcluir: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
