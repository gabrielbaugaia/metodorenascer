# Migração pendente: três permissões de acesso (NÃO APLICADA)

Estado em 22/12/2026, lido do banco em uso, somente leitura. Nada aqui foi executado.
Arquivos: `migracao-pendente-acessos.sql` (aplicar) e `migracao-pendente-acessos-rollback.sql` (desfazer).

## O que está aberto hoje

| Tabela | Regra atual | O que um aluno consegue |
| - | - | - |
| `subscriptions` | "Users can insert own subscription" (INSERT, `auth.uid() = user_id`) | Criar uma assinatura `active` para si, com qualquer plano e validade, sem pagar. |
| `protocolos` | "Users can insert own protocols" (INSERT, `auth.uid() = user_id`) | Gravar um protocolo próprio que as telas mostram como se viesse da equipe. |
| `trial_usage` | "Users can update own trial_usage" (UPDATE, `auth.uid() = user_id`) | Zerar os contadores do período de teste e repetir treino, dieta e receitas sem limite. |

## O que a migração faz

1. Remove a regra de INSERT do aluno em `subscriptions`.
2. Remove a regra de INSERT do aluno em `protocolos`.
3. Mantém o UPDATE do aluno em `trial_usage`, mas um gatilho só deixa a contagem subir (marcado continua marcado, contador sobe no máximo 1 por vez, dono da linha não muda). Servidor e administrador não são limitados.

Nenhuma linha é alterada ou apagada.

## Quem depende de cada regra (conferido no código em 22/12/2026)

**`subscriptions`, INSERT pelo aluno**
- Único uso: `src/pages/Convite.tsx` (endereço `/convite`, cadastro por indicação). Depois de criar a conta, a página grava para o novo aluno 30 dias de assinatura `active`, plano `free`, direto do navegador.
- No banco não existe hoje nenhuma assinatura com plano `free`: o fluxo não deixou registro em uso.
- Efeito da migração: o cadastro por `/convite` continua criando a conta; a gravação dos 30 dias passa a ser recusada (o erro só vai para o console) e o aluno entra sem acesso.
- Não dependem: convite por link (`/convite/$slug`, função `claim_invite_link`, roda no servidor), Asaas (`asaas-webhook`), criação de cliente e convite pelo Admin (`admin-create-user`, `send-invitation`), Stripe antigo. Todos gravam com a chave do servidor.
- Decisão do proprietário antes de aplicar: (a) encerrar a cortesia de 30 dias do `/convite`, coerente com "acesso só por Asaas ou loja", e remover esse trecho da página; ou (b) manter a cortesia, concedida pelo servidor (por exemplo, um link de convite já existente em Admin → Convites). A migração não deve ser adiada por isso: sem ela, qualquer conta se dá acesso.

**`protocolos`, INSERT pelo aluno**
- Nenhuma tela do aluno grava protocolo. `generate-protocol` e `transcribe-manual-protocol` usam a chave do servidor; `MqoPublishPanel` e as telas de Admin gravam como administrador, coberto pela regra "Admins can manage all protocols".
- Efeito esperado: nenhum.

**`trial_usage`, UPDATE pelo aluno**
- `useEntitlements.markUsed` (site: Treino, Nutrição, Mindset, Receitas, Acompanhamento) marca uso pelo navegador. Só marca e soma 1: passa pelo gatilho.
- Observação: esse código usa "inserir ou atualizar" e não há regra de INSERT do aluno; quando a linha ainda não existe, a marcação já falha hoje. A migração não muda isso. O app de celular já conta receita pelo servidor.
- `AdminAccessControlSection` (leitura) e ajustes do administrador seguem livres.

## Ordem para aplicar (quando autorizado)

1. Exportar o banco antes (Mais → Database → Manage → Settings → Export data).
2. Aplicar `migracao-pendente-acessos.sql` como uma única migração.
3. Conferir as regras:
   ```sql
   select tablename, policyname, cmd from pg_policies
   where schemaname = 'public' and tablename in ('subscriptions','protocolos','trial_usage') order by 1, 3, 2;
   select tgname from pg_trigger where tgrelid = 'public.trial_usage'::regclass and not tgisinternal;
   ```
   Esperado: sem "Users can insert own subscription", sem "Users can insert own protocols", gatilho `trial_usage_guard` presente.
4. Atualizar `docs/seguranca/politicas-snapshot.json` com a mesma consulta de leitura e trocar, em `src/test/security-isolation.test.ts`, a lista esperada de tabelas graváveis pelo aluno de `["protocolos", "subscriptions", "trial_usage"]` para `["trial_usage"]` (UPDATE limitado pelo gatilho). Rodar a suíte.
5. Testes de comportamento com uma conta de teste de aluno (não usar aluno real):
   - inserir em `subscriptions` para si: deve ser recusado;
   - inserir em `protocolos` para si: deve ser recusado;
   - com `used_workout = true` e `used_recipe_count = 1`, tentar gravar `false` e `0`: os valores devem permanecer `true` e `1`; tentar gravar `5`: deve ficar `2`;
   - comprar pelo Asaas em ambiente de teste, aceitar um convite por link e criar cliente pelo Admin: a assinatura deve aparecer normalmente;
   - gerar protocolo pelo Admin e pela anamnese do aluno: o protocolo deve ser gravado.
6. Publicar o site só depois da decisão sobre `/convite`.

## Como desfazer

Aplicar `migracao-pendente-acessos-rollback.sql`. Ele recria as duas regras com o texto original e remove o gatilho e a função. Não mexe em dados; assinaturas ou protocolos criados entre uma coisa e outra permanecem.

## Riscos

- Um fluxo não mapeado que grave assinatura ou protocolo com a sessão do aluno passaria a falhar. A busca no código (site, app e funções do servidor) não encontrou outro além do `/convite`.
- O projeto tem um único banco para prévia e site publicado: aplicar a migração vale imediatamente para os alunos reais.
