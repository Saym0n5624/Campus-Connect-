# Campus Connect

### Skeuomorphic Edition

Aplicativo mobile desenvolvido em React Native para o gerenciamento de participantes e controle de presença em eventos acadêmicos.

## Sobre o projeto&#x20;

A proposta do aplicativo é facilitar o cadastro de participantes de eventos acadêmicos, permitindo consultar seus dados, editar informações e registrar sua presença de maneira simples.

## Identidade visual

Para a identidade visual do projeto, optei pelo skeuomorfismo, um estilo de design que busca representar elementos e materiais do mundo real dentro de interfaces digitais.

A interface foi inspirada principalmente nas versões antigas do iOS, especialmente no iOS 6, utilizando elementos como:

- Degradês e reflexos;
- Botões com aparência tridimensional;
- Painéis que simulam couro e costuras;
- Formulários com aparência de fichas de papel;
- Cartões de identificação acadêmica;
- Contadores digitais;
- Terminal de check-in inspirado em relógios de ponto;
- Barras de navegação com acabamento metálico.

A ideia foi desenvolver uma interface diferente dos padrões minimalistas utilizados atualmente, sem comprometer a funcionalidade do aplicativo.

## Funcionalidades

- Cadastro de participantes;
- Consulta de participantes cadastrados;
- Edição e exclusão de registros;
- Pesquisa por nome ou RA;
- Ordenação alfabética crescente e decrescente;
- Consulta automática de endereço através do CEP;
- Validação de campos obrigatórios;
- Verificação de RA duplicado;
- Registro de presença por código de identificação;
- Armazenamento da data e horário do check-in;
- Bloqueio de registros de presença duplicados;
- Painel de estatísticas do evento;
- Persistência local dos dados.

## Tecnologias utilizadas

| Tecnologia           | Finalidade                                 |
| -------------------- | ------------------------------------------ |
| JavaScript           | Linguagem de programação                   |
| React                | Componentização e gerenciamento de estados |
| React Native         | Desenvolvimento da interface mobile        |
| Expo                 | Ambiente de desenvolvimento                |
| Expo Snack           | Desenvolvimento e testes pelo navegador    |
| AsyncStorage         | Persistência local dos dados               |
| ViaCEP               | Consulta de endereços                      |
| Expo Linear Gradient | Degradês e acabamento visual               |
| StyleSheet           | Estilização dos componentes                |
| Flexbox              | Organização dos elementos da interface     |

## Estrutura do projeto

- `App.js`: arquivo principal, responsável pela interface, componentes, navegação e funcionalidades do aplicativo.
- `viaCep.js`: serviço responsável pela comunicação com a API ViaCEP.
- `package.json`: arquivo de configuração das dependências do projeto.
- `assets/`: diretório destinado aos recursos visuais.
- `README.md`: documentação do projeto.

## Telas do aplicativo

### Participantes

Tela principal do aplicativo, responsável por apresentar os participantes cadastrados, permitir pesquisas e exibir as estatísticas de presença do evento.

### Cadastro

Tela responsável pelo cadastro e edição dos participantes, contendo os seguintes campos:

- Nome completo;
- Registro acadêmico (RA);
- CEP;
- Logradouro;
- Bairro;
- Cidade;
- UF.

### Detalhes

Tela que apresenta todas as informações de um participante, incluindo endereço, situação da presença, código de identificação e opções de edição e exclusão.

### Check-in

Tela responsável pelo registro de presença dos participantes, com uma interface inspirada em um terminal eletrônico de ponto.

## Integração com a API ViaCEP

O aplicativo utiliza a API pública ViaCEP para realizar consultas de endereços através do CEP informado pelo usuário.

A comunicação é realizada utilizando requisições HTTP GET, através do `fetch` e de funções assíncronas com `async/await`.

Endpoint utilizado:

`https://viacep.com.br/ws/{CEP}/json/`

Após a consulta, os campos de logradouro, bairro, cidade e UF são preenchidos automaticamente.

Também foram implementados tratamentos para CEP inválido, CEP inexistente, falhas de conexão e respostas inválidas da API.

## Persistência de dados

Para o armazenamento das informações, optei por utilizar o AsyncStorage.

Os dados são armazenados localmente em formato JSON, permitindo que os participantes cadastrados continuem disponíveis mesmo após o fechamento do aplicativo.

Para a proposta do projeto, não considerei necessária a implementação de um servidor ou banco de dados remoto, visto que o armazenamento local atende às funcionalidades desenvolvidas.

## Funcionamento do check-in

O registro de presença é realizado através de um código de identificação que segue o seguinte padrão:

`SENAI|RA|NOME`

Exemplo:

`SENAI|202601|Ana Silva`

Ao inserir o código, o sistema verifica se o RA está cadastrado, se o nome corresponde ao participante e se ele ainda não realizou o check-in.

Caso todas as informações estejam corretas, a presença é registrada juntamente com a data e o horário.

## Componentes reutilizáveis

Durante o desenvolvimento, foram criados componentes reutilizáveis para facilitar a organização e manutenção do código.

| Componente     | Responsabilidade                      |
| -------------- | ------------------------------------- |
| `Botao`        | Botões personalizados                 |
| `Campo`        | Campos de preenchimento               |
| `Papel`        | Cartões com aparência de papel        |
| `Participante` | Exibição dos participantes na lista   |
| `Indicador`    | Identificação da situação da presença |
| `Contador`     | Exibição de valores numéricos         |
| `Painel`       | Estatísticas do evento                |
| `Cabecalho`    | Identidade visual das telas           |
| `Menu`         | Navegação entre as telas              |
| `Secao`        | Organização das informações           |

## Como executar

O projeto foi desenvolvido utilizando o Expo Snack.

1. Acesse [https://snack.expo.dev/](https://snack.expo.dev/).
2. Crie um projeto utilizando JavaScript.
3. Adicione os arquivos `App.js` e `viaCep.js`.
4. Instale as dependências necessárias:
   - `@react-native-async-storage/async-storage`
   - `expo-linear-gradient`
5. Execute o aplicativo pelo navegador ou através do Expo Go em um dispositivo compatível.

## Possíveis implementações futuras

- Leitura de QR Code através da câmera;
- Integração com banco de dados remoto;
- Sistema de autenticação;
- Gerenciamento de múltiplos eventos;
- Exportação de relatórios de presença;
- Sincronização entre dispositivos;
- Painel administrativo;
- Novas opções de personalização da interface.

## Conclusão

O desenvolvimento do Campus Connect permitiu colocar em prática diversos conceitos relacionados ao desenvolvimento mobile com React Native.

Além das funcionalidades propostas, busquei trabalhar uma identidade visual diferenciada, utilizando o skeuomorfismo como base para a construção da interface.

O projeto demonstra como é possível desenvolver um aplicativo funcional, organizado e visualmente diferente utilizando tecnologias relativamente simples, sem a necessidade de uma infraestrutura complexa.

## Desenvolvedor

**Rafael Enrique Gentil Veiga**

Técnico em Desenvolvimento de Sistemas

SENAI Dr. Euryclides de Jesus Zerbini

Professor: Vinicius Simões

2026

---
