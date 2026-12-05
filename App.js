
import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Image,
  Modal,
  StatusBar,
  Platform
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { consultarCep } from './services/viaCep';


const CHAVE = 'campus-connect-v2';

const VAZIO = {
  nome: '',
  ra: '',
  cep: '',
  logradouro: '',
  bairro: '',
  cidade: '',
  uf: ''
};

const CORES = {
  papel: '#F1E9D6',
  papelClaro: '#FFF9E9',
  couro: '#543923',
  texto: '#382D20',
  secundario: '#80715B',
  metal: '#607D9D',
  borda: '#BCAF93',
  verde: '#50832E',
  vermelho: '#A52E26'
};

const GRADIENTES = {
  azul: ['#BCCFE2', '#829FBD', '#567797', '#354E69'],
  verde: ['#B5D98F', '#85B75B', '#568C32', '#345E20'],
  vermelho: ['#F4ABA0', '#D76C60', '#B33C32', '#79231D'],
  cinza: ['#E5E5E5', '#B8B8B8', '#898989', '#606060'],
  metal: ['#C1CFDE', '#8EA5BD', '#607D9D', '#405B79'],
  couro: ['#79573B', '#543923', '#352419'],
  papel: ['#FFFDF4', '#F5EDD9', '#E8DCC1'],
  preto: ['#606060', '#353535', '#1C1C1C', '#080808'],
  dourado: ['#FFF2CA', '#D9BC80', '#B49658', '#8E713B']
};

// ==========================================
// componentes reutilizaveis 
// ==========================================

function Botao({
  titulo,
  acao,
  tipo = 'azul',
  desativado = false
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.65}
      disabled={desativado}
      onPress={acao}
      style={[
        styles.botao,
        desativado && { opacity: 0.5 }
      ]}
    >
      <LinearGradient
        colors={GRADIENTES[tipo] || GRADIENTES.azul}
        locations={[0, 0.48, 0.51, 1]}
        style={styles.botaoGradiente}
      >
        <Text style={styles.textoBotao}>
          {titulo}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function Campo({
  titulo,
  valor,
  alterar,
  teclado = 'default',
  maxLength,
  editavel = true
}) {
  return (
    <View style={styles.grupoCampo}>
      <Text style={styles.label}>
        {titulo}
      </Text>

      <TextInput
        accessibilityLabel={titulo}
        style={styles.input}
        value={valor}
        onChangeText={alterar}
        placeholder={titulo}
        placeholderTextColor="#A39782"
        keyboardType={teclado}
        maxLength={maxLength}
        editable={editavel}
      />
    </View>
  );
}

function Papel({ children, style }) {
  return (
    <View style={[styles.papelExterno, style]}>
      <LinearGradient
        colors={GRADIENTES.papel}
        style={styles.papel}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

function Secao({ titulo }) {
  return (
    <View style={styles.secao}>
      <Text style={styles.tituloSecao}>
        {titulo}
      </Text>
    </View>
  );
}

function Indicador({ presente }) {
  return (
    <LinearGradient
      colors={
        presente
          ? ['#D5F5B2', '#80B84E', '#345E20']
          : ['#F5E5BF', '#BBA477', '#89734C']
      }
      style={styles.indicador}
    >
      <Text style={styles.indicadorTexto}>
        {presente ? '✓' : '•'}
      </Text>
    </LinearGradient>
  );
}

function Participante({ pessoa, abrir }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.7}
      onPress={abrir}
      style={styles.fichaExterna}
    >
      <LinearGradient
        colors={GRADIENTES.papel}
        style={styles.ficha}
      >
        <View style={styles.linha}>
          <LinearGradient
            colors={GRADIENTES.metal}
            style={styles.avatar}
          >
            <Text style={styles.letra}>
              {pessoa.nome.charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>

          <View style={{ flex: 1 }}>
            <Text style={styles.nome}>
              {pessoa.nome}
            </Text>

            <Text style={styles.cinza}>
              RA: {pessoa.ra}
            </Text>

            <Text style={styles.cinza}>
              {pessoa.cidade} - {pessoa.uf}
            </Text>
          </View>

          <View style={{ alignItems: 'center' }}>
            <Indicador presente={pessoa.presente} />

            <Text style={styles.statusFicha}>
              {pessoa.presente ? 'Presente' : 'Pendente'}
            </Text>
          </View>

          <Text style={styles.seta}>›</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function Contador({ titulo, numero, cor }) {
  return (
    <View style={styles.estatistica}>
      <LinearGradient
        colors={['#100E0C', '#29241D', '#15120F']}
        style={styles.contador}
      >
        <Text style={[styles.numero, { color: cor }]}>
          {String(numero).padStart(2, '0')}
        </Text>
      </LinearGradient>

      <Text style={styles.labelContador}>
        {titulo}
      </Text>
    </View>
  );
}

function Painel({ total, presentes }) {
  return (
    <LinearGradient
      colors={GRADIENTES.couro}
      style={styles.couro}
    >
      <View style={styles.costura}>
        <Text style={styles.tituloPainel}>
          REGISTRO DO EVENTO
        </Text>

        <View style={styles.estatisticas}>
          <Contador
            titulo="Cadastrados"
            numero={total}
            cor="#FFF4D4"
          />

          <Contador
            titulo="Presentes"
            numero={presentes}
            cor="#BCE69A"
          />

          <Contador
            titulo="Pendentes"
            numero={total - presentes}
            cor="#F0C784"
          />
        </View>
      </View>
    </LinearGradient>
  );
}

function Cabecalho({ titulo }) {
  return (
    <LinearGradient
      colors={GRADIENTES.metal}
      locations={[0, 0.48, 0.51, 1]}
      style={styles.header}
    >
      <View style={styles.linha}>
        <LinearGradient
          colors={GRADIENTES.dourado}
          style={styles.emblema}
        >
          <Text style={styles.emblemaTexto}>
            CC
          </Text>
        </LinearGradient>

        <View style={{ flex: 1 }}>
          <Text style={styles.marca}>
            Campus Connect
          </Text>

          <Text style={styles.submarca}>
            SENAI | Gestão de eventos
          </Text>
        </View>
      </View>

      <View style={styles.divisoriaMetal} />

      <Text style={styles.titulo}>
        {titulo}
      </Text>
    </LinearGradient>
  );
}

function Menu({ tela, navegar, novo, bloqueado }) {
  const itens = [
    ['lista', '☷', 'Participantes'],
    ['cadastro', '+', 'Cadastro'],
    ['checkin', '✓', 'Check-in']
  ];

  return (
    <LinearGradient
      colors={GRADIENTES.preto}
      locations={[0, 0.48, 0.51, 1]}
      style={styles.menu}
    >
      {itens.map(([destino, icone, label]) => {
        const ativo = tela === destino;

        return (
          <TouchableOpacity
            key={destino}
            disabled={bloqueado}
            accessibilityRole="button"
            onPress={() =>
              destino === 'cadastro'
                ? novo()
                : navegar(destino)
            }
            style={[
              styles.itemMenu,
              ativo && styles.menuAtivo
            ]}
          >
            <Text
              style={[
                styles.icone,
                ativo && { color: '#A8D7FF' }
              ]}
            >
              {icone}
            </Text>

            <Text style={styles.menuTexto}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </LinearGradient>
  );
}

// ==========================================
// APLICATIVO PRINCIPAL
// ==========================================

export default function App() {
  const [tela, setTela] = useState('lista');
  const [pessoas, setPessoas] = useState([]);
  const [form, setForm] = useState({ ...VAZIO });
  const [editando, setEditando] = useState(null);
  const [selecionado, setSelecionado] = useState(null);
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState(true);
  const [codigo, setCodigo] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [falhaStorage, setFalhaStorage] = useState(false);
  const [excluir, setExcluir] = useState(false);

  const bloqueio = useRef(false);

  const pessoa = pessoas.find(
    p => p.id === selecionado
  );

  // Carregamento inicial

  useEffect(() => {
    carregar();
  }, []);

  function avisar(texto, falhou = false) {
    setMensagem(texto);
    setErro(falhou);
  }

  async function carregar() {
    setCarregando(true);
    setFalhaStorage(false);

    try {
      const dados = await AsyncStorage.getItem(CHAVE);
      const lista = dados ? JSON.parse(dados) : [];

      if (!Array.isArray(lista)) {
        throw new Error('Dados inválidos');
      }

      setPessoas(lista);
      setMensagem('');
    } catch (e) {
      setFalhaStorage(true);
      avisar('Erro ao carregar os dados.', true);
    } finally {
      setCarregando(false);
    }
  }

  // Persistência de dados

  async function salvar(lista) {
    if (bloqueio.current || falhaStorage) {
      return false;
    }

    bloqueio.current = true;
    setSalvando(true);

    try {
      await AsyncStorage.setItem(
        CHAVE,
        JSON.stringify(lista)
      );

      setPessoas(lista);
      return true;
    } catch (e) {
      avisar('Erro ao salvar os dados.', true);
      return false;
    } finally {
      bloqueio.current = false;
      setSalvando(false);
    }
  }

  // Navegação

  function navegar(destino) {
    if (salvando || consultando) return;

    setMensagem('');
    setTela(destino);
  }

  function novo() {
    if (salvando || consultando) return;

    setForm({ ...VAZIO });
    setEditando(null);
    navegar('cadastro');
  }

  function alterar(campo, valor) {
    setForm(anterior => ({
      ...anterior,
      [campo]: valor
    }));
  }

  // Consulta ViaCEP

  async function buscarCep() {
    if (consultando || salvando) return;

    const cep = form.cep.replace(/[-\s]/g, '');

    setConsultando(true);
    setMensagem('');

    try {
      const dados = await consultarCep(cep);

      setForm(anterior => {
        if (
          anterior.cep.replace(/[-\s]/g, '') !== cep
        ) {
          return anterior;
        }

        return {
          ...anterior,
          cep,
          logradouro: dados.logradouro || '',
          bairro: dados.bairro || '',
          cidade: dados.localidade || '',
          uf: dados.uf || ''
        };
      });

      avisar('Endereço localizado com sucesso!');
    } catch (e) {
      avisar(e.message, true);
    } finally {
      setConsultando(false);
    }
  }

  // Cadastro e edição

  async function cadastrar() {
    if (salvando || consultando) return;

    const dados = {
      nome: form.nome.trim(),
      ra: form.ra.trim(),
      cep: form.cep.replace(/[-\s]/g, ''),
      logradouro: form.logradouro.trim(),
      bairro: form.bairro.trim(),
      cidade: form.cidade.trim(),
      uf: form.uf.trim().toUpperCase()
    };

    if (Object.values(dados).some(v => !v)) {
      avisar('Preencha todos os campos da ficha.', true);
      return;
    }

    if (!/^\d{8}$/.test(dados.cep)) {
      avisar('O CEP precisa ter oito números.', true);
      return;
    }

    const estados = [
      'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
      'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
      'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
      'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];

    if (!estados.includes(dados.uf)) {
      avisar('Informe uma UF válida.', true);
      return;
    }

    if (
      dados.nome.includes('|') ||
      dados.ra.includes('|')
    ) {
      avisar('Nome e RA não podem conter |.', true);
      return;
    }

    const duplicado = pessoas.some(
      p =>
        p.ra.toLowerCase() === dados.ra.toLowerCase() &&
        p.id !== editando
    );

    if (duplicado) {
      avisar('Este RA já está cadastrado.', true);
      return;
    }

    let lista;

    if (editando) {
      lista = pessoas.map(p =>
        p.id === editando
          ? { ...p, ...dados }
          : p
      );
    } else {
      lista = [
        ...pessoas,
        {
          ...dados,
          id:
            Date.now().toString() +
            Math.random().toString(36).slice(2),
          presente: false,
          horario: null
        }
      ];
    }

    if (await salvar(lista)) {
      setTela('lista');
      setForm({ ...VAZIO });
      setEditando(null);

      avisar('Ficha salva com sucesso!');
    }
  }

  function editar() {
    if (!pessoa) return;

    setForm({
      nome: pessoa.nome,
      ra: pessoa.ra,
      cep: pessoa.cep,
      logradouro: pessoa.logradouro,
      bairro: pessoa.bairro,
      cidade: pessoa.cidade,
      uf: pessoa.uf
    });

    setEditando(pessoa.id);
    navegar('cadastro');
  }

  // Exclusão

  async function remover() {
    const lista = pessoas.filter(
      p => p.id !== selecionado
    );

    if (await salvar(lista)) {
      setExcluir(false);
      setSelecionado(null);
      setTela('lista');

      avisar('Ficha excluída com sucesso.');
    }
  }

  // Check-in

  function normalizar(nome) {
    return nome
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  async function checkIn() {
    if (salvando) return;

    const partes = codigo.trim().split('|');

    if (
      partes.length !== 3 ||
      partes[0] !== 'SENAI' ||
      !partes[1].trim() ||
      !partes[2].trim()
    ) {
      avisar('Use o formato SENAI|RA|NOME.', true);
      return;
    }

    const ra = partes[1].trim();
    const nome = partes[2].trim();

    const encontrado = pessoas.find(
      p => p.ra === ra
    );

    if (!encontrado) {
      avisar('RA não encontrado no registro.', true);
      return;
    }

    if (
      normalizar(encontrado.nome) !== normalizar(nome)
    ) {
      avisar('O nome não corresponde ao RA.', true);
      return;
    }

    if (encontrado.presente) {
      avisar('Este participante já fez check-in.', true);
      return;
    }

    const lista = pessoas.map(p =>
      p.id === encontrado.id
        ? {
            ...p,
            presente: true,
            horario: new Date().toISOString()
          }
        : p
    );

    if (await salvar(lista)) {
      setCodigo('');
      avisar('Presença registrada com sucesso!');
    }
  }

  // Pesquisa e ordenação

  const filtrados = pessoas
    .filter(p =>
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.ra.toLowerCase().includes(busca.toLowerCase())
    )
    .sort((a, b) =>
      ordem
        ? a.nome.localeCompare(b.nome)
        : b.nome.localeCompare(a.nome)
    );

  const presentes = pessoas.filter(
    p => p.presente
  ).length;

  const percentual = pessoas.length
    ? presentes / pessoas.length * 100
    : 0;

  const titulos = {
    lista: 'Agenda de participantes',
    cadastro: editando ? 'Editar ficha' : 'Nova ficha',
    detalhes: 'Ficha de identificação',
    checkin: 'Relógio de ponto'
  };

  // ==========================================
  // INTERFACE
  // ==========================================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#171717"
      />

      <Cabecalho titulo={titulos[tela]} />

      {mensagem !== '' && (
        <TouchableOpacity
          onPress={() => setMensagem('')}
          style={styles.avisoExterno}
        >
          <LinearGradient
            colors={
              erro
                ? ['#FFF0E9', '#F0C4B8']
                : ['#F3F8DE', '#D6E8B7']
            }
            style={styles.aviso}
          >
            <Text
              style={{
                color: erro ? '#8C2922' : '#3F6427',
                fontWeight: 'bold',
                fontSize: 13,
                flex: 1
              }}
            >
              {erro ? '⚠ ' : '✓ '}
              {mensagem}
            </Text>

            <Text style={styles.fecharAviso}>×</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {carregando ? (
        <View style={styles.carregamento}>
          <ActivityIndicator
            size="large"
            color="#607D9D"
          />

          <Text style={styles.cinza}>
            Abrindo a agenda...
          </Text>
        </View>
      ) : falhaStorage ? (
        <View style={styles.conteudo}>
          <Botao
            titulo="Tentar novamente"
            acao={carregar}
          />
        </View>
      ) : (
        <>
          {/* TELA DE PARTICIPANTES */}

          {tela === 'lista' && (
            <View style={styles.conteudo}>
              <Painel
                total={pessoas.length}
                presentes={presentes}
              />

              <View style={styles.buscaContainer}>
                <Text style={styles.lupa}>⌕</Text>

                <TextInput
                  style={styles.buscaInput}
                  placeholder="Buscar por nome ou RA"
                  placeholderTextColor="#A39782"
                  value={busca}
                  onChangeText={setBusca}
                />
              </View>

              <View style={styles.cabecalhoLista}>
                <Text style={styles.rotuloLista}>
                  PARTICIPANTES
                </Text>

                <TouchableOpacity
                  onPress={() => setOrdem(!ordem)}
                >
                  <LinearGradient
                    colors={['#FFFFFF', '#D4C9B2']}
                    style={styles.ordenar}
                  >
                    <Text style={styles.link}>
                      {ordem ? 'A - Z' : 'Z - A'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <FlatList
                style={{ flex: 1 }}
                data={filtrados}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <Participante
                    pessoa={item}
                    abrir={() => {
                      setSelecionado(item.id);
                      navegar('detalhes');
                    }}
                  />
                )}
                ListEmptyComponent={
                  <View style={styles.vazioContainer}>
                    <Text style={styles.vazioIcone}>
                      ☷
                    </Text>

                    <Text style={styles.vazio}>
                      Nenhum participante encontrado.
                    </Text>

                    <Text style={styles.vazioDescricao}>
                      Adicione uma nova ficha à agenda.
                    </Text>
                  </View>
                }
              />

              <Botao
                titulo="+ Novo participante"
                acao={novo}
                tipo="verde"
              />
            </View>
          )}

          {/* TELA DE CADASTRO */}

          {tela === 'cadastro' && (
            <ScrollView
              style={styles.conteudo}
              contentContainerStyle={{
                paddingBottom: 30
              }}
              keyboardShouldPersistTaps="handled"
            >
              <Papel>
                <View style={styles.fichaTitulo}>
                  <Text style={styles.nomeGrande}>
                    Ficha de inscrição
                  </Text>

                  <Text style={styles.cinza}>
                    CAMPUS CONNECT | SENAI
                  </Text>
                </View>

                <Secao titulo="Dados pessoais" />

                <Campo
                  titulo="Nome completo"
                  valor={form.nome}
                  alterar={v => alterar('nome', v)}
                  editavel={!salvando}
                />

                <Campo
                  titulo="Registro acadêmico (RA)"
                  valor={form.ra}
                  alterar={v => alterar('ra', v)}
                  editavel={!salvando}
                />

                <Secao titulo="Endereço residencial" />

                <Campo
                  titulo="CEP"
                  valor={form.cep}
                  alterar={v => alterar('cep', v)}
                  teclado="numeric"
                  maxLength={9}
                  editavel={!consultando && !salvando}
                />

                <Botao
                  titulo={
                    consultando
                      ? 'Consultando...'
                      : '⌕ Consultar CEP'
                  }
                  acao={buscarCep}
                  desativado={consultando || salvando}
                />

                {consultando && (
                  <ActivityIndicator
                    color="#607D9D"
                    style={{ margin: 12 }}
                  />
                )}

                <Campo
                  titulo="Logradouro"
                  valor={form.logradouro}
                  alterar={v => alterar('logradouro', v)}
                  editavel={!consultando && !salvando}
                />

                <Campo
                  titulo="Bairro"
                  valor={form.bairro}
                  alterar={v => alterar('bairro', v)}
                  editavel={!consultando && !salvando}
                />

                <Campo
                  titulo="Cidade"
                  valor={form.cidade}
                  alterar={v => alterar('cidade', v)}
                  editavel={!consultando && !salvando}
                />

                <Campo
                  titulo="UF"
                  valor={form.uf}
                  alterar={v =>
                    alterar('uf', v.toUpperCase())
                  }
                  maxLength={2}
                  editavel={!consultando && !salvando}
                />

                <View style={styles.rodapeFicha}>
                  <Text style={styles.rodapeFichaTexto}>
                    DOCUMENTO DE REGISTRO ACADÊMICO
                  </Text>
                </View>
              </Papel>

              <Botao
                titulo={
                  salvando
                    ? 'Salvando...'
                    : '✓ Salvar ficha'
                }
                acao={cadastrar}
                tipo="verde"
                desativado={salvando || consultando}
              />

              <Botao
                titulo="Cancelar"
                acao={() => navegar('lista')}
                tipo="cinza"
                desativado={salvando || consultando}
              />
            </ScrollView>
          )}

          {/* TELA DE DETALHES */}

          {tela === 'detalhes' && pessoa && (
            <ScrollView
              style={styles.conteudo}
              contentContainerStyle={{
                paddingBottom: 30
              }}
            >
              <View style={styles.cartaoExterno}>
                <LinearGradient
                  colors={[
                    '#FDFBF1',
                    '#E9E0C8',
                    '#D3C6A5'
                  ]}
                  style={styles.cartaoIdentidade}
                >
                  <LinearGradient
                    colors={GRADIENTES.metal}
                    style={styles.faixaIdentidade}
                  >
                    <Text style={styles.textoIdentidade}>
                      IDENTIFICAÇÃO ACADÊMICA
                    </Text>
                  </LinearGradient>

                  <View style={styles.dadosIdentidade}>
                    <LinearGradient
                      colors={GRADIENTES.metal}
                      style={styles.fotoIdentidade}
                    >
                      <Text style={styles.letraGrande}>
                        {pessoa.nome.charAt(0).toUpperCase()}
                      </Text>
                    </LinearGradient>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.cinza}>
                        NOME DO PARTICIPANTE
                      </Text>

                      <Text style={styles.nomeGrande}>
                        {pessoa.nome}
                      </Text>

                      <Text style={styles.cinza}>
                        REGISTRO ACADÊMICO
                      </Text>

                      <Text style={styles.raIdentidade}>
                        {pessoa.ra}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rodapeIdentidade}>
                    <Text style={styles.cinza}>
                      CAMPUS CONNECT
                    </Text>

                    <Text style={styles.cinza}>
                      SENAI
                    </Text>
                  </View>
                </LinearGradient>
              </View>

              <Papel>
                <Secao titulo="Endereço" />

                {[
                  ['CEP', pessoa.cep],
                  ['Logradouro', pessoa.logradouro],
                  ['Bairro', pessoa.bairro],
                  ['Cidade', pessoa.cidade],
                  ['UF', pessoa.uf]
                ].map(([label, valor]) => (
                  <View
                    key={label}
                    style={styles.dadoFicha}
                  >
                    <Text style={styles.cinza}>
                      {label}
                    </Text>

                    <Text style={styles.nome}>
                      {valor}
                    </Text>
                  </View>
                ))}
              </Papel>

              <Papel>
                <Secao titulo="Controle de presença" />

                <View style={styles.linha}>
                  <Indicador presente={pessoa.presente} />

                  <Text
                    style={{
                      fontWeight: 'bold',
                      color: pessoa.presente
                        ? '#50832E'
                        : '#89734C'
                    }}
                  >
                    {pessoa.presente
                      ? 'Presença confirmada'
                      : 'Presença pendente'}
                  </Text>
                </View>

                {pessoa.horario && (
                  <Text style={styles.dataPresenca}>
                    {new Date(
                      pessoa.horario
                    ).toLocaleString('pt-BR')}
                  </Text>
                )}

                <Text
                  style={[
                    styles.label,
                    { marginTop: 20 }
                  ]}
                >
                  Código de identificação
                </Text>

                <View style={styles.display}>
                  <Text selectable style={styles.codigo}>
                    SENAI|{pessoa.ra}|{pessoa.nome}
                  </Text>
                </View>
              </Papel>

              <Botao
                titulo="Editar ficha"
                acao={editar}
                desativado={salvando}
              />

              <Botao
                titulo="Excluir participante"
                acao={() => setExcluir(true)}
                tipo="vermelho"
                desativado={salvando}
              />

              <Botao
                titulo="Voltar à agenda"
                acao={() => navegar('lista')}
                tipo="cinza"
                desativado={salvando}
              />
            </ScrollView>
          )}

          {/* TELA DE CHECK-IN */}

          {tela === 'checkin' && (
            <ScrollView
              style={styles.conteudo}
              contentContainerStyle={{
                paddingBottom: 30
              }}
              keyboardShouldPersistTaps="handled"
            >
              <LinearGradient
                colors={[
                  '#D7D7D2',
                  '#B5B6B1',
                  '#92958F'
                ]}
                style={styles.relogioPonto}
              >
                <View style={styles.parafusos}>
                  <Text style={styles.parafuso}>⊖</Text>
                  <Text style={styles.parafuso}>⊖</Text>
                </View>

                <Text style={styles.marcaRelogio}>
                  CAMPUS CONNECT
                </Text>

                <Text style={styles.modeloRelogio}>
                  TERMINAL DE PRESENÇA CC-01
                </Text>

                <View style={styles.imagemContainer}>
                  <Image
                    source={{
                      uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135755.png'
                    }}
                    style={styles.imagem}
                    accessibilityLabel="Ícone de educação"
                  />
                </View>

                <View style={styles.display}>
                  <Text style={styles.displayTitulo}>
                    SISTEMA OPERACIONAL
                  </Text>

                  <Text style={styles.codigo}>
                    PRONTO PARA CHECK-IN
                  </Text>

                  <Text style={styles.displayPequeno}>
                    SENAI|RA|NOME
                  </Text>
                </View>

                <Text style={styles.labelTerminal}>
                  CÓDIGO DO PARTICIPANTE
                </Text>

                <TextInput
                  style={styles.inputTerminal}
                  value={codigo}
                  onChangeText={setCodigo}
                  placeholder="SENAI|202601|Ana Silva"
                  placeholderTextColor="#A39782"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!salvando}
                />

                <Botao
                  titulo={
                    salvando
                      ? 'PROCESSANDO...'
                      : '✓ CONFIRMAR PRESENÇA'
                  }
                  acao={checkIn}
                  tipo="verde"
                  desativado={salvando}
                />

                <View style={styles.parafusos}>
                  <Text style={styles.parafuso}>⊖</Text>

                  <Text style={styles.serial}>
                    SERIAL: CC-2026
                  </Text>

                  <Text style={styles.parafuso}>⊖</Text>
                </View>
              </LinearGradient>

              <Painel
                total={pessoas.length}
                presentes={presentes}
              />

              <Papel>
                <Secao titulo="Resumo do evento" />

                <Text style={styles.nome}>
                  {presentes} de {pessoas.length} presentes
                </Text>

                <View style={styles.progresso}>
                  {percentual > 0 && (
                    <LinearGradient
                      colors={GRADIENTES.verde}
                      locations={[0, 0.48, 0.51, 1]}
                      style={{
                        width: `${percentual}%`,
                        height: '100%',
                        borderRadius: 5
                      }}
                    />
                  )}
                </View>

                <Text style={styles.percentual}>
                  {percentual.toFixed(0)}% de presença
                </Text>
              </Papel>
            </ScrollView>
          )}

          <Menu
            tela={tela}
            navegar={navegar}
            novo={novo}
            bloqueado={salvando || consultando}
          />
        </>
      )}

      {/* MODAL DE EXCLUSÃO */}

      <Modal
        visible={excluir}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!salvando) setExcluir(false);
        }}
      >
        <View style={styles.fundoModal}>
          <LinearGradient
            colors={[
              '#899DB5',
              '#455D7B',
              '#293E59'
            ]}
            style={styles.modal}
          >
            <Text style={styles.modalTitulo}>
              Excluir participante?
            </Text>

            <Text style={styles.modalTexto}>
              Esta ação removerá permanentemente
              a ficha do participante.
            </Text>

            <View style={styles.modalBotoes}>
              <View style={{ flex: 1 }}>
                <Botao
                  titulo="Cancelar"
                  acao={() => setExcluir(false)}
                  tipo="cinza"
                  desativado={salvando}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Botao
                  titulo="Excluir"
                  acao={remover}
                  tipo="vermelho"
                  desativado={salvando}
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ==========================================
// IDENTIDADE VISUAL SKEUOMÓRFICA
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8DEC7',
    paddingTop:
      Platform.OS === 'android'
        ? StatusBar.currentHeight || 0
        : 0
  },

  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },

  header: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E9F2',
    borderBottomWidth: 2,
    borderBottomColor: '#293F58',
    elevation: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 4
  },

  emblema: {
    width: 46,
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#8B7B60',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 2
  },

  emblemaTexto: {
    color: '#51402D',
    fontSize: 23,
    fontWeight: 'bold',
    fontFamily: 'serif',
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  marca: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    textShadowColor: '#25374B',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2
  },

  submarca: {
    color: '#E0EAF4',
    fontSize: 11,
    marginTop: 3
  },

  divisoriaMetal: {
    height: 2,
    backgroundColor: '#4C6580',
    borderBottomWidth: 1,
    borderBottomColor: '#A7B9CB',
    marginVertical: 12
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textShadowColor: '#24384D',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2
  },

  conteudo: {
    flex: 1,
    padding: 14,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    backgroundColor: CORES.papel
  },

  couro: {
    borderRadius: 9,
    padding: 6,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#302014',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4
  },

  costura: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#BBA181',
    borderRadius: 6,
    padding: 10
  },

  tituloPainel: {
    color: '#E8D5B8',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 12,
    textShadowColor: '#21150C',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  estatisticas: {
    flexDirection: 'row',
    gap: 8
  },

  estatistica: {
    flex: 1,
    alignItems: 'center'
  },

  contador: {
    width: '100%',
    paddingVertical: 9,
    borderRadius: 4,
    borderWidth: 1,
    borderTopColor: '#120D09',
    borderBottomColor: '#A48B6C',
    borderLeftColor: '#39281A',
    borderRightColor: '#39281A',
    alignItems: 'center'
  },

  numero: {
    fontSize: 30,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2
  },

  labelContador: {
    color: '#E7D5BD',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 8
  },

  papelExterno: {
    marginBottom: 15,
    borderRadius: 6,
    backgroundColor: '#C4B69A',
    paddingBottom: 3,
    elevation: 3,
    shadowColor: '#66533A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3
  },

  papel: {
    borderRadius: 5,
    padding: 17,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderTopColor: '#FFFFFF'
  },

  grupoCampo: {
    marginBottom: 15
  },

  input: {
    backgroundColor: '#FFFDF5',
    borderWidth: 1,
    borderColor: '#AA9C80',
    borderTopWidth: 2,
    borderTopColor: '#95876D',
    borderBottomColor: '#FFFFFF',
    borderRadius: 6,
    padding: 12,
    fontSize: 15,
    color: CORES.texto,
    minHeight: 46
  },

  label: {
    color: '#59472F',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 7,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  botao: {
    borderRadius: 7,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#514B40',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2
  },

  botaoGradiente: {
    minHeight: 46,
    padding: 13,
    borderRadius: 6,
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF80',
    alignItems: 'center',
    justifyContent: 'center'
  },

  textoBotao: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
    textShadowColor: '#00000090',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2
  },

  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: CORES.texto
  },

  nomeGrande: {
    fontSize: 23,
    fontWeight: 'bold',
    fontFamily: 'serif',
    color: '#493820',
    marginBottom: 8
  },

  cinza: {
    color: CORES.secundario,
    fontSize: 12,
    marginTop: 4
  },

  secao: {
    borderBottomWidth: 1,
    borderBottomColor: '#C6B99D',
    marginBottom: 15,
    paddingBottom: 8
  },

  tituloSecao: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'serif',
    color: '#60482D'
  },

  fichaExterna: {
    marginBottom: 5,
    borderRadius: 5,
    elevation: 2,
    shadowColor: '#66533A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2
  },

  ficha: {
    padding: 12,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#C6B99D',
    borderTopColor: '#FFFFFF'
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3B526B',
    borderTopColor: '#E0E9F2',
    alignItems: 'center',
    justifyContent: 'center'
  },

  letra: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: '#263B50',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2
  },

  indicador: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#76694F',
    alignItems: 'center',
    justifyContent: 'center'
  },

  indicadorTexto: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    textShadowColor: '#00000080',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  statusFicha: {
    fontSize: 9,
    color: '#78674E',
    marginTop: 4
  },

  seta: {
    color: '#A5977D',
    fontSize: 28,
    fontWeight: 'bold'
  },

  buscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF5',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#AA9C80',
    borderTopWidth: 2,
    borderTopColor: '#95876D',
    paddingHorizontal: 12
  },

  lupa: {
    fontSize: 24,
    color: '#80715B',
    marginRight: 8
  },

  buscaInput: {
    flex: 1,
    minHeight: 40,
    color: CORES.texto,
    fontSize: 14
  },

  cabecalhoLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12
  },

  rotuloLista: {
    color: '#77664C',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1
  },

  ordenar: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#B1A38B'
  },

  link: {
    color: '#405D7D',
    fontWeight: 'bold',
    fontSize: 12
  },

  vazioContainer: {
    alignItems: 'center',
    padding: 20,
    marginTop: 25
  },

  vazioIcone: {
    fontSize: 60,
    color: '#B6A68A',
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  vazio: {
    textAlign: 'center',
    color: '#85765D',
    fontFamily: 'serif',
    fontSize: 17,
    marginTop: 10
  },

  vazioDescricao: {
    color: '#A09177',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8
  },

  avisoExterno: {
    marginHorizontal: 12,
    marginTop: 10,
    elevation: 2
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#B7A98C'
  },

  fecharAviso: {
    color: '#80715B',
    fontSize: 22,
    marginLeft: 8
  },

  fichaTitulo: {
    alignItems: 'center',
    paddingBottom: 20,
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#BCAF93'
  },

  rodapeFicha: {
    borderTopWidth: 1,
    borderTopColor: '#C6B99D',
    marginTop: 15,
    paddingTop: 15
  },

  rodapeFichaTexto: {
    fontSize: 9,
    color: '#9D8B6D',
    textAlign: 'center',
    letterSpacing: 1
  },

  cartaoExterno: {
    marginBottom: 20,
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4
  },

  cartaoIdentidade: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A99A7A',
    overflow: 'hidden'
  },

  faixaIdentidade: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#405B79'
  },

  textoIdentidade: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    textAlign: 'center'
  },

  dadosIdentidade: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 15
  },

  fotoIdentidade: {
    width: 75,
    height: 95,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },

  letraGrande: {
    color: '#FFFFFF',
    fontSize: 44,
    fontWeight: 'bold',
    fontFamily: 'serif',
    textShadowColor: '#304963',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2
  },

  raIdentidade: {
    color: '#493820',
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4
  },

  rodapeIdentidade: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#BCAF93'
  },

  dadoFicha: {
    paddingBottom: 12,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#D9CDB3'
  },

  dataPresenca: {
    color: '#607D3C',
    fontFamily: 'monospace',
    fontSize: 13,
    marginTop: 12
  },

  display: {
    backgroundColor: '#20271B',
    borderRadius: 5,
    borderWidth: 3,
    borderTopColor: '#555A50',
    borderLeftColor: '#62675B',
    borderRightColor: '#A8ACA1',
    borderBottomColor: '#D2D4CC',
    padding: 14,
    marginBottom: 10
  },

  codigo: {
    color: '#C7F29C',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textShadowColor: '#7DA64B',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 3
  },

  displayTitulo: {
    color: '#829D6C',
    fontFamily: 'monospace',
    fontSize: 10,
    marginBottom: 12
  },

  displayPequeno: {
    color: '#A4C38D',
    fontFamily: 'monospace',
    fontSize: 11,
    marginTop: 10
  },

  relogioPonto: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#D8D9D4',
    borderRightColor: '#73766F',
    borderBottomColor: '#646761',
    elevation: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 5
  },

  parafusos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  parafuso: {
    color: '#777B73',
    fontSize: 22,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  marcaRelogio: {
    textAlign: 'center',
    color: '#3F433D',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 5,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  modeloRelogio: {
    textAlign: 'center',
    color: '#666B61',
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 5
  },

  imagemContainer: {
    alignSelf: 'center',
    backgroundColor: '#E6E7E1',
    borderWidth: 1,
    borderColor: '#858A80',
    borderRadius: 8,
    padding: 10,
    marginVertical: 16
  },

  imagem: {
    width: 48,
    height: 48
  },

  labelTerminal: {
    fontSize: 10,
    color: '#444940',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 10,
    marginBottom: 8
  },

  inputTerminal: {
    backgroundColor: '#F9F8EE',
    borderRadius: 5,
    borderWidth: 2,
    borderTopColor: '#777B73',
    borderLeftColor: '#999C94',
    borderRightColor: '#D8D9D4',
    borderBottomColor: '#FFFFFF',
    padding: 13,
    color: '#383C34',
    fontFamily: 'monospace',
    fontSize: 13,
    marginBottom: 15
  },

  serial: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: '#62675D'
  },

  progresso: {
    height: 15,
    backgroundColor: '#BFB49C',
    borderRadius: 6,
    marginTop: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#95886E'
  },

  percentual: {
    textAlign: 'center',
    color: '#80715B',
    fontSize: 12,
    marginTop: 10
  },

  menu: {
    flexDirection: 'row',
    padding: 5,
    borderTopWidth: 1,
    borderTopColor: '#888888',
    borderBottomWidth: 1,
    borderBottomColor: '#000000'
  },

  itemMenu: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'transparent'
  },

  menuAtivo: {
    backgroundColor: '#FFFFFF22',
    borderTopColor: '#777777',
    borderBottomColor: '#151515',
    borderLeftColor: '#555555',
    borderRightColor: '#555555'
  },

  icone: {
    color: '#A4A4A4',
    fontSize: 27,
    fontWeight: 'bold',
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2
  },

  menuTexto: {
    color: '#E1E1E1',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 3,
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1
  },

  carregamento: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15
  },

  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 25
  },

  modal: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#B6C5D5',
    padding: 20,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 8
  },

  modalTitulo: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: '#263A50',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2
  },

  modalTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginVertical: 20
  },

  modalBotoes: {
    flexDirection: 'row',
    gap: 10
  }
});
