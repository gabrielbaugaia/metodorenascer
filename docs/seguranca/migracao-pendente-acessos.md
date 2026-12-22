# Migração de acessos: três permissões fechadas (APLICADA em 22/12/2026)

Aplicada no banco em uso em 22/12/2026, 04:03 (America/Sao_Paulo), 07:04 UTC, em uma transação, com autorização expressa do proprietário (Gabriel Baú). Não reaplicar.
Arquivos: `migracao-pendente-acessos.sql` (o que foi executado; o nome do arquivo foi mantido) e `migracao-pendente-acessos-rollback.sql` (desfazer).

## Estado conferido depois de aplicar (leitura do banco, 22/12/2026)

- `subscriptions`: sem "Users can insert own subscription". Gravam: administrador e servidor.
- `protocolos`: sem "Users can insert own protocols". Gravam: administrador e servidor.
- `trial_usage`: função e gatilho `trial_usage_guard` presentes; o UPDATE do aluno segue existindo, limitado pelo gatilho.
- Contagens inalteradas, informadas por quem aplicou: `subscriptions` 15 (plano `free`: 0), `protocolos` 37, `trial_usage` 0.
- A cortesia de 30 dias do `/convite` foi encerrada: `src/pages/Convite.tsx` só cria a conta e não grava assinatura. O acesso vem de cadastro ativo pelo Asaas (site) ou de compra pela loja do aplicativo.
- `docs/seguranca/politicas-snapshot.json` e `src/test/security-isolation.test.ts` atualizados: a única tabela de acesso gravável pelo aluno é `trial_usage`.
- Ainda sem prova: os testes de comportamento com uma conta de aluno de teste (item 5 abaixo) não foram executados.

## O que estava aberto antes

| Tabela | Regra anterior | O que um aluno conseguia |
| - | - | - |
| `subscriptions` | "Users can insert own subscription" (INSERT, `auth.uid() = user_id`) | Criar uma assinatura `active` para si, com qualquer plano e validade, sem pagar. |
| `protocolos` | "Users can insert own protocols" (INSERT, `auth.uid() = user_id`) | Gravar um protocolo próprio que as telas mostram como se viesse da equipe. |
| `trial_usage` | "Users can update own trial_usage" (UPDATE, `auth.uid() = user_id`) | Zerar os contadores do período de teste e repetir treino, dieta e receitas sem limite. |

## O que a migração fez

1. Remove a regra de INSERT do aluno em `subscriptions`.
2. Remove a regra de INSERT do aluno em `protocolos`.
3. Mantém o UPDATE do aluno em `trial_usage`, mas um gatilho só deixa a contagem subir (marcado continua marcado, contador sobe no máximo 1 por vez, dono da linha não muda). Servidor e administrador não são limitados.

Nenhuma linha é alterada ou apagada.

## Quem depende de cada regra (conferido no código em 22/12/2026)

**`subscriptions`, INSERT pelo aluno**
- Único uso era `src/pages/Convite.tsx` (endereço `/convite`, cadastro por indicação), que gravava 30 dias de assinatura `active`, plano `free`, direto do navegador. Trecho removido em 22/12/2026.
- No banco não existia nenhuma assinatura com plano `free`: o fluxo não deixou registro em uso.
- Efeito: o cadastro por `/convite` continua criando a conta e registrando a indicação; a conta entra sem acesso até ter um plano ativo.
- Não dependem: convite por link (`/convite/$slug`, função `claim_invite_link`, roda no servidor), Asaas (`asaas-webhook`), criação de cliente e convite pelo Admin (`admin-create-user`, `send-invitation`), Stripe antigo. Todos gravam com a chave do servidor.
- Decisão do proprietário (22/12/2026): cortesia encerrada. Cortesias continuam possíveis só pelo servidor (link de convite em Admin → Convites ou liberação pelo Admin).

**`protocolos`, INSERT pelo aluno**
- Nenhuma tela do aluno grava protocolo. `generate-protocol` e `transcribe-manual-protocol` usam a chave do servidor; `MqoPublishPanel` e as telas de Admin gravam como administrador, coberto pela regra "Admins can manage all protocols".
- Efeito esperado: nenhum.

**`trial_usage`, UPDATE pelo aluno**
- `useEntitlements.markUsed` (site: Treino, Nutrição, Mindset, Receitas, Acompanhamento) marca uso pelo navegador. Só marca e soma 1: passa pelo gatilho.
- Observação: esse código usa "inserir ou atualizar" e não há regra de INSERT do aluno; quando a linha ainda não existe, a marcação já falha hoje. A migração não muda isso. O app de celular já conta receita pelo servidor.
- `AdminAccessControlSection` (leitura) e ajustes do administrador seguem livres.

## Ordem seguida e o que resta

1. Exportar o banco antes (Mais → Database → Manage → Settings → Export data). Não há registro neste repositório de que foi feito.
2. Aplicar `migracao-pendente-acessos.sql` como uma única migração. Feito em 22/12/2026.
3. Conferir as regras:
   ```sql
   select tablename, policyname, cmd from pg_policies
   where schemaname = 'public' and tablename in ('subscriptions','protocolos','trial_usage') order by 1, 3, 2;
   select tgname from pg_trigger where tgrelid = 'public.trial_usage'::regclass and not tgisinternal;
   ```
   Esperado: sem "Users can insert own subscription", sem "Users can insert own protocols", gatilho `trial_usage_guard` presente. Conferido em 22/12/2026.
4. Atualizar `docs/seguranca/politicas-snapshot.json` com a mesma consulta de leitura e trocar, em `src/test/security-isolation.test.ts`, a lista esperada de tabelas graváveis pelo aluno de `["protocolos", "subscriptions", "trial_usage"]` para `["trial_usage"]` (UPDATE limitado pelo gatilho). Rodar a suíte. Feito em 22/12/2026.
5. Testes de comportamento com uma conta de teste de aluno (não usar aluno real). Pendente:
   - inserir em `subscriptions` para si: deve ser recusado;
   - inserir em `protocolos` para si: deve ser recusado;
   - com `used_workout = true` e `used_recipe_count = 1`, tentar gravar `false` e `0`: os valores devem permanecer `true` e `1`; tentar gravar `5`: deve ficar `2`;
   - comprar pelo Asaas em ambiente de teste, aceitar um convite por link e criar cliente pelo Admin: a assinatura deve aparecer normalmente;
   - gerar protocolo pelo Admin e pela anamnese do aluno: o protocolo deve ser gravado.
6. Publicar o site com a página `/convite` sem a cortesia. Pendente: até lá, o site publicado ainda mostra o texto antigo de 30 dias, mas a gravação já é recusada pelo banco.

## Como desfazer

Aplicar `migracao-pendente-acessos-rollback.sql` (não executado; exige nova autorização). Ele recria as duas regras com o texto original e remove o gatilho e a função. Não mexe em dados; assinaturas ou protocolos criados entre uma coisa e outra permanecem.

## Riscos

- Um fluxo não mapeado que grave assinatura ou protocolo com a sessão do aluno passa a falhar. A busca no código (site, app e funções do servidor) não encontrou outro além do `/convite`.
- O projeto tem um único banco para prévia e site publicado: a migração já vale para os alunos reais.
