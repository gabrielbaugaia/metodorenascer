# Backup, restauração e MFA do administrador

Estado real em 22/12/2026. Nada foi alterado em produção para escrever este documento.

## 1. Backup do banco

### O que existe
- Backup automático diário do banco (estrutura e dados), com retenção de cerca de 14 dias.
- Não há recuperação para um horário qualquer: só para um dos pontos diários.
- Arquivos (fotos de check-in, avaliações, documentos, PDFs) **não** entram nos backups nem na exportação.
- Um único banco atende a prévia e o site publicado.

### O que não foi possível confirmar daqui
- Data e hora do backup mais recente e quantos pontos existem: a lista só aparece em **Mais → Database → Manage → Backups**. Conferir ali e anotar a data UTC do mais novo.
- Nunca foi feito um teste de restauração deste projeto.

### Rotina recomendada
1. Semanal: abrir **Mais → Database → Manage → Backups** e confirmar que há um backup das últimas 24 horas.
2. Mensal e antes de qualquer migração: **Mais → Database → Manage → Settings → Export project data → Export data → Database → Export → Start export**. Baixar pelo link do e-mail ou em **Mais → Storage** e guardar fora do projeto. Limite: uma exportação a cada 24 horas.
3. Mensal: baixar os arquivos em **Mais → Storage** (buckets privados dos alunos), já que não entram em backup nem em exportação.

A exportação contém o banco inteiro e as contas com senha protegida. Não contém arquivos, código das funções, segredos nem configurações de login.

## 2. Restauração

### Restaurar no próprio projeto (emergência)
1. Fazer uma exportação do estado atual antes (passo 2 acima).
2. **Mais → Database → Manage → Backups**, escolher o ponto e clicar em **Restore to this backup**.
3. O banco fica indisponível por alguns minutos.

Consequências, sem volta:
- tudo o que foi gravado depois do ponto escolhido é perdido (treinos, check-ins, pagamentos registrados);
- a estrutura do banco também volta, e o site pode deixar de combinar com ela;
- não é possível restaurar uma tabela só.

Depois de restaurar: abrir login do aluno, Hoje, treino, check-in, Admin → Clientes e Admin → Pagamentos, e reconciliar com o Asaas os pagamentos do intervalo perdido.

### Teste de restauração sem tocar em produção
1. Exportar o banco.
2. Restaurar a exportação em um projeto separado, próprio.
3. Reconfigurar login e chaves no destino (não vêm na exportação).
4. Entrar com uma conta de aluno: as senhas continuam valendo.

Bloqueio: exige um projeto separado do proprietário. Não executado.

## 3. MFA (segunda etapa de login) do administrador

### Estado real
- Contas com papel de administrador: 1.
- Segunda etapa cadastrada em qualquer conta: nenhuma (0 fatores registrados).
- O site não tem tela para cadastrar a segunda etapa nem exige essa etapa para abrir o Admin. O Admin é protegido por login com senha, papel de administrador conferido no servidor (`user_roles`, `AdminGuard`) e regras de acesso por tabela.
- Se a segunda etapa está habilitada nas configurações de login do projeto: não verificado.

### Risco
A senha do administrador é a única barreira para dados de saúde de todos os alunos e para o módulo financeiro.

### Passo a passo para ativar (a fazer, com autorização)
1. Habilitar o fator por aplicativo autenticador (TOTP) nas configurações de login do projeto.
2. Criar no Admin a tela "Segurança da conta": gerar o QR, confirmar o código de 6 dígitos e mostrar o estado.
3. No login, pedir o código quando a conta tiver a segunda etapa cadastrada.
4. Exigir sessão com segunda etapa no `AdminGuard` e nas funções do servidor que conferem administrador; só depois disso, opcionalmente, nas regras de acesso das tabelas administrativas.
5. Antes de exigir: cadastrar o fator na conta do proprietário, guardar o segredo em local seguro e definir a recuperação (segundo aparelho ou segundo administrador), para não trancar o único administrador.
6. Testar com uma conta de teste: senha correta sem código não abre o Admin.

Os passos 2 a 4 são código e podem ser preparados em prévia. O passo 1 e o cadastro do fator alteram a conta e o login em uso: aguardam autorização.

### Medidas imediatas que não mudam o sistema
- Senha exclusiva e longa na conta do administrador, guardada em gerenciador de senhas.
- Segunda etapa ativada no e-mail da conta (iCloud), que é por onde se redefine a senha.
