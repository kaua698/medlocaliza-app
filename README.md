# MedLocaliza

App que ajuda a encontrar medicamentos em estoque nas farmácias da rede municipal de saúde do Recife, ordenados pela localização do usuário, com autenticação de conta.

---

## Sobre a API utilizada

API de Estoque de medicamentos nas farmácias da **Rede Municipal de Saúde** (Dados Recife, portal de dados abertos da Prefeitura do Recife).

Ela foi escolhida por tratar-se de dado de saúde pública real, com **atualização diária** e por disponibilizar **endpoint de API funcional** para consulta do estoque.

---

## Geolocalização

A API **não fornece coordenadas (latitude/longitude) por farmácia**. Em vez disso, o app calcula a distância do usuário até a **sede de cada um dos 8 distritos sanitários**.

O cálculo é feito via fórmula de **Haversine**, comparando a localização atual do usuário (lat/long) com as coordenadas (lat/long) de cada distrito.

### Distritos sanitários (base de cálculo)

| # | Bairro | Latitude | Longitude |
|---:|---|---:|---:|
| 1 | Boa Vista | -8.0596 | -34.8911 |
| 2 | Encruzilhada | -8.0341 | -34.8916 |
| 3 | Casa Amarela | -8.0234 | -34.9180 |
| 4 | Torre | -8.0517 | -34.9197 |
| 5 | Afogados | -8.0825 | -34.9086 |
| 6 | IPSEP | -8.1100 | -34.9020 |
| 7 | Córrego do Euclides | -8.0050 | -34.9420 |
| 8 | Cohab/Ibura | -8.1080 | -34.9430 |

---

## Telas

- **Login**: autentica o usuário.
- **Cadastro**: cria uma conta.
- **Dashboard**: visão inicial do app e resumo das buscas.
- **Busca**: busca medicamentos e mostra resultados com base na proximidade geográfica.
- **Histórico**: lista as buscas anteriores do usuário.
- **Perfil**: dados do usuário e status/localização (distrito mais próximo), além de logout.

---

## Stack

- Expo SDK 54
- React Native
- TypeScript
- React Navigation v7
- expo-location
- lucide-react-native
- AsyncStorage

---

## Como rodar localmente

1. Clonar o repositório:

   ```bash
   git clone <SEU_REPOSITORIO>
   cd medlocaliza
   ```

2. Instalar dependências do app:

   ```bash
   npm install
   ```

3. Configurar o backend:
   - Suba o `medlocaliza-api`.
   - Copie `medlocaliza/.env.example` para `medlocaliza/.env`.
   - Ajuste `EXPO_PUBLIC_API_URL` para o **IP da máquina** (se testar no celular físico):

     - ex.: `http://192.168.x.x:3333`

4. Iniciar o app:

   ```bash
   npx expo start
   ```

---

## Estrutura de pastas

Árvore (raiz do app):

- `src/`
  - `components/`
    - Componentes reutilizáveis do domínio (ex.: `AppHeader`, `DashCard`, `PharmacyCard`, etc.)
  - `components/ui/`
    - Componentes de UI genéricos (ex.: `Button`, `Input`, `Badge`, `Skeleton`, etc.)
  - `context/`
    - `AuthContext.tsx`: autenticação (login/cadastro/logout e usuário)
  - `hooks/`
    - `useUserLocation.ts`: captura de localização e estados de permissão
    - `useMedicationSearch.ts`: busca de medicamentos (consumo do endpoint)
    - `useHistory.ts`: carga/atualização do histórico
  - `navigation/`
    - `RootNavigator.tsx`: montagem das rotas
    - `AuthStack.tsx`: fluxo de autenticação (Login/Cadastro)
    - `MainTabs.tsx`: tabs principais (Dashboard/Busca/Historico/Perfil)
  - `screens/`
    - `auth/`: `LoginScreen`, `CadastroScreen`
    - `DashboardScreen.tsx`
    - `BuscaScreen.tsx`
    - `HistoricoScreen.tsx`
    - `PerfilScreen.tsx`
  - `services/`
    - `backendApi.ts`: cliente HTTP (axios) para o backend
    - `location.ts`: cálculo Haversine e formatação de distâncias
    - `recifeApi.ts`: integração/consulta relacionada (quando aplicável)
  - `constants/`
    - `distritos.ts`: lista dos 8 distritos sanitários com lat/long
    - `theme.ts`: paleta e tipografia
  - `types/`
    - tipos do domínio (ex.: `HistoryItem`, payloads, etc.)

---

## Backend relacionado

- **medlocaliza-api**: `<link_do_repositorio>/medlocaliza-api`

O app espera o backend rodando na URL configurada em `EXPO_PUBLIC_API_URL`.

---

## Autor

[Kauã Oliveira Matos Borba]

