// Admin = Konto, dessen E-Mail in der Railway-Variable ADMIN_EMAILS steht (Komma-getrennt). Ohne Variable ist niemand Admin.
export const isAdminEmail = (email?: string | null) => !!email && (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(email.toLowerCase());
