# Roadmap — Planos de consultoria online

## Pedido atual — atualização para Android e iOS mantendo a web
- [x] Migrar a base web para TanStack Start preservando telas, proteções de acesso, identidade visual e dados; sem publicar.
- [x] Mover alteração de senha/e-mail do admin para serviços da nova base; serviços antigos continuam publicados como segurança.
- [x] Compilação e tipos rigorosos aprovados, 73 telas conferidas no servidor, navegação pública/admin e Financeiro na sessão do proprietário.
- [ ] Concluir a transferência dos demais serviços internos para a nova base; continuam funcionando nos endereços atuais.
- [x] Adicionar o app nativo iOS/Android neste mesmo projeto.
- [ ] Integrar leituras de relógios com permissões de saúde e testar em dispositivos reais; depende dos dispositivos e autorizações do proprietário.
- [ ] Preparar e enviar às lojas oficiais; depende das contas e credenciais Apple/Google e aprovação das lojas.

## Pedido atual — Gestão Patrimonial no BAÚ Finance
- [x] Criar persistência privada para planos de distribuição, saldos/metas por categoria e aportes/retiradas, com classificação das despesas existentes.
- [x] Implementar cálculos exatos em centavos, recebidos confirmados, extras opcionais, saldo livre, alertas e histórico mensal.
- [x] Criar a aba Gestão Patrimonial com edição mensal/futura, movimentos, metas, despesas vinculadas e evolução visual.
- [x] Validar 24 testes, persistência da distribuição/meta, mudança de mês, bloqueio de retirada sem saldo, mobile e RLS administrativa; nenhum usuário temporário ou aporte fictício criado, sem publicar.
- [ ] Exercitar edição/exclusão com um aporte real: aguarda um valor real autorizado por Gabriel; o CRUD está implementado, mas não foi alimentado com dados fictícios.

## Pedido atual — BAÚ Finance
- [x] Criar tabelas financeiras privadas com proprietário, RLS administrativa e recorrências sem duplicação.
- [x] Importar recebimentos previstos e despesas recorrentes de dezembro/2026, conferindo os totais informados.
- [x] Criar Admin → Financeiro com resumo, entradas, saídas, calendário, planejamento, edição e persistência.
- [x] Validar cálculos, recorrência, recarga e layout no iPhone/desktop; acesso protegido por AdminGuard e RLS proprietária, sem achados ativos na varredura.
- [x] Publicar a versão oficial para uso do administrador baugabriel@icloud.com; rota oficial respondeu HTTP 200 após o deploy.
- [x] Adicionar caixinhas de economia com saldos, metas, depósitos/retiradas e evolução mensal visível; persistência, edição, exclusão, cálculos em centavos, RLS proprietária e mobile validados com 15 testes e fluxo administrativo real; dados sintéticos removidos e nenhuma publicação automática.

## Pedido atual — anexos e cadastro do cliente
- [x] Vincular valores revisados dos anexos ao cadastro com data e fonte, sem aplicar unidades ambíguas.
- [x] Incluir todos os documentos revisados no contexto das novas prescrições e impedir falha silenciosa; função atualizada, sem gerar nem substituir protocolo real.
- [x] Atualizar medidas confirmadas do Lemuel e percentual de gordura documentado; salvamento e leitura após recarga validados no Admin, celular/computador e 18 testes aprovados.
- [ ] Publicar os novos controles da tela: aguarda autorização de Gabriel; dados do cadastro já foram atualizados.

## Pedido atual — pacote HYROX 90
- [x] Ler briefing e seis PDFs; Gabriel confirmou ciência/autorização de Lemuel para uso privado dos documentos.
- [x] Criar acompanhamento reutilizável de 90 dias: calendário, fases, séries, corrida/HYROX, revisões e painel do treinador.
- [x] Vincular os dados documentados e seis PDFs privados ao cadastro deste rascunho, sem dados pessoais no repositório e sem liberar prescrição antes da aprovação.
- [x] Validar aluno/admin em conta sintética, isolamento e PDFs privados, persistência de séries/revisões, datas e telas no celular/computador; 15 testes aprovados e PDF conferido visualmente.
- [ ] Liberar o protocolo real de Lemuel: aguarda revisão e aprovação de Gabriel, confirmação de triagem, prova e distribuição da corrida; nenhum acesso pago concedido.

## Pedido atual — publicação e protocolo de 90 dias
- [x] Conferir site oficial no navegador: título inicial, imagem de compartilhamento 1200×630, blog, artigo e restauração ao voltar; mapa válido com 18 URLs públicas (16 artigos) e robots.txt apontando para ele.
- [x] Corrigir erro 401 do gerador no rascunho usando conexão pública local; três testes aprovados, app abriu no navegador e compilação OK.
- [ ] Publicar esta versão: ferramenta bloqueia publicação em rascunhos; depende de aceitar o rascunho e publicar no projeto principal. Verificação de segurança do projeto sem apontamentos, nova verificação indisponível neste rascunho.
- [x] Criar cadastro de Lemuel neste rascunho com nome, e-mail e senha fornecidos: perfil lido após criação e entrada validada no navegador; sem envio de e-mail, sem adicionar dados pessoais ao arquivo de exemplos, sem conceder assinatura nem acesso admin. O cadastro não se transfere ao site oficial ao aceitar o rascunho.
- [ ] Criar cadastro no site oficial: o cadastro acima existe apenas neste rascunho; usar a criação de clientes do Admin no site oficial.
- [x] Preparar protocolo HYROX de 90 dias para Lemuel neste rascunho usando o pacote autorizado: início 01/12/2026, revisões 30/12/2026, 29/01/2027 e 28/02/2027; rascunho privado aguardando revisão, preservando prescrições externas.

## Pedido atual — correções de SEO
- [x] Corrigir título principal do blog e informações de compartilhamento da página inicial.
- [x] Criar mapa das páginas públicas e artigos publicados, com referência em robots.txt.
- [x] Verificar blog no celular/computador, artigo, retorno à página inicial e mapa com 16 artigos; registrar correções na revisão e salvar sem publicar.

## Pedido atual — catálogo editável e grade semanal
- [x] Criar catálogo admin com concentração, meia-vida e fonte transcritas, sem doses-base ou preenchimento automático.
- [x] Gerar semanas em branco para transcrição, dados informativos do cliente e PDF Gabriel Baú.
- [x] Testar sessão admin, cadastro/edição/exclusão com leitura após recarga, 12 semanas/2 compostos, PDF de duas páginas e isolamento ao remover cliente; 375/550px sem transbordamento, sete testes e compilação OK. Registros sintéticos excluídos; sem sessão redireciona ao login. Verificação de segurança sem críticos; publicação solicitada ao final deste pedido. Impressão física não testada.

## Pedido atual — tabela da prescrição médica e PDF
- [x] Incluir tabela semanal manual, com dados opcionais do cliente cadastrado, sem cálculo de doses, combinações ou TPC.
- [x] Aplicar identidade Gabriel Baú ao registro e PDF; manter rascunhos restritos à sessão e limpar ao trocar cliente.
- [x] Validar com sessão admin: busca real, dados no PDF, transcrição sem propagação, limpeza ao remover cliente, tabela de 10 semanas/4 medicamentos preservada no PDF, 375/550/1280px sem transbordamento e sem erros de execução; acesso sem sessão redireciona ao login. Cinco testes e compilação OK; não publicado.

## Pedido atual — base de estudo por cliente no Admin
- [x] Buscar clientes do cadastro e mostrar dados informados, sem gerar prescrições hormonais.
- [x] Incluir índice de substâncias, notas e referências de estudo no PDF; descartar rascunho ao trocar de cliente com confirmação.
- [x] Validar busca real com sessão admin, notas e conteúdo do PDF, celular/desktop sem transbordamento, limpeza das notas ao remover cliente, teste de isolamento e compilação OK; sem sessão redireciona ao login. Não publicado.

## Pedido atual — página enviada de ciclos e TPC
- [x] Adaptar para acompanhamento médico no Admin, sem recomendações automáticas de doses, ciclos ou TPC.
- [x] Incluir registro, observações, checklist de exames solicitados e relatório PDF, sem armazenamento local de dados sensíveis.
- [x] Validar com sessão admin: registro temporário, checklist, exclusão e PDF sintético; acesso sem sessão redireciona ao login; 375px/550px/desktop sem transbordamento; compilação OK. Não publicado.

## Pedido atual — marcações posturais automáticas
- [x] Sugerir pontos e linhas nas fotos com explicações, sem inventar medidas ou classificações clínicas.
- [x] Permitir revisão/correção no admin e incluir marcações no laudo do aluno e PDF.
- [x] Dez testes aprovados e compilação OK; análise real de figura sintética concluída sem pontos por evidência insuficiente. Com marcação simulada, correção, salvamento/leitura e bloqueio sem revisão conferidos no admin; rascunhos removidos. Nenhuma avaliação real nem app publicado.
- [ ] Validar precisão das sugestões e PDF com fotos reais: aguarda aluno e avaliação autorizados, junto da validação ponta a ponta abaixo.

## Pedido atual — padrão do laudo de movimento
- [x] Organizar laudo e análise na mesma avaliação, com registros por vista e dados angulares por marcação do treinador.
- [x] Retirar Rosca Scott e Desenvolvimento da seleção de testes sem apagar histórico.
- [x] Validar seis testes de cálculo/seleção e exportação PDF sintética; três páginas revisadas visualmente sem cortes ou sobreposição; compilação aprovada, sem publicar. Persistência/publicação com avaliação real permanece dependente de autorização, conforme pendência abaixo.

## Pedido atual — concluir avaliações de movimento
- [x] Analisar fotos e amostras de vídeos no admin, com revisão antes de publicar.
- [x] Preservar versões publicadas e proteger mídias; liberar histórico e laudo ao aluno.
- [x] Rastrear a avaliação usada na prescrição e bloquear exercícios explicitamente vetados, sem alterar prescrições manuais.
- [x] Validar compilação, 19 testes, análise visual com imagem sintética, bloqueio de publicação sem revisão e limpeza do rascunho; sem publicar o app.
- [ ] Validar publicação, aviso, PDF e treino ponta a ponta com avaliação real aprovada: depende de aluno e avaliação autorizados; nenhum laudo real foi publicado neste turno.

## Pedido atual — responsividade cliente e admin
- [x] Revisar layouts compartilhados, navegação, abas, tabelas e janelas.
- [x] Corrigir os problemas encontrados sem mudar regras, identidade ou acesso.
- [x] Validar navegação admin, detalhes de cliente e janelas entre 320 e 1280px; compilação aprovada, sem publicar. Telas de cliente conferidas isoladamente com a conta admin, sem alterar permissões; conteúdo de protocolos de aluno ativo não validado por falta de sessão autorizada de aluno.

## Pedido atual — identificação dos conteúdos
- [x] Atualizar rótulos visíveis de protocolos, análises e relatórios para Equipe GB sem inventar revisão pessoal.
- [x] Conferir referências remanescentes e validar timeline com dados de teste e PDF exportado; compilação aprovada, sem publicar. Conta do proprietário redireciona ao admin, portanto histórico real de aluno não foi validado. Ferramentas técnicas de IA no admin/blog e avisos de automação permanecem transparentes.

- [x] Conferir funcionalidades disponíveis e jornadas públicas existentes.
- [x] Atualizar cards e comparação Start / Evolution / Premium sem alterar contratos ou pagamentos.
- [x] Verificar CTAs, login e apresentação em mobile, tablet e desktop.
- [x] Relatar limitações e deixar pronto para revisão, sem publicação.
- [x] Atualizar dieta personalizada e limites de ajuste alimentar nos cards e comparação; validar sem alterar cobrança.

## Histórico anterior (fora deste pedido)

- [ ] 1. Unificar Hoje: /dashboard oficial, /renascer redireciona, um único score, check-in inline, CTA única, remover código morto
- [ ] 2. Ligar Nutrição ao Diário Nutricional (registrar refeição a partir do plano + feedback)
- [ ] 3. Estados reutilizáveis: PageLoadingState / PageErrorState / PageEmptyState em Nutrição, Diário, Aeróbico, Evolução, Receitas, Mindset
- [ ] 4. Unificar navegação desktop/mobile (5 itens + Mais, 44px, dvh)
- [ ] 5. Instrumentar eventos de produto P0
- [ ] 6. Typecheck/build + validação de navegação e fluxos

## Pedido atual — HYROX 90 oficial do Lemuel
- [x] Protocolo do Lemuel cadastrado como rascunho no app oficial (treinos A/B/C, rotina, fases, festas, referência inicial).
- [x] Check-in semanal, triagem, status das revisões, carga anterior, estações HYROX, gráficos, indicadores, 30/60/90 dias; 12 testes OK.
- [ ] Aprovar o protocolo e testar como Lemuel: aguarda revisão de Gabriel; acesso completo do Lemuel ainda não concedido.

## Pedido atual — apps nativos iOS/Android com dados de saúde
- [x] App de celular criado em `expo/` com a identidade GB, tela Hoje (semana, sono, FC repouso, VFC, calorias, exercício, distância, treinos) e conexão com Apple Saúde / Health Connect; 4 testes de cálculo OK; conferido apenas na Quick view com dados de exemplo.
- [x] Rotas do app (conta, treino, dieta, evolução, avaliação, saúde, links, exclusão) e regras de acesso com 11 testes.
- [x] Abas Hoje, Treino, Dieta, Evolução, Perfil; entrar, privacidade, excluir conta; lembrete local de treino; envio dos dados do relógio.
- [x] Identificador definitivo `br.com.gabrielbau.app`; contato de privacidade suporte@gabrielbau.com.br.
- [x] Ficha das lojas; aviso no Admin para pedidos de exclusão pendentes; regras de acesso da tabela de pedidos. Envio gerenciado pelo Lovable, sem EAS.
- [x] Corrigir revisão: limitar teste a um treino, impedir exclusão automática com cobrança pendente, incluir arquivos HYROX e proteger check-ins/sincronização sem plano; manter avaliações publicadas disponíveis ao proprietário.
- [ ] Publicar o site antes do envio às lojas: aguarda autorização; nenhuma versão TestFlight enviada.
- [ ] Conferir todas as telas na Quick view com uma conta de aluno.
- [ ] Notificações enviadas pelo servidor (push remoto): depende de conta Firebase/Apple ativa.
- [ ] Testar em iPhone + Apple Watch e Android + relógio reais: depende da instalação pelo proprietário (conta Apple Developer / Play Console).

## Pedido atual — diferenciais no app de celular
- [x] Treino: marcar cada série, intervalo de descanso automático (+15 s / pular) e tempo real de treino no registro.
- [x] Cardio à parte do treino de força (registro e últimas sessões); lista de compras com itens marcáveis; check-in com peso e fotos de frente, lado e costas.
- [x] 28 testes do servidor e 11 do app aprovados; telas abertas na Quick view sem conta de aluno. Revisão automática apontou 1 item de baixa gravidade cujo relatório se perdeu antes da leitura: repetir a revisão.
- [x] Anamnese no app (salva no perfil e pede os primeiros planos), diário de hoje com foto do prato, receitas, conquistas, análise das fotos do check-in e lista de alunos para o administrador. 7 testes novos do servidor e 2 do app; telas abertas na Quick view sem conta.
- [ ] Exames e documentos no app: hoje só o administrador lê esses registros; liberar ao aluno exige decisão do proprietário sobre o que ele pode ver.
- [ ] Administrador abrir treino e dieta de um aluno pelo app: hoje a lista mostra só o resumo; o detalhe segue no painel da web.
- [ ] Conferir anamnese, diário, receitas, conquistas e análise com conta de aluno e no celular.
- [ ] Venda dentro das lojas (assinatura pela Apple/Google): depende das contas ativas e da decisão de preços.
- [ ] Conferir cardio, check-in e lista com conta de aluno e no celular; câmera exige nova instalação do app.

## Pedido atual — Fase 1 da base legal pública (somente prévia)
- [x] `/termos` e `/suporte` públicos; `/privacidade` e `/excluir-conta` com os textos aprovados em 21/12/2026; título, descrição e endereço canônico por rota.
- [x] Atendimento interno do aluno movido para `/atendimento`; `/entrar` redireciona para `/auth`.
- [x] Links legais no rodapé da página de vendas, em `/auth` e no Perfil do app.
- [x] Botões de compra pelo Stripe removidos das telas; compra externa leva aos planos atuais (Asaas). Teste automático impede a volta.
- [ ] Itens [CONFIRMAR]/[JURÍDICO VALIDAR] e a data de publicação: aguardam jurídico/contábil; os textos não podem ser publicados com eles.
- [ ] Desligar no servidor as funções antigas do Stripe (checkout e portal): exige alteração no backend em produção, aguarda autorização.
- [ ] Texto legal a confirmar pelo proprietário: a política cita só OpenAI, mas há leituras pelo Google Gemini; chat de atendimento interno x suporte só por e-mail.
- [ ] Publicar: proibido nesta etapa.

## Pedido atual — limpeza para a publicação nas lojas
- [x] Páginas de venda antigas removidas; `/landing-app`, `/landing-classica`, `/quiz`, `/v2` e `/checkout-success` levam a `/auth`, e `/oferta` aos planos atuais.
- [x] Cancelamento do Start alinhado à regra aprovada (a qualquer tempo, acesso até o fim do período pago) nos planos, no checkout e nas perguntas frequentes.
- [x] Resumo de privacidade do app e descrição das lojas atualizados com check-in com fotos, cardio e lista de compras.
- [ ] Projeto antigo "Gabriel Baú Connect" (pastas `android/`, `ios/`, telas `/connect`): remoção aguarda resposta do proprietário sobre alunos que ainda o usam.
- [ ] Funções antigas do Stripe no servidor: desligar só depois de publicar o site, pois o site publicado ainda as chama.

## Pedido atual — Fase 2: V1 nativa, segurança e coerência (somente prévia, sem publicar)
- [x] Coerência: FAQ com suporte por e-mail e regra de cancelamento aprovada; privacidade cita OpenAI e Google (Gemini); landings antigas levam a `/auth` e `/oferta` aos planos; Admin (Planos de Venda, Planos Comerciais, ficha do cliente) sem botões de Stripe. Conferido no navegador em 390 px, sem estouro lateral.
- [x] `/atendimento` como "Acompanhamento": tela montada em teste com sessão simulada (título, aviso de respostas automáticas, suporte oficial por e-mail, sem promessa de conversa pessoal, sem link de pagamento); 4 testes. Não vista no navegador com conta de aluno real.
- [x] Compra pela loja, arquitetura: identificadores centralizados com `[CONFIRMAR NOS CONSOLES]`, adaptador isolado que nunca relata compra, validação no servidor que recusa tudo, tela Plano no app (3 planos, restaurar, gerenciar, ativo/inativo/vencido e origem) com link no Perfil. Tela conferida na Quick view com respostas simuladas do servidor: "Indisponível na loja" nos três, nenhum botão de assinar, restaurar não ativa nada. Sem link de compra externa dentro do app.
- [ ] Compra pela loja de verdade: contas Apple e Google ativas, 3 produtos criados nos consoles com preço, chaves do servidor (Apple: 3; Google: 1), módulo nativo de compra (nova instalação), tabela de compras confirmadas e avisos das lojas ao servidor.
- [x] Treino com carga e repetições por série, "Última vez", treino que sobrevive ao fechamento, envio offline sem duplicar, foto reduzida antes do envio: testes do app e do servidor; campos e "Última vez" vistos na Quick view com dados simulados.
- [ ] Só aparelho prova: descanso com tela bloqueada, câmera e redução de foto, permissões negadas (saúde, fotos, notificação), uso sem relógio, modo avião e reenvio, botão "Gerenciar assinatura" abrindo a loja.
- [x] App revisado: entrar e nova senha (senha errada, sem internet, muitas tentativas, links de Privacidade, Termos e Suporte), Hoje (relógio conectado sem leituras), dieta e lista (sem plano leva à tela Plano, vazio, erro), avaliação (leitura, não encontrada, sessão vencida). 10 testes de mensagens e conferência na Quick view com respostas simuladas.
- [x] Mensagens de foto grande, câmera negada e sessão vencida cobertas por teste de texto; não disparadas em tela.
- [ ] Dieta e Evolução com conteúdo: só aparecem com sessão de aluno; vistas na Quick view apenas no estado "entre com a sua conta".
- [x] Segurança: 33 testes aluno A x B sobre as regras lidas do banco (modelo, não teste ao vivo), 7 buckets privados, exclusão com fixtures cobrindo conta, 19 tabelas e arquivos e preservando pagamento.
- [x] Três permissões fechadas no banco em 22/12/2026 (07:04 UTC), com autorização do proprietário: aluno não cria a própria assinatura nem o próprio protocolo, e o contador de teste só sobe. Conferido por leitura do banco; registro em `docs/seguranca/migracao-pendente-acessos.*`. Cortesia de 30 dias do `/convite` encerrada no código.
- [ ] Testes de comportamento da migração com uma conta de aluno de teste (recusa de gravação, contador, compra Asaas de teste) e publicação do site com o `/convite` novo.
- [x] Backup, restauração e MFA documentados em `docs/seguranca/backup-restauracao-mfa.md`: backup diário não conferido na tela, restauração nunca testada, nenhum administrador com segunda etapa.
- [ ] Ativar segunda etapa do administrador e testar restauração em projeto separado: aguardam autorização.
- [x] Ficha do app: identificador `br.com.gabrielbau.app` nas duas lojas, versão 1.0.0, saúde só leitura, sem microfone, textos de permissão em português, ícone 1024 e tela de abertura escura; 5 testes. A tela de abertura e a redução de fotos exigem nova instalação do app.
- [ ] Ficha das lojas (`store.config.json`): mantida sob a chave `en-US`, a única que o envio pelo Lovable lê; os textos já estão em português e não há tradução em inglês. O idioma principal "Português (Brasil)" é escolhido nos consoles das lojas, no envio; endereço público da política depois de publicar o site.
- [x] Admin → Planos de Venda virou histórico somente leitura (5 planos antigos marcados "Encerrado", sem chave, edição ou ação); teste impede preço antigo em tela de aluno; conferido no navegador em 390 px.
- [ ] Publicar, enviar às lojas, textos `[CONFIRMAR]` do jurídico: fora desta fase.

## Pedido atual — redesign visual do app nativo (3 etapas, somente prévia, sem publicar)

Etapa 1 — base visual, navegação, Hoje, Treino, detalhe do treino e Cardio
- [x] Paleta nova (preto #0B0B0B, grafite #1E1E1E, #3A3A3A, branco quente #EDEBE7, cinza-esverdeado #2F3A36, bronze só como acento) em `expo/global.css`, `expo/lib/theme.ts`, `expo/tailwind.config.ts`, `expo/app.json` (fundo e abertura). Evidência: Quick view em 390 px.
- [x] Componentes compartilhados em `expo/components/ui`: Button (um só botão principal em iPhone, Android e Quick view), Card/FeatureCard, Chip, Field/Input, ProgressBar/Segments, StatusBadge/IconTile/LetterTile, MetricTile, Collapsible; avisos, esqueleto de carregamento, interruptor e barra inferior ajustados.
- [x] Números sem serifa em todo o app (inclusive Dieta, Evolução, Compras, Diário, Conquistas, Avaliação e Alunos, só a fonte e o tamanho); serifa apenas no título da tela.
- [x] Hoje, Treino, detalhe do treino e Cardio redesenhados. Evidência: Quick view com respostas simuladas em 390 px, sem estouro lateral; última ação do treino acima da barra fixa (medido).
- [x] Testes do app: 64 em 12 arquivos; tipos (app e Quick view) e lint sem erros.
- [ ] Conferência em iPhone e Android reais (barra inferior nativa, interruptor nativo, teclado sobre os campos de carga): só aparelho prova. A nova cor de fundo/abertura exige nova instalação do app.
- [ ] "Feito/Pendente" por treino e "Próximo treino" usam o que este celular registrou; o servidor só informa a contagem da semana. Sem histórico no aparelho, o próximo treino segue a ordem do plano pela contagem.


Etapa 2 — Entrar, Dieta, Diário, Lista de compras, Receitas e coerência (feita na prévia)
- [x] Entrar: marca GB Engenharia do Movimento, mostrar/ocultar senha, recuperação em passo próprio (o aviso do link só aparece depois do pedido e é o mesmo com ou sem conta), sem "conta criada pela Equipe GB". Evidência: Quick view 390 px.
- [x] Dieta: macros de cada dia vêm das refeições daquele dia (`expo/lib/diet.ts`, 7 testes). Fonte da incoerência: o plano guarda um só `macros_diarios` (o do dia de treino) e a tela mostrava esse conjunto também no descanso; as refeições do descanso já trazem os próprios macros. Sem macros nas refeições, a tela mostra só as kcal e "Macros deste dia não informados no plano".
- [x] Diário: registro digitado sem macros aparece como "macros não informados", nunca 0/0/0 (`expo/lib/food-day.ts`, 4 testes); foto do prato como ação principal; macros opcionais ao digitar; explicação antes do pedido da câmera.
- [x] Lista de compras: progresso, categorias recolhíveis, item riscado com marca; marcações preservadas (conferido após recarregar).
- [x] Receitas: texto limpo na tela (`expo/lib/recipe-text.ts`, 5 testes), sem título repetido, tempo/kcal/macros só quando a receita informa, favorita com ícone, exclusão com confirmação. Servidor passa a salvar limpo e devolve a receita já existente em vez de duplicar (`src/lib/phone/extras.ts`, 2 testes) — vale no site publicado só após publicar.
- [ ] Receitas já salvas continuam gravadas com asteriscos (11 de 11) e há 1 par duplicado: nada foi apagado nem regravado; aguardam autorização.
- [ ] Conferência em aparelho: teclado sobre os campos de Entrar e do Diário, pedido de câmera, leitura real de foto do prato.
- [ ] Nome do app nas lojas e no Perfil segue "Gabriel Baú" (ficha das lojas não foi tocada).

Etapa 3 — Leitura do dia, Evolução, Check-in, Avaliação, Perfil, Plano, Anamnese, Conquistas, legais (feita na prévia)
- [x] Hoje: "Leitura do dia" com o próximo passo e uma linha por parte do acompanhamento, só com dados reais (`expo/lib/day-reading.ts`, 5 testes). Números de exemplo do relógio removidos; cada estado do relógio tem a sua tela.
- [x] Evolução com linha de peso real, check-ins comparados e avaliações em cartões; leitura das fotos em três achados, checklist de 30 dias e texto recolhido; Avaliação em grade; Check-in com peso em destaque e três fotos em grade.
- [x] Perfil em linhas com ícone, nome com capitalização na exibição, plano sem "GRATUITO"; corrigido Termos/Suporte, que não abriam.
- [x] Plano: fonte do "ativo até 16/12" era um período antigo vencido exibido para um acesso liberado pela equipe; corrigido no app (`expo/lib/store/plan-text.ts`) e no servidor (`src/lib/phone/store.ts`), com testes. Sem compra configurada, a tela só compara os planos.
- [x] Anamnese em seções, pendências nomeadas por campo (`anamnesePending`, 4 testes).
- [x] Conquistas auditadas com os registros reais: 23 treinos, 3 check-ins e 7 de 14 conferem. Sequência passa a contar treinos e respeitar o descanso do plano (`trainingStreaks`, 3 testes) — vale só após publicar.
- [x] Testes: app 104 em 20 arquivos, site 191 em 21; tipos e lint sem erros; Quick view 390 px sem estouro nem erros. Checklist em `docs/prontidao-teste-oficial.md`.
- [ ] Build físico em iPhone e Android: não testado; o app não está pronto para teste oficial antes disso.
- [ ] Publicar o site para as correções de cálculo do servidor valerem: aguarda autorização.
- [ ] Anamnese não recebe de volta o texto de medicamentos; Avaliação não recebe documentos: dependem de o servidor entregar esses dados.
