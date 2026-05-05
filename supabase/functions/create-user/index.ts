import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

type Profile = "professor" | "gestor" | "ipaags";

interface CreateUserPayload {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profile: Profile;
  municipalityId: string;
  schoolId?: string;
  schoolName?: string;
  authorizedDisciplines?: string[];
  provisionalPassword?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function generateProvisionalPassword(): string {
  const length = 12;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";
  let password = "";

  for (let i = 0; i < length; i += 1) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return password;
}

function normalizeAuthorizedDisciplines(disciplines?: string[]): string[] {
  return Array.from(new Set((disciplines ?? []).map((item) => item.trim()).filter(Boolean)));
}

function normalizeSchoolName(value?: string): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\s+/g, " ");
}

function normalizeSchoolNameKey(value?: string): string | null {
  const normalized = normalizeSchoolName(value);
  if (!normalized) return null;
  return normalized.toLowerCase();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return jsonResponse({ error: "Supabase env vars are not configured (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or SERVICE_ROLE_KEY)" }, 500);
  }

  const authHeader =
    req.headers.get("Authorization") ??
    req.headers.get("authorization") ??
    req.headers.get("x-forwarded-authorization");

  if (!authHeader) {
    return jsonResponse({ error: "Missing authorization header" }, 401);
  }

  const authToken = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!authToken) {
    return jsonResponse({ error: "Invalid authorization header" }, 401);
  }

  let payload: CreateUserPayload;

  try {
    payload = (await req.json()) as CreateUserPayload;
  } catch {
    return jsonResponse({ error: "Invalid JSON payload" }, 400);
  }

  const normalizedEmail = payload.email?.trim().toLowerCase();
  const normalizedName = payload.name?.trim();
  const providedPassword = payload.provisionalPassword?.trim();

  if (!normalizedName || !normalizedEmail || !payload.profile || !payload.municipalityId) {
    return jsonResponse({ error: "Missing required fields" }, 400);
  }

  if (providedPassword && providedPassword.length < 6) {
    return jsonResponse({ error: "A senha provisória deve ter pelo menos 6 caracteres" }, 400);
  }

  if (payload.profile === "ipaags") {
    return jsonResponse({ error: "Não é permitido criar usuários IPAAGS pelo painel" }, 400);
  }

  const normalizedDisciplines = normalizeAuthorizedDisciplines(payload.authorizedDisciplines);

  if (payload.profile === "professor" && normalizedDisciplines.length === 0) {
    return jsonResponse({ error: "Informe ao menos uma disciplina autorizada para o professor" }, 400);
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: authData, error: authError } = await adminClient.auth.getUser(authToken);

  if (authError || !authData.user) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const requesterId = authData.user.id;
  const { data: requester, error: requesterError } = await adminClient
    .from("usuario")
    .select("tipo_perfil")
    .eq("id", requesterId)
    .single();

  if (requesterError || !requester) {
    return jsonResponse({ error: "Requester profile not found" }, 403);
  }

  if (requester.tipo_perfil !== "ipaags") {
    return jsonResponse({ error: "User not allowed" }, 403);
  }

  const provisionalPassword = providedPassword || generateProvisionalPassword();

  const { data: createdAuth, error: createAuthError } = await adminClient.auth.admin.createUser({
    email: normalizedEmail,
    password: provisionalPassword,
    email_confirm: true,
  });

  if (createAuthError || !createdAuth.user) {
    return jsonResponse({ error: createAuthError?.message ?? "Falha ao criar usuário no Auth" }, 400);
  }

  const createdUserId = createdAuth.user.id;

  const rollbackAuthUser = async () => {
    await adminClient.auth.admin.deleteUser(createdUserId);
  };

  const { error: insertUserError } = await adminClient.from("usuario").insert({
    id: createdUserId,
    nome: normalizedName,
    email: normalizedEmail,
    telefone: payload.phone?.trim() || null,
    endereco: payload.address?.trim() || null,
    tipo_perfil: payload.profile,
    municipio_id: payload.municipalityId,
    senha_provisoria: true,
    ativo: true,
  });

  if (insertUserError) {
    await rollbackAuthUser();
    return jsonResponse({ error: insertUserError.message }, 400);
  }

  if (payload.profile === "professor") {
    let normalizedSchoolId = payload.schoolId?.trim() || null;
    const normalizedSchoolName = normalizeSchoolName(payload.schoolName);
    const normalizedSchoolKey = normalizeSchoolNameKey(payload.schoolName);

    if (!normalizedSchoolId && normalizedSchoolName && normalizedSchoolKey) {
      const { data: schools, error: schoolsError } = await adminClient
        .from("escola")
        .select("id, nome")
        .eq("municipio_id", payload.municipalityId);

      if (schoolsError) {
        await adminClient.from("usuario").delete().eq("id", createdUserId);
        await rollbackAuthUser();
        return jsonResponse({ error: schoolsError.message }, 400);
      }

      const matched = (schools ?? []).find((s) => normalizeSchoolNameKey(s.nome) === normalizedSchoolKey);
      if (matched?.id) {
        normalizedSchoolId = String(matched.id);
      } else {
        const { data: createdSchool, error: createSchoolError } = await adminClient
          .from("escola")
          .insert({
            nome: normalizedSchoolName,
            municipio_id: payload.municipalityId,
          })
          .select("id")
          .single();

        if (createSchoolError || !createdSchool?.id) {
          await adminClient.from("usuario").delete().eq("id", createdUserId);
          await rollbackAuthUser();
          return jsonResponse({ error: createSchoolError?.message ?? "Falha ao criar escola" }, 400);
        }

        normalizedSchoolId = String(createdSchool.id);
      }
    }

    if (normalizedSchoolId) {
      const { data: school, error: schoolError } = await adminClient
        .from("escola")
        .select("id, municipio_id")
        .eq("id", normalizedSchoolId)
        .single();

      if (schoolError || !school) {
        await adminClient.from("usuario").delete().eq("id", createdUserId);
        await rollbackAuthUser();
        return jsonResponse({ error: "Escola inválida" }, 400);
      }

      if (school.municipio_id !== payload.municipalityId) {
        await adminClient.from("usuario").delete().eq("id", createdUserId);
        await rollbackAuthUser();
        return jsonResponse({ error: "A escola selecionada não pertence ao município informado" }, 400);
      }
    }

    const { error: insertProfessorError } = await adminClient.from("professor").insert({
      usuario_id: createdUserId,
      escola_id: normalizedSchoolId,
      telefone: payload.phone?.trim() || null,
      endereco: payload.address?.trim() || null,
    });

    if (insertProfessorError) {
      await adminClient.from("usuario").delete().eq("id", createdUserId);
      await rollbackAuthUser();
      return jsonResponse({ error: insertProfessorError.message }, 400);
    }

    const { error: insertDisciplinesError } = await adminClient
      .from("professor_disciplina_autorizada")
      .insert(
        normalizedDisciplines.map((discipline) => ({
          professor_id: createdUserId,
          nome: discipline,
        }))
      );

    if (insertDisciplinesError) {
      await adminClient.from("professor").delete().eq("usuario_id", createdUserId);
      await adminClient.from("usuario").delete().eq("id", createdUserId);
      await rollbackAuthUser();
      return jsonResponse({ error: insertDisciplinesError.message }, 400);
    }
  }

  return jsonResponse({
    userId: createdUserId,
    provisionalPassword,
  });
});
