import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, ScrollView, Modal, Keyboard } from 'react-native';
import { Alert } from 'react-native';
import { FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../styles/appStyles';
import { Diario } from '../types/Diario';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import {Video, ResizeMode} from 'expo-av';
import * as SQLite from '../database/databaseDiario';

export default function TelaDiario() {

    const [secretCount, setSecretCount] = useState(0);
    const [texto, setTexto] = useState<string>(''); 
    const [notas, setNotas] = useState<Diario[]>([]);
    const [titulo, setTitulo] = useState<string>('');
    const coresPostit = [ '#FFECB3', '#A6D6E8', '#F8BBD0', '#C8E6C9', '#FFF9C4'];
    const [notaAberta, setNotaAberta] = useState<Diario | null>(null);

    const [idSendoEditado, setIdSendoEditado] = useState<string | null>(null);
    const [_, setCorSendoEditada] = useState<string | null>(null);

    const [mostrarVideo, setMostrarVideo] = useState(false);

    const carregarDadosBanco = async () => {
        const todasAsNotas = await SQLite.selectDiarioData();
        setNotas(todasAsNotas);
    }

    const handleAdicionarNota = async () => {
        if (texto.trim() === '' || titulo.trim() === '') {
            Alert.alert('Atenção!', 'Não há pensamentos na minha mesa. Coloque pensamentos ai.');
            return;
        }

        try {
            if (idSendoEditado) {
                await SQLite.updateDiarioData(titulo, texto, idSendoEditado);
                Alert.alert("Sucesso!", "Item Editado." )
            } else {
            const corSorteada = coresPostit[Math.floor(Math.random() * coresPostit.length)];
    
            const novaNota: Diario = {
                id: Date.now().toString(),
                titulo: titulo,
                texto: texto,
                data: new Date().toLocaleString('pt-BR'),
                cor: corSorteada,
            };
            await SQLite.createDiarioData(
                novaNota.id,
                novaNota.titulo,
                novaNota.texto,
                novaNota.data,
                novaNota.cor,
            );
        }
        await carregarDadosBanco();

        Keyboard.dismiss();
    
        setTitulo('');
        setTexto('');
        setIdSendoEditado(null);
        setCorSendoEditada(null);
        } catch (e) {
            console.error("Erro ao salvar no SQLite:", e);
            Alert.alert("Erro", "Não foi possivel salvar o dado.");
        }
    };  
    
    const removerNota = async (id: string) => {
        try {
            await SQLite.deleteDiarioData(id);
            await carregarDadosBanco();
        } catch(e) {
            console.error("Erro ao apagar nota:", e);
            Alert.alert("Erro", "Não foi possível apagar este dado.");
        }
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
                    setNotas([]);
                    await SQLite.clearDiarioData();
                    Alert.alert("Pronto!", "Os dados foram resetados.");
                    } ,
                    style: "destructive",
                }
                ]
            );
            };


    const editarNota = (id: string) => {
        const notaParaEdicao = notas.find((n) => n.id === id);

        if (notaParaEdicao) {
            setTitulo(notaParaEdicao.titulo);
            setTexto(notaParaEdicao.texto);
            setIdSendoEditado(notaParaEdicao.id);
            setCorSendoEditada(notaParaEdicao.cor);
        }
    }

    const acoesDaNota = (id: string) => {
        Alert.alert(
            "O que deseja fazer?",
            "Escolha uma das ações abaixo:",
            [
                { text: "Cancelar", style: 'cancel'},
                { 

                    
                    text: "Editar",
                    onPress: () => editarNota(id)
                },
                {
                    text: "Excluir",
                    onPress: () => removerNota(id),
                    style: "destructive",
                }
            ]
        );
    };

    useEffect(() => {
        carregarDadosBanco();
    },[])

    return (
        <SafeAreaView style={styles.safeArea} edges={['right', 'left', 'bottom']}>
            <KeyboardAvoidingView
                style={{flex: 1}}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Meus Pensamentos</Text>
                    </View>
                <FontAwesome5 name='book' style={styles.dCard} size={50} color='#3b82f6'/>
                <View style={styles.content}>
                    <TextInput 
                        style={styles.input}
                        placeholder="Titulo"
                        placeholderTextColor="#999"
                        value={titulo}
                        onChangeText={setTitulo}
                    >
                    </TextInput>

                    <TextInput 
                        style={styles.diaryInput}
                        placeholder="No que está pensando?"
                        placeholderTextColor="#999"
                        multiline={true}
                        value={texto}
                        onChangeText={setTexto}
                    >
                    </TextInput>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10}}>
                        <TouchableOpacity
                            style={{...styles.button, flex: 1, marginRight: 20}}
                            onPress={handleAdicionarNota}
                            >
                            <Text style={styles.buttonText}>{idSendoEditado ? "Aplicar Alterações" : "Adicionar ao Diário"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.dButton}
                            onPress={() => resetarTudo()}
                            >
                            <Text style={styles.dButtonText}>Apagar Tudo</Text>
                        </TouchableOpacity>

                    </View>    
                        <FlatList
                            data={notas}
                            keyExtractor={(item) => item.id}
                            numColumns={1}
                            renderItem={({item, index}) => {

                                return (
                                    <TouchableOpacity onLongPress={() => acoesDaNota(item.id)}
                                        style={[styles.diarioCard, { borderLeftColor: item.cor }]}
                                        onPress={() => setNotaAberta(item)}
                                    >   
                                        <View style={styles.diarioHeader}>
                                            <Text style={styles.diarioTitulo}>{item.titulo}</Text>
                                            <Text style={styles.diarioData}>{item.data.split(',')[0]}</Text>
                                        </View>
                                        <Text style={styles.diarioPreview} numberOfLines={2}>
                                            {item.texto}
                                        </Text>
                                    </TouchableOpacity>
                                )
                        }}/>
                        <Modal
                            visible={notaAberta !== null}
                            animationType="slide"
    
                            transparent={true}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalContent}>
                                    {notaAberta && (
                                        <>
                                            <Text style={styles.modalTitle}>{notaAberta.titulo}</Text>
                                            <Text style={styles.modalDate}>{notaAberta.data}</Text>
                                            
                                            <ScrollView style={{ marginVertical: 15 }}>
                                                <Text style={styles.modalText}>{notaAberta.texto}</Text>
                                            </ScrollView>

                                            <TouchableOpacity 
                                                style={styles.button} 
                                                onPress={() => setNotaAberta(null)}
                                            >
                                                <Text style={styles.buttonText}>Fechar</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            </View>
                        </Modal>  
                </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}