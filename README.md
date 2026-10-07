# MedLocaliza

**Encontre seu remédio na rede pública de saúde do Recife.**

O MedLocaliza é um app mobile que mostra em quais farmácias da rede municipal de saúde do Recife um medicamento está disponível, com os resultados organizados pela proximidade de quem está buscando. Os dados de estoque vêm do portal de dados abertos da Prefeitura e são atualizados diariamente.

O app conversa com uma API própria — a [medlocaliza-api](https://github.com/kaua698/medlocaliza-api) — responsável pelas contas de usuário e pelo histórico de buscas.

---

## Funcionalidades

- **Busca de medicamentos** em tempo real nas farmácias dos 8 distritos sanitários do Recife
- **Status de estoque** em cada unidade: disponível, estoque baixo ou indisponível, com a quantidade
- **Ordenação por proximidade**, priorizando as unidades que têm o medicamento
- **Visualização em lista ou mapa** (OpenStreetMap)
- **Conta de usuário** com cadastro, login e sessão salva no aparelho
- **Histórico de buscas** sincronizado com a API
- **Resumo no início**: total de buscas e distrito mais buscado
- **Perfil** com o distrito sanitário mais próximo da sua localização

## Como a distância é calculada

A API da Prefeitura informa a qual **distrito sanitário** cada farmácia pertence, mas não traz o endereço nem as coordenadas da unidade. Por isso, o app usa a **sede de cada distrito** como ponto de referência e calcula a distância até o usuário com a **fórmula de Haversine** (distância em linha reta sobre a superfície da Terra).

O resultado é uma **aproximação da região** onde a farmácia está — e o app deixa isso claro na tela.

| Distrito | Sede (bairro) | Latitude | Longitude |
|---:|---|---:|---:|
| 1 | Boa Vista | -8.0596 | -34.8911 |
| 2 | Encruzilhada | -8.0341 | -34.8916 |
| 3 | Casa Amarela | -8.0234 | -34.9180 |
| 4 | Torre | -8.0517 | -34.9197 |
| 5 | Afogados | -8.0825 | -34.9086 |
| 6 | IPSEP | -8.1100 | -34.9020 |
| 7 | Córrego do Euclides | -8.0050 | -34.9420 |
| 8 | Cohab/Ibura | -8.1080 | -34.9430 |

## Telas

| Tela | O que faz |
|---|---|
| **Login / Cadastro** | Acesso à conta, com validação dos campos |
| **Início** | Saudação, atalhos e resumo das suas buscas |
| **Buscar** | Campo de busca, resultados em lista ou mapa |
| **Histórico** | Suas buscas anteriores, da mais recente para a mais antiga |
| **Perfil** | Seus dados, distrito mais próximo e saída da conta |

## Tecnologias

- **Expo SDK 57** e **React Native 0.86**
- **TypeScript**
- **React Navigation 7** (stack + abas)
- **Axios** para as requisições
- **expo-location** para a localização do usuário
- **AsyncStorage** para manter a sessão
- **react-native-webview** + **Leaflet** para o mapa
- **lucide-react-native** para os ícones

## Arquitetura

```
src/
├── components/          Componentes do app (cabeçalho, cards, itens de lista)
│   └── ui/              Componentes base (Button, Input, Badge, Card, EmptyState, Skeleton)
├── constants/
│   ├── distritos.ts     Os 8 distritos sanitários e suas coordenadas
│   └── theme.ts         Cores, fontes e limiar de estoque baixo
├── context/
│   └── AuthContext.tsx  Sessão do usuário (login, cadastro, logout, token)
├── hooks/
│   ├── useMedicationSearch.ts   Busca, cálculo de distância e ordenação
│   ├── useUserLocation.ts       Permissão e localização do usuário
│   └── useHistory.ts            Histórico de buscas
├── navigation/          Fluxo de autenticação e abas principais
├── screens/             Telas do app
├── services/
│   ├── backendApi.ts    Cliente da medlocaliza-api (auth e histórico)
│   ├── recifeApi.ts     Consulta ao estoque no portal Dados Recife
│   ├── location.ts      Haversine, distrito mais próximo e formatação
│   └── time.ts          Datas relativas e saudação
└── types/               Tipos compartilhados
```

**Fluxo de uma busca:** o usuário digita o nome do medicamento → o app espera ele parar de digitar → consulta os 8 distritos em paralelo na API da Prefeitura → calcula a distância até a sede de cada distrito → ordena e exibe → salva a busca no histórico pela medlocaliza-api.

## Como rodar

**Pré-requisitos:** Node.js 20.19 ou superior e o app **Expo Go** no celular (ou um emulador).

1. Suba a API seguindo o README da [medlocaliza-api](https://github.com/kaua698/medlocaliza-api).

2. Clone e instale o app:

   ```bash
   git clone https://github.com/kaua698/medlocaliza-app.git
   cd medlocaliza-app
   npm install
   ```

3. Configure a URL da API:

   ```bash
   cp .env.example .env
   ```

   No `.env`, ajuste `EXPO_PUBLIC_API_URL`. Para testar no celular físico, use o **IP da sua máquina na rede local** (ex.: `http://192.168.0.10:3333`), com o celular e o computador na mesma rede Wi-Fi.

4. Inicie:

   ```bash
   npx expo start
   ```

   Escaneie o QR Code com o Expo Go.

## Fonte dos dados

[Estoque de medicamentos nas farmácias da Rede Municipal de Saúde](http://dados.recife.pe.gov.br/) — portal **Dados Recife**, da Prefeitura do Recife.

O MedLocaliza é um projeto de estudo e não substitui a confirmação com a unidade de saúde. O estoque pode mudar ao longo do dia.

## Autor

Feito por **Kauã Oliveira Matos Borba** — [GitHub](https://github.com/kaua698) · [LinkedIn](https://www.linkedin.com/in/kau%C3%A3-oliveira-9212153a9/)
