# Administração e implantação — BAIRRO FC

## 1. Variáveis de ambiente (frontend)

Copie `.env.example` para `.env` e preencha:

```
VITE_SUPABASE_URL=https://<projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<chave anon/publishable>
```

- A chave **anon/publishable** é pública por design (uso no frontend).
- **Nunca** coloque a `service_role` key no frontend.
- Sem `.env`, o app entra em **modo local** (persistência no próprio dispositivo, com aviso visível na interface). O modo local existe apenas para desenvolvimento — o banco real é o Supabase.

## 2. Banco de dados (Supabase)

Migrações aplicadas (nome → conteúdo):

| Migração | Conteúdo |
|---|---|
| `bairro_fc_schema_core` | 33 tabelas do domínio, enums, índices, funções auxiliares e trigger `on_auth_user_created` → `handle_new_user()` |
| `bairro_fc_rls_storage_seed` | RLS em todas as tabelas, buckets `avatars`/`crests`/`documents`, pesos do overall em `app_settings`, 21 emblemas, categorias e 16 exercícios semente |
| `bairro_fc_send_notification_fn` | Função `send_notification(...)` (SECURITY DEFINER) para notificar outros usuários respeitando RLS |
| `bairro_fc_admin_fns` | Função `admin_set_user(...)` (SECURITY DEFINER) para papéis/administração, com auditoria automática |
| `bairro_fc_admin_bootstrap` | Tabela `admin_bootstrap` (sem políticas) + `handle_new_user()` endurecida |

## 3. Administrador inicial (bootstrap seguro)

O cadastro público **nunca** permite escolher administrador (o campo não existe no formulário e o trigger rejeita `role='admin'` vindo de metadados não autorizados).

Para autorizar o primeiro administrador, rode no **SQL Editor do Supabase**:

```sql
insert into public.admin_bootstrap (email) values ('seu-email@dominio.com') on conflict do nothing;
```

Quando esse e-mail se cadastrar, o trigger cria o perfil com `is_admin = true` e a role `admin`.

Depois disso, qualquer promoção/revogação é feita na própria área **Administração** da plataforma (função `admin_set_user`, registrada em `audit_logs`). Um administrador não pode rebaixar a própria conta.

## 4. Segurança (RLS)

- Todas as 33 tabelas têm RLS habilitado e políticas por papel/vínculo.
- Perfis são privados por padrão; a descoberta por olheiros depende de `player_profiles.discovery_enabled`.
- Vínculos de responsável (`guardian_links`) precisam de confirmação e podem ser revogados.
- Notificações entre usuários passam pela função `send_notification` (não é possível escrever na tabela de terceiros direto).
- Acessos sensíveis (promoções, vínculos, revisões) gravam em `audit_logs` (leitura restrita a `is_admin()`).
- Storage: buckets `avatars`/`crests`/`documents` **privados** com políticas por dono/membro; leitura pública de escudo (`st_read`) para `crests`.

## 5. Auth

- Cadastro por e-mail+senha com **confirmação de e-mail** (`mailer_autoconfirm=false`).
- `site_url` e allow-list do Auth devem apontar para o domínio de produção (ex.: `https://<app>.vercel.app`) — atualize em **Authentication → URL Configuration** após o deploy.

## 6. Pós-deploy (checklist)

1. Deploy no Vercel (build: `npm run build`, output: `dist`).
2. Supabase → Authentication → URL Configuration: `site_url` = domínio de produção; adicionar o domínio na allow-list de redirects.
3. Inserir o e-mail do administrador em `admin_bootstrap` (seção 3).
4. Testar: cadastro → confirmação de e-mail → login → onboarding → criação de registro → persistência após logout/login.

## 7. Endurecimento de segurança (2026-12 — migrations versionadas)

Migrations aplicadas (na ordem; todas reversíveis por `DROP`/recriação documentada no corpo de cada uma):

| Migration | O que faz |
| --- | --- |
| `bairro_fc_security_hardening` | `REVOKE` total da tabela `admin_bootstrap`; gravação de `user_roles` bloqueada; `handle_new_user`/`admin_set_user`/`send_notification`/`admin_get_platform_summary` só via RPC com verificação de admin (anti auto-promoção); `enforce_profile_privileges` impede alterar `is_admin`/papel de terceiros; políticas de `academy_members` (convite obrigatório), `invitations`, `enrollments`, `categories`, `player_attributes`, `match_players`, `audit_logs`, `training_sessions` (helper `can_view_training_session`), `appointments` (IDOR corrigido), `guardian_links` (handshake + revogação); storage `documents` restrito a dono/membro e `crests` a dono/admin; limites de bucket (2 MB escudo, 10 MB documentos). |
| `bairro_fc_fix_handle_new_user` | Corrige `handle_new_user` (referenciava coluna inexistente — todo signup falhava com `42703`). |
| `bairro_fc_security_trigger_definer_fix` | Triggers anti-privilegio agora só atuam fora de RPCs legítimos (GUC `bfc.definer_write` + `is_privileged_db_session()`), permitindo `admin_set_user` via RPC. |
| `bairro_fc_guardian_status_alignment` | CHECK de `guardian_links.status` alinhado aos vocabulários do app (`pendente/aprovado/recusado/ativo/revogado`). |
| `bairro_fc_storage_policy_correlation_fix` | Corrige auto-correlação de coluna nas políticas de storage (`storage.foldername(name)` amarrado a `a.name`) que bloqueava upload de escudos. |
| `bairro_fc_fix_player_profiles_recursion` | Elimina recursão infinita (`42P17`) de `p_pp_select` — SELECT em `player_profiles` estava impossível; visibilidade por academia via helper `SECURITY DEFINER can_see_player_profile`. |

Verificações executadas contra a base (dados sintéticos, removidos ao final): auto-promoção, escrita direta em `user_roles`, leitura de `admin_bootstrap`, join sem convite, RPCs de admin como comum, IDOR de agenda/vínculos, injeção em avaliações, upload em bucket de terceiros, notificação direta para terceiros — **todos bloqueados**; fluxos legítimos (donos, treinadores, atletas, responsáveis, olheiros) — **todos permitidos**.

Observações operacionais:

- **Backup:** plano gratuito não tem PITR automático — antes de migrations estruturais futuras, exporte (`pg_dump` via CLI ou Dashboard → Database → Backups).
- **CSP/HSTS** servidos pelo `vercel.json`; se um recurso legítimo novo for adicionado (ex.: CDN externo), atualize a CSP junto.
- Dependências: `react-router-dom` atualizado para `7.x` (CVEs altas corrigidas); restam `esbuild`/`vite` (moderado, **apenas no servidor de dev**, não afeta o build de produção) — atualização para Vite 8 é mudança major, avaliar em sprint dedicado.
