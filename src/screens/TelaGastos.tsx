import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Alert } from 'react-native';
import { FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/appStyles';
import { Gasto } from '../types/Gasto';
import * as SQLite from '../database/databaseGastos';
import * as SQLiteSaldo from '../database/databaseSaldo';


export default function TelaGastos() {
  const [secretCount, setSecretCount] = useState(0);
  const [isEditingSaldo, setIsEditingSaldo] = useState(false);
  const [novoSaldoInput, setNovoSaldoInput] = useState('');

  const [idSendoEditado, setIdSendoEditado] = useState<string | null>(null);

  const [saldo, setSaldo] = useState(0);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [gastos, setGastos] = useState<Gasto[]>([]);

const carregarDadosBanco = async () => {
    try {
      const listaGastos = await SQLite.selectGastosData();
      const saldo = await SQLiteSaldo.selectSaldoDoBanco();
      
      setGastos(listaGastos);
      
      const totalGasto = listaGastos.reduce((acc, item) => acc + item.valor, 0);
      setSaldo(saldo - totalGasto);
      
    } catch (e) {
      console.error("Erro ao carregar dados financeiros:", e);
    }
  };

  const handleAdicionarGasto = async () => {
    if (descricao.trim() === '' || valor.trim() === '') {
      Alert.alert('Atenção!', 'Preencha todos os campos!');
      return;
    }
    const valorGasto = parseFloat(valor);

    if (isNaN(valorGasto)) {
      Alert.alert('Erro!', 'O valor digitado não é um número válido.');
      return;
    }

    try {
      if (idSendoEditado) {
        await SQLite.updateGastoData(
          idSendoEditado, descricao, valorGasto
        );        
          Alert.alert("Sucesso!", "Item Editado." )
      } else {
        const novoGasto: Gasto = {
          id: Date.now().toString(),
          descricao: descricao,
          valor: valorGasto
        }
        await SQLite.createGastoData(novoGasto.id, novoGasto.descricao, novoGasto.valor);
      };
      await carregarDadosBanco();
    } catch (e) {
        console.error("Erro ao salvar no SQLite:", e);
        Alert.alert("Erro", "Não foi possivel salvar o dado.");
    }

    Keyboard.dismiss();

    setDescricao('');
    setValor('');
    setIdSendoEditado(null);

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
            setGastos([]);
            setSaldo(0);
            await SQLite.clearGastosData();
            await SQLiteSaldo.clearSaldoData();
            Alert.alert("Pronto!", "Os dados foram resetados.");
          } ,
          style: "destructive",
        }
      ]
    );
  };

  const removerGasto = async (id: string) => {

    try {
      await SQLite.deleteGastoData(id);
      await carregarDadosBanco();
    } catch (e) {
        console.error("Erro ao apagar nota:", e);
        Alert.alert("Erro", "Não foi possível apagar este dado.");
    }
  };

    const editarGasto = (id: string) => {
        const gastoASerEditado = gastos.find((n) => n.id === id);

        if (gastoASerEditado) {
            setDescricao(gastoASerEditado.descricao);
            setValor(gastoASerEditado.valor.toFixed(2));
            setIdSendoEditado(gastoASerEditado.id);
            setSaldo(saldo+gastoASerEditado.valor);
        };
    };


    const confirmarDelecao = (id: string) => {
      Alert.alert(
          "O que deseja fazer?",
          "Escolha uma das ações abaixo:",
          [
              { text: "Cancelar", style: 'cancel'},
              {                   
                  text: "Editar",
                  onPress: () => editarGasto(id)
              },
              {
                  text: "Excluir",
                  onPress: () => removerGasto(id),
                  style: "destructive",
              }
          ]
        );
  };

  useEffect(() => {
    carregarDadosBanco();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['right', 'left', 'bottom']}>
      <TouchableWithoutFeedback onPress={() => {
            Keyboard.dismiss();
            setIsEditingSaldo(false);
        }}>
        <KeyboardAvoidingView
            style={{flex: 1}}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Minha Carteira</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardLabel}>Saldo Atual (toque para editar)</Text>
                {isEditingSaldo ? (
                <View style={styles.editSaldoContainer}>
                    <TextInput
                    style={styles.inputSaldo}
                    placeholder="Digite o novo saldo"
                    keyboardType="numeric"
                    value={novoSaldoInput}
                    onChangeText={setNovoSaldoInput}
                    autoFocus
                    />
                    <TouchableOpacity
                    style={styles.saveButton}
                    onPress={async () => {
                        const valorFormatado = parseFloat(novoSaldoInput);
                        if (!isNaN(valorFormatado)) {
                            await SQLiteSaldo.updateSaldoNoBanco(valorFormatado);
                            await carregarDadosBanco();
                            setIsEditingSaldo(false);
                            setNovoSaldoInput('');
                        }
                    }}
                    >
                    <Text style={{color: '#fff'}}>OK</Text>
                    </TouchableOpacity>
                </View>
                ): (
                <TouchableOpacity onPress={() => setIsEditingSaldo(true)}>
                    <Text style={[
                    styles.cardValue,
                    { color: saldo >= 0 ? '#2e7d32' : '#d32f2f'}
                    ]}>
                    R$ {saldo.toFixed(2)}
                    </Text>
                </TouchableOpacity>
                )}
            </View>

            <View style={styles.content}>
                <Text style={styles.contentTitle}>Novo Lançamento</Text>

                <TextInput
                style={styles.input}
                placeholder="Descrição"
                placeholderTextColor="#999"
                value={descricao || ''}
                onChangeText={setDescricao}
                />

                <TextInput
                style={styles.input}
                placeholder="Valor (ex: 50.00)"
                placeholderTextColor="#999"
                value={valor || ''}
                onChangeText={setValor}
                keyboardType="numeric"
                />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between'}}>
                  <TouchableOpacity 
                  style={{...styles.button, flex: 1, marginRight: 20}}
                  onPress={handleAdicionarGasto}
                  >
                  <Text style={styles.buttonText}>Adicionar à Carteira</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => resetarTudo()}>
                    <Text style={styles.dButton}>Apagar tudo</Text>
                  </TouchableOpacity> 
                </View>         

                <View style={styles.historyArea}>
                  <Text style={styles.contentTitle}>Histórico de gastos:</Text>
                </View>
                <FlatList
                  data={[...gastos].reverse()}
                  keyExtractor={(item: Gasto) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity onLongPress={() => confirmarDelecao(item.id)}>
                    <View style={styles.itemNaLista}>
                        <Text style={styles.itemDescricao}>{item.descricao}</Text>
                        <Text style={styles.itemValor}>
                        R$ {item.valor.toFixed(2)}
                        </Text>
                    </View>
                    </TouchableOpacity>
                )}
                contentContainerStyle={{paddingBottom: 40}}
                />
            </View>
            <StatusBar style="auto" />
            </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}
