# Controle Diário de Equipamentos

Aplicação web para registrar equipamentos por contrato e acompanhar as movimentações do dia.

## Como usar

1. Informe o número do contrato. Use **Colar** para inserir o conteúdo da área de transferência.
2. Selecione **Cliente** ou **Reversa**.
3. Selecione o equipamento.
4. Digite o código de barras ou use o botão de leitura para abrir a câmera, se o navegador oferecer suporte.
5. Clique em **Adicionar registro**. Os registros do dia aparecem abaixo do formulário.
6. Use **Carregar informações** em um registro para editar os dados existentes. Cada registro também pode ser excluído.
7. Em movimentações **Reversa**, use **Entrega** para registrar o dia e a hora da entrega.

## Importação e exportação

- **Importar:** aceita arquivos JSON ou CSV. Registros repetidos são ignorados.
- **Exportar JSON / CSV:** baixa os registros armazenados.
- **Exportar PDF:** abre a janela de impressão do navegador; selecione **Salvar como PDF**.

A exportação inclui todos os registros guardados neste navegador. A lista na tela mostra os registros do dia atual.

## Reconhecimento do equipamento

A aplicação seleciona o equipamento automaticamente quando o conteúdo lido inclui identificadores como ONT, HFC, Decoder, Smartcard, Chip ou Mesh. Também reconhece um código de barras já registrado. Um código numérico novo, sem tabela de referência, não informa por si só a categoria do equipamento; nesse caso, selecione-a no formulário.

## Armazenamento e requisitos

- Os dados ficam no localStorage do navegador, neste dispositivo e perfil; não há sincronização entre dispositivos.
- A leitura pela câmera depende de permissão, de uma conexão segura (HTTPS) e do suporte do navegador à API BarcodeDetector. Caso não esteja disponível, digite o código no campo.
- A leitura da área de transferência pode solicitar permissão do navegador.

## Arquivos do projeto

- index.html — estrutura e campos do aplicativo.
- styles.css — layout responsivo e tema escuro/vermelho.
- app.js — registros, leitor de código, importação e exportação.
- logo-claro.png — logo usado no cabeçalho, na raiz do projeto.

## Versão

**1.4** — atualização em 29/11/2026 às 00:50.
