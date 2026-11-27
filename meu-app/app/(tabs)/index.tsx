import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  type Product,
  type ProductInput,
} from '@/services/products';

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function openCreateForm() {
    setEditingId(null);
    setTitle('');
    setPrice('');
    setDescription('');
    setFormVisible(true);
    setErrorMessage('');
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setTitle(product.title);
    setPrice(String(product.price));
    setDescription(product.description);
    setFormVisible(true);
    setErrorMessage('');
  }

  function closeForm() {
    setFormVisible(false);
    setEditingId(null);
  }

  async function handleSave() {
    const parsedPrice = Number(price.replace(',', '.'));

    if (!title.trim() || !description.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('Informe título, descrição e um preço maior que zero.');
      return;
    }

    const productData: ProductInput = {
      title: title.trim(),
      price: parsedPrice,
      description: description.trim(),
      image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
      category: 'electronics',
    };

    setSaving(true);
    setErrorMessage('');

    try {
      if (editingId === null) {
        // A Fake Store API simula o POST; manter o resultado no estado permite vê-lo na tela.
        const createdProduct = await createProduct(productData);
        const idAlreadyExists = products.some((product) => product.id === createdProduct.id);
        const productWithUniqueId = idAlreadyExists
          ? { ...createdProduct, id: Date.now() }
          : createdProduct;

        setProducts((currentProducts) => [productWithUniqueId, ...currentProducts]);
      } else {
        const updatedProduct = await updateProduct(editingId, productData);
        setProducts((currentProducts) =>
          currentProducts.map((product) =>
            product.id === editingId ? { ...product, ...updatedProduct, ...productData } : product,
          ),
        );
      }

      closeForm();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível salvar o produto.',
      );
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(product: Product) {
    Alert.alert('Excluir produto', `Deseja excluir "${product.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          void handleDelete(product.id);
        },
      },
    ]);
  }

  async function handleDelete(id: number) {
    setErrorMessage('');

    try {
      await deleteProduct(id);
      setProducts((currentProducts) => currentProducts.filter((product) => product.id !== id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Não foi possível excluir o produto.',
      );
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={products}
        keyExtractor={(item) => String(item.id)}
        onRefresh={loadProducts}
        refreshing={loading}
        ListHeaderComponent={
          <View>
            <Text style={styles.heading}>Produtos</Text>
            <Text style={styles.subtitle}>CRUD com Fetch e Fake Store API</Text>

            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                A API de exemplo simula criação, edição e exclusão. As alterações não ficam
                persistidas no servidor.
              </Text>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
                {!formVisible && (
                  <Pressable onPress={loadProducts}>
                    <Text style={styles.retryText}>Tentar novamente</Text>
                  </Pressable>
                )}
              </View>
            ) : null}

            {formVisible ? (
              <View style={styles.form}>
                <Text style={styles.formTitle}>
                  {editingId === null ? 'Novo produto' : 'Editar produto'}
                </Text>
                <TextInput
                  accessibilityLabel="Título do produto"
                  editable={!saving}
                  onChangeText={setTitle}
                  placeholder="Título"
                  style={styles.input}
                  value={title}
                />
                <TextInput
                  accessibilityLabel="Preço em dólares"
                  editable={!saving}
                  keyboardType="decimal-pad"
                  onChangeText={setPrice}
                  placeholder="Preço em USD"
                  style={styles.input}
                  value={price}
                />
                <TextInput
                  accessibilityLabel="Descrição do produto"
                  editable={!saving}
                  multiline
                  onChangeText={setDescription}
                  placeholder="Descrição"
                  style={[styles.input, styles.descriptionInput]}
                  value={description}
                />
                <View style={styles.formActions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={saving}
                    onPress={closeForm}
                    style={[styles.button, styles.secondaryButton]}>
                    <Text style={styles.secondaryButtonText}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={saving}
                    onPress={handleSave}
                    style={[styles.button, styles.primaryButton, saving && styles.disabledButton]}>
                    {saving ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.primaryButtonText}>Salvar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={openCreateForm}
                style={[styles.button, styles.primaryButton, styles.addButton]}>
                <Text style={styles.primaryButtonText}>+ Adicionar produto</Text>
              </Pressable>
            )}

            <Text style={styles.sectionTitle}>Lista de produtos</Text>
            {loading && products.length === 0 ? (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.loadingText}>Carregando produtos...</Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? null : <Text style={styles.emptyText}>Nenhum produto encontrado.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="contain" />
            <View style={styles.productDetails}>
              <Text numberOfLines={2} style={styles.productTitle}>
                {item.title}
              </Text>
              <Text style={styles.productPrice}>${item.price.toFixed(2)} USD</Text>
              <Text numberOfLines={3} style={styles.productDescription}>
                {item.description}
              </Text>
              <View style={styles.cardActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openEditForm(item)}
                  style={[styles.button, styles.editButton]}>
                  <Text style={styles.editButtonText}>Editar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => confirmDelete(item)}
                  style={[styles.button, styles.deleteButton]}>
                  <Text style={styles.deleteButtonText}>Excluir</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
    paddingBottom: 36,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  heading: {
    color: '#0f172a',
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 16,
    marginTop: 4,
  },
  notice: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 18,
    padding: 12,
  },
  noticeText: {
    color: '#1e40af',
    fontSize: 13,
    lineHeight: 19,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    marginTop: 14,
    padding: 12,
  },
  errorText: {
    color: '#b91c1c',
  },
  retryText: {
    color: '#1d4ed8',
    fontWeight: '600',
    marginTop: 8,
  },
  form: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0',
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 18,
    padding: 16,
  },
  formTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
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
  descriptionInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 14,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f1f5f9',
  },
  secondaryButtonText: {
    color: '#334155',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  addButton: {
    alignSelf: 'flex-start',
    marginTop: 18,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 24,
  },
  loading: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#64748b',
    marginTop: 8,
  },
  emptyText: {
    color: '#64748b',
    paddingVertical: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
    padding: 14,
  },
  productImage: {
    height: 110,
    width: 90,
  },
  productDetails: {
    flex: 1,
  },
  productTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '600',
  },
  productPrice: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  productDescription: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  editButton: {
    backgroundColor: '#eff6ff',
  },
  editButtonText: {
    color: '#1d4ed8',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
  },
  deleteButtonText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
