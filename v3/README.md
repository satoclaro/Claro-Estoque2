# Controle de Equipamentos - Claro

App em HTML para o controle diário de equipamentos do técnico de telecom, com leitura dos dados da etiqueta do EMTA / ONT.

**Versão 1.3 — 06/12/2026 21:28**
Criado por: Fernando Sato

## Como usar

1. Extraia todos os arquivos deste ZIP para a mesma pasta.
2. Abra o arquivo `index.html` no navegador do celular ou do computador (recomendado: Chrome).
3. Não separe o `index.html` do `logo.png` — a logo ao lado do título é carregada desse arquivo.

Não precisa instalar nada nem ter servidor. Os registros ficam salvos no próprio navegador (localStorage), neste aparelho. Ao abrir a v1.3 pela primeira vez, os registros da v1.2 são trazidos automaticamente.

## Quantidades (topo do app)

Três cartões coloridos, atualizados a cada registro:

- **Total de equipamentos** — azul
- **Instalados (Cliente)** — verde
- **Reversas** — laranja

## Os 4 campos

1. **Número do contrato** (azul) — clique no campo para colar automaticamente o número que estiver na área de transferência.
2. **Movimentação** (verde) — escolha **Cliente** ou **Reversa**.
3. **Tipo de equipamento** (roxo) — EMTA (HFC), ONT (GPON), Decoder, Smartcard, Chip ou Mesh Wi-Fi.
4. **Código de barras** (vermelho) — digite ou leia com a câmera.

Cada campo tem uma cor diferente para diferenciar. Os campos da etiqueta e do acesso também têm cores próprias (ver seções abaixo).

## Dados da etiqueta (EMTA / ONT)

Na seção **1. Cadastro de equipamento**, abaixo dos 4 campos:

- **Fabricante** e **Modelo** (ciano/verde-água)
- **DOCSIS** e **Fabricação** (laranja)
- **S/N** — número de série (rosa)
- **Input** — alimentação, ex.: 12V — 1.5A (amarelo)
- **CM MAC** e **EMTA MAC** (azul-claro)

### Carregar foto da etiqueta

O botão **📷 Carregar foto da etiqueta** tem o mesmo tamanho dos outros botões da seção (Salvar e Carregar registro). Ao escolher a foto:

1. A foto aparece logo abaixo dos botões e fica salva junto com o registro.
2. O app tenta ler a etiqueta sozinho (OCR, pela internet na primeira vez) e preencher: fabricante, modelo, DOCSIS, fabricação, S/N, Input, CM MAC, EMTA MAC, senha do painel (12 dígitos), senha do Wi-Fi (8 dígitos) e os SSIDs `CLARO_...` / `NET_...`.
3. O texto lido aparece em "Texto lido da etiqueta (OCR)" para conferência.
4. Se a leitura não conseguir identificar algum campo, preencha manualmente — a foto continua salva.

**Confira todos os campos antes de salvar.** A leitura automática pode trocar letras por números (ex.: O por 0) na etiqueta.

## Acesso ao equipamento

Na seção **2. Acesso ao equipamento**:

- **Usuário — 192.168.0.1** e **Senha — 192.168.0.1** (índigo). A senha contém **sempre 12 dígitos** — o campo só aceita números e mostra a contagem (ex.: 9/12 dígitos). Se salvar com a senha incompleta, o app avisa.
- **Usuário da rede Wi-Fi** e **Senha da rede Wi-Fi** (verde). A senha contém **sempre 8 dígitos** — o campo só aceita números e mostra a contagem (ex.: 5/8 dígitos).
- **SSID 2.4 GHz** e **SSID 5 GHz** (azul). Ambos começam sempre com `CLARO_` ou `NET_` (ex.: `CLARO_2GXXXXXX`, `NET_5GXXXXXX`).

Botões desta seção (lado a lado, mesmo tamanho):

- **Entrega (Reversa)** — registra dia e hora da entrega no registro de Reversa selecionado.
- **↩ Desfazer** — volta a última alteração (salvar, excluir, entrega, duplicar ou importar).

Nesta seção **não há botão Carregar registro** — ele ficou só na seção de cadastro.

## Registro do dia

Na seção **3. Registro do dia**, a lista mostra contrato, movimentação, equipamento, código, dados da etiqueta, acesso/Wi-Fi, data do registro e data da entrega.

Botões no topo da seção (para o registro selecionado na lista):

- **Entrega (Reversa)** — roxo
- **↩ Desfazer** — amarelo/ocre
- **⧉ Duplicar** — verde-água: copia o registro selecionado com nova data, sem a entrega
- **Excluir selecionado** — vermelho

Na linha de cada registro também há os botões **Carregar**, **Entrega**, **Desfazer** (desfaz a entrega daquele registro), **Duplicar** e **Excluir**.

Na seção de cadastro **não há botão Excluir** — a exclusão é feita na lista, pelo botão da linha ou por "Excluir selecionado".

**Desfazer:** o botão global desfaz a última alteração da lista inteira. O "Desfazer" da linha remove apenas a entrega daquele registro.

## Funções

- **Ler código de barras pela câmera** — botão "📷 Ler código". Usa o recurso nativo do navegador (BarcodeDetector, disponível no Chrome para Android). Se o navegador não tiver esse recurso, ou a câmera não for autorizada, digite o código manualmente no campo 4.
- **Reconhecimento automático do tipo** — ao digitar ou ler o código, o app tenta identificar o equipamento e já seleciona o tipo:
  - Começa com `8955` ou tem 19–20 dígitos (ICCID) → **Chip**
  - Contém `MESH` → **Mesh Wi-Fi**
  - Contém `GPON`/`ONT` ou começa com ALCL, HWTC, ZTEG → **ONT (GPON)**
  - Contém `EMTA`/`HFC`, ou código hexadecimal de 12 caracteres (MAC) → **EMTA (HFC)**
  - Contém `CARD` ou começa com `SC`, ou 11–12 dígitos → **Smartcard**
  - Contém `DEC`, ou 14–15 dígitos → **Decoder**
  - Se não reconhecer, escolha o tipo manualmente no campo 3.
- **Salvar registro** — grava contrato, movimentação, tipo, código, dados da etiqueta, acesso e foto, com dia e hora do registro.
- **Carregar registro** — selecione um registro na lista e clique em "Carregar registro", ou use o botão "Carregar" da própria linha, para trazer os dados de volta aos campos.
- **Buscar** — filtre a lista por contrato, código, S/N, MAC, modelo ou tipo.

## Importar e exportar

- **Exportar JSON** — baixa `equipamentos.json` com todos os registros (inclui etiqueta, acesso e Wi-Fi; a foto vai como texto, se houver).
- **Exportar CSV** — baixa `equipamentos.csv` (separador `;`, abre no Excel) com todas as colunas, incluindo fabricante, modelo, DOCSIS, fabricação, S/N, Input, CM MAC, EMTA MAC, usuário/senha do painel, usuário/senha do Wi-Fi e SSIDs.
- **Exportar PDF** — abre a impressão do navegador; escolha **"Salvar como PDF"**.
- **Importar JSON/CSV** — botão "Importar JSON/CSV": selecione um arquivo exportado anteriormente. Atenção: a importação substitui a lista atual de registros (pode ser desfeita com Desfazer).

## Tema

Tema escuro com vermelho Claro, logo ao lado do título "Controle de Equipamentos" e botões coloridos por função (verde salvar, azul carregar, rosa foto, roxo entrega, amarelo desfazer, verde-água duplicar, vermelho excluir, laranja exportar, azul-petróleo importar).

## Rodapé e versões

Rodapé fixo do app: "Criado por: Fernando Sato — Versão 1.3 — 06/12/2026 21:28"

A cada atualização, a versão sobe +0.1 e a data/hora do rodapé é atualizada.

- Versão 1.0 — 28/11/2026 20:37
- Versão 1.1 — 06/12/2026 21:11
- Versão 1.2 — 06/12/2026 21:25 — versão HTML avulsa (arquivo único para navegador) com README, distribuída em ZIP.
- Versão 1.3 — 06/12/2026 21:28 — dados da etiqueta EMTA/ONT (fabricante, modelo, DOCSIS, fabricação, S/N, Input, CM MAC, EMTA MAC), acesso 192.168.0.1 (senha 12 dígitos) e Wi-Fi (senha 8 dígitos, SSID 2.4/5 GHz CLARO_/NET_), foto da etiqueta com leitura automática (OCR), contadores Total / Instalados / Reversas, botões Entrega, Desfazer e Duplicar no registro do dia, botões reorganizados por seção e campos coloridos.

## Arquivos deste ZIP

- `index.html` — o app completo
- `logo.png` — logo da Claro exibida no cabeçalho
- `README.md` — este arquivo
