import { useEffect, useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import { Alert } from 'react-native';
import { FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/appStyles';
import { Livro } from '../types/Livro';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import * as SQLite from '../database/databaseLivros';

export default function TelaLivros() {
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [nota, setNota] = useState(0);
  const [livros, setLivros] = useState<Livro[]>([]);

  const [idSendoEditado, setIdSendoEditado] = useState<string | null>(null);

  const [secretCount, setSecretCount] = useState(0);

  const carregarDadosBanco = async () => {
          const todosOsLivos = await SQLite.selectLivrosData();
          setLivros(todosOsLivos);
  }

  const handleAdicionarLivro = async () => {
    if (titulo.trim() === '' || autor.trim() === '' || nota === 0) {
      Alert.alert('Atenção!', 'Preencha o título, o autor e dê uma nota! ⭐');
      return;
    }

    try {
      if (idSendoEditado) {
        await SQLite.updateLivrosData(titulo, autor, nota, idSendoEditado);
        Alert.alert("Sucesso!", "Item Editado." )
    } else {
      const novoLivro: Livro = {
          id: Date.now().toString(),
          autor: autor,
          titulo: titulo,
          nota: nota,
          lidoEm: new Date().toLocaleDateString('pt-BR')
          };
      await SQLite.createLivroData(novoLivro);
    };
    await carregarDadosBanco();

    Keyboard.dismiss();
    setTitulo('');
    setAutor('');
    setNota(0);
    setIdSendoEditado(null);
  } catch (e) {
        console.error("Erro ao salvar no SQLite:", e);
        Alert.alert("Erro", "Não foi possivel salvar o dado.");
    }
};

  const removerLivro = async (id: string) => {
    try {
      await SQLite.deleteLivroData(id);
      carregarDadosBanco();
    } catch (e) {
      console.error("Erro ao apagar nota:", e);
      Alert.alert("Erro", "Não foi possível apagar este dado.");
    }
  };

  const editarLivro = (id: string) => {
        const livroParaEdicao = livros.find((n) => n.id === id);

        if (livroParaEdicao) {
            setTitulo(livroParaEdicao.titulo);
            setAutor(livroParaEdicao.autor);
            setNota(livroParaEdicao.nota);
            setIdSendoEditado(livroParaEdicao.id);
        }
    };

  const acoesDoLivro = (id: string) => {
    Alert.alert(
            "O que deseja fazer?",
            "Escolha uma das ações abaixo:",
            [
                { text: "Cancelar", style: 'cancel'},
                { 

                    
                    text: "Editar",
                    onPress: () => editarLivro(id)
                },
                {
                    text: "Excluir",
                    onPress: () => removerLivro(id),
                    style: "destructive",
                }
            ]
        )
  };

  const resetarTudo = () => {
    Alert.alert(
      "Limpar dados",
      "Tem certeza que deseja apagar todos os dados?",
      [
        { text: "Cancelar", style: "cancel"},
        {
          text: "Apagar tudo",
          onPress: async () => {
            setLivros([]);
            await SQLite.clearLivroData();
            Alert.alert("Pronto!", "Os dados foram resetados.");
          } ,
          style: "destructive",
        }
      ]
    );
  }

  useEffect(() => {
    carregarDadosBanco();
  }, []);

return (
  <SafeAreaView style={styles.safeArea} edges={['right', 'left', 'bottom']}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Meus Livros</Text>
        </View>
        <FontAwesome5 name='book-reader' style={styles.dCard} size={50} color='#3b82f6'/>
        <View style={styles.content}>
          <Text style={styles.contentTitle}>Novo Livro Lido</Text>

          <TextInput
            style={styles.input}
            placeholder="Título do livro"
            placeholderTextColor="#999"
            value={titulo}
            onChangeText={setTitulo}
          />

          <TextInput
            style={styles.input}
            placeholder="Autor"
            placeholderTextColor="#999"
            value={autor}
            onChangeText={setAutor}
          />

          <Text style={{ marginTop: 10, color: '#666', fontWeight: 'bold' }}>Sua nota:</Text>
          <View style={{ flexDirection: 'row', marginVertical: 15 }}>
            {[1, 2, 3, 4, 5].map((estrela) => (
              <TouchableOpacity 
                key={estrela} 
                onPress={() => setNota(estrela)}
                activeOpacity={0.7}
              >
                <FontAwesome
                  name={estrela <= nota ? "star" : "star-o"}
                  size={35}
                  color={estrela <= nota ? "#FFD700" : "#CCC"}
                  style={{ marginRight: 12 }}
                />
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between'}}>
            <TouchableOpacity 
              style={{...styles.button, flex: 1, marginRight: 20}}
              onPress={handleAdicionarLivro}
            >
              <Text style={styles.buttonText}>{idSendoEditado ? 'Editar Livro da Estante' : 'Adicionar à Estante'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => resetarTudo()}>
              <Text style={styles.dButton}>Apagar Tudo</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.historyArea}>
            <Text style={[styles.contentTitle]}>Meus Livros do Ano</Text>
          </View>
          <FlatList
            data={livros}
            keyExtractor={(item: Livro) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity onLongPress={() => acoesDoLivro(item.id)}>
                <View style={styles.itemNaLista}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemDescricao}>{item.titulo}</Text>
                    <Text style={{ fontSize: 13, color: '#666' }}>{item.autor}</Text>
                  </View>
                  <View style={{ flexDirection: 'row' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FontAwesome 
                        key={s} 
                        name={s <= item.nota ? "star" : "star-o"} 
                        size={14} 
                        color="#FFD700" 
                      />
                    ))}
                  </View>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);
}
