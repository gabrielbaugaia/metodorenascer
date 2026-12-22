# Prontidão para o teste oficial — app GB Engenharia do Movimento

Atualizado em 22/12/2026, após a etapa 3 do redesign. Nada foi publicado nem enviado às lojas.

## Situação

| Item | Estado |
| --- | --- |
| Código pronto para gerar o build | Sim: tipos, lint e testes do app e do site passam |
| Telas conferidas na Quick view (390 px, dados simulados) | Sim: todas as telas das etapas 1 a 3 |
| Build instalado em iPhone | **Não testado** |
| Build instalado em Android | **Não testado** |
| Pronto para teste oficial | **Não.** Só depois do build físico e do checklist abaixo |

A Quick view é uma aproximação no navegador. Câmera, relógio, notificações, teclado, áreas seguras e a barra inferior nativa só se confirmam no aparelho.

## Antes de instalar

- [ ] Publicar o site: as correções de cálculo do servidor (data do plano, sequência de treinos, receitas limpas) só valem para o app depois de publicar.
- [ ] Gerar um build novo de iPhone e de Android: o fundo, a tela de abertura e as telas novas só entram com build novo.

## Checklist por aparelho

Marque uma coluna por aparelho testado. Anote modelo e versão do sistema.

iPhone: ____________________  Android: ____________________

| # | O que conferir | iPhone | Android |
| --- | --- | --- | --- |
| 1 | Abre sem tela branca; fundo preto e fontes corretas | [ ] | [ ] |
| 2 | Entrar com e-mail e senha; olho mostra/oculta a senha; teclado não cobre o botão | [ ] | [ ] |
| 3 | Recuperar senha: aviso só aparece depois de pedir o link | [ ] | [ ] |
| 4 | Hoje: "Leitura do dia" mostra o próximo passo e as linhas com dados reais | [ ] | [ ] |
| 5 | Hoje sem relógio: aparece "Relógio não conectado", sem números de exemplo | [ ] | [ ] |
| 6 | Conectar relógio: explicação antes do pedido do sistema; depois, passos, sono, repouso e VFC reais | [ ] | [ ] |
| 7 | Relógio conectado sem permissão: "Sem leituras nesta semana" e botão "Abrir ajustes" | [ ] | [ ] |
| 8 | Treino: abrir, marcar séries, carga, descanso com aviso, esforço, finalizar | [ ] | [ ] |
| 9 | Aviso de fim de descanso toca com a tela bloqueada | [ ] | [ ] |
| 10 | Cardio: registrar sessão e ver na lista | [ ] | [ ] |
| 11 | Dieta: treino e descanso com macros diferentes; refeições abrem e fecham | [ ] | [ ] |
| 12 | Diário: foto do prato pela câmera (explicação antes), leitura, registrar | [ ] | [ ] |
| 13 | Lista de compras: marcar itens e reabrir o app com as marcas | [ ] | [ ] |
| 14 | Receitas: gerar, salvar, favoritar, excluir com confirmação | [ ] | [ ] |
| 15 | Evolução: peso atual, linha de tendência, lista de check-ins | [ ] | [ ] |
| 16 | Check-in: peso, três fotos (câmera e galeria), cancelar a câmera sem perder nada, enviar | [ ] | [ ] |
| 17 | Leitura das fotos: três achados, checklist de 30 dias, texto completo recolhido | [ ] | [ ] |
| 18 | Avaliação física: indicadores, fotos, medidas recolhidas | [ ] | [ ] |
| 19 | Conquistas: próxima conquista, totais, medalhas; nenhum "0 dias" em destaque | [ ] | [ ] |
| 20 | Perfil: nome com capitalização correta; plano sem palavra gritada | [ ] | [ ] |
| 21 | Plano: sem data vencida como ativa, sem preço, sem "indisponível na loja", sem botão de compra | [ ] | [ ] |
| 22 | Anamnese: salvar com resposta faltando mostra o que falta; salvar completo mostra "Respostas salvas" | [ ] | [ ] |
| 23 | Lembrete: ligar pede permissão, horário aparece e pode ser alterado, aviso chega | [ ] | [ ] |
| 24 | Privacidade, Termos e Suporte abrem; Suporte só por e-mail | [ ] | [ ] |
| 25 | Sair volta para a entrada; entrar de novo funciona | [ ] | [ ] |
| 26 | Excluir conta: testar só com conta de teste; confirmação em dois passos | [ ] | [ ] |
| 27 | Em todas as abas: rolar até o fim e ver o último item acima da barra inferior | [ ] | [ ] |
| 28 | Sem internet: mensagens claras e botão "Tentar de novo"; treino finalizado é enviado quando a conexão volta | [ ] | [ ] |
| 29 | Texto grande do sistema ligado: nada cortado nas telas principais | [ ] | [ ] |

## Roteiro do Baú (20 a 30 minutos)

1. **Abrir e entrar** (2 min): abrir o app, entrar, olhar a tela Hoje.
2. **Leitura do dia** (3 min): conferir se cada linha bate com o que você fez hoje. Tocar em cada linha.
3. **Relógio** (3 min): Perfil → Relógio → Conectar. Voltar a Hoje e conferir passos, sono e repouso com o app Saúde.
4. **Treino** (6 min): começar o treino do dia, marcar duas séries com carga, esperar um descanso, finalizar com o esforço.
5. **Cardio** (1 min): registrar 10 minutos de caminhada.
6. **Alimentação** (5 min): Dieta → trocar treino/descanso; Diário → foto de um prato real; Lista → marcar dois itens; Receitas → abrir uma.
7. **Evolução** (5 min): novo check-in com peso e três fotos; abrir a leitura das fotos; marcar um item do checklist.
8. **Conquistas e Perfil** (3 min): conferir os números; abrir Plano e Anamnese; ligar o lembrete para daqui a pouco.
9. **Sair** (1 min): sair e entrar de novo.

Anote para cada problema: tela, o que fez, o que esperava, o que apareceu, e um print.

## Corrigido nesta rodada

- Plano dizia "ativo até 16/12/2026" em 22/12: a data vinha de um período antigo já encerrado, enquanto o acesso vinha de liberação da equipe. Corrigido no app e no cálculo do servidor, com teste.
- Plano e Perfil mostravam "GRATUITO" em maiúsculas: agora "Cortesia".
- Plano mostrava "Indisponível na loja" e "Restaurar compras" sem compra configurada: agora só compara os planos, sem preço e sem botão.
- Perfil: Termos e Suporte não abriam (a tela chamava a si mesma em vez de abrir a página). Corrigido.
- Hoje misturava números de exemplo com dados reais: exemplo removido; cada estado do relógio tem a sua tela.
- Conquistas destacava "0 dias seguidos": agora destaca a próxima conquista.
- Sequência exigia dias corridos e zerava no descanso: agora conta treinos e respeita o descanso do plano.
- Anamnese: dizia só "falta escolher uma das opções"; agora nomeia cada resposta que falta e marca o campo.
- Nome do aluno em maiúsculas: exibido com capitalização de nome, sem alterar o cadastro.

## Restante, por severidade

**Alta**
- Nenhum build físico testado. Tudo que depende do aparelho está sem confirmação.
- As correções de cálculo do servidor só valem depois de publicar o site.

**Média**
- Anamnese: o texto de medicamentos enviado antes não volta para a tela; quem usa medicamento precisa informar de novo ao salvar. Corrigir exige o servidor devolver esse texto.
- Avaliação física: documentos anexados não aparecem no app, porque o servidor não os entrega nesta tela.
- As 11 receitas salvas continuam guardadas com asteriscos (a tela mostra limpo) e há 1 par duplicado. Regravar ou apagar exige autorização.
- Medalhas trazem nomes do cadastro, como "3 Dias Seguidos", embora a regra agora conte treinos em sequência. Renomear é alteração de dado.

**Baixa**
- Água aparece como meta, sem registro de consumo.
- Feito/Pendente de cada treino fica guardado no aparelho; trocar de aparelho zera essa marcação (a contagem semanal vem do servidor).
- Nome do app nas lojas e no ícone segue "Gabriel Baú".

## Bloqueios externos

**Compra pelo app (IAP)**
- Produtos ainda não criados no App Store Connect e no Play Console.
- Validação de compra no servidor desligada; módulo de compra nativo não instalado.
- Enquanto isso, o app não vende e não promete venda.

**Contas**
- Contas Apple Developer e Google Play, credenciais de assinatura e fichas das lojas.
- Conta de teste para o revisor das lojas.
- Pendências jurídicas marcadas nas páginas legais.

**Build físico**
- Gerar e instalar build de iPhone e de Android.
- Aparelhos com relógio pareado para conferir as leituras de saúde.
