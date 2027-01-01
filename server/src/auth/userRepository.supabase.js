const USER_COLUMNS =
  'id, username, email, full_name, password_hash, role, is_active, created_at';

/**
 * Repository pengguna pada tabel public.users di Supabase PostgreSQL.
 * Klien Supabase di sini wajib memakai service-role key di sisi server saja;
 * kunci tersebut tidak boleh dikirim ke browser.
 */
export function createSupabaseUserRepository(supabase) {
  async function findOne(column, value) {
    const { data, error } = await supabase
      .from('users')
      .select(USER_COLUMNS)
      .ilike(column, value)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  const findByEmail = (email) => findOne('email', email);
  const findByUsername = (username) => findOne('username', username);

  return {
    findByEmail,
    findByUsername,
    async findByIdentifier(identifier) {
      return (await findByEmail(identifier)) ?? (await findByUsername(identifier));
    },
    findById: (id) => findOne('id', id),
    async createUser(data) {
      const { data: user, error } = await supabase
        .from('users')
        .insert([data])
        .select(USER_COLUMNS)
        .single();
      if (error) throw error;
      return user;
    },
  };
}
