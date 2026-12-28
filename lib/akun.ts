import { adminAuth } from "./firebase-admin";
import { peranSchema, type Peran } from "./roles";

export type AkunRingkas = {
  uid: string;
  username: string;
  email: string;
  peran: Peran | null;
  nonaktif: boolean;
  /** Nomor alert (custom claim), jika akun ALERT. */
  nomorAlert?: string;
  /** Jabatan (custom claim): bos/wabos/koor/anggota. */
  jabatan: string | null;
};

/** Daftar akun untuk halaman kelola (tanpa hash password). */
export async function daftarAkun(): Promise<AkunRingkas[]> {
  const auth = adminAuth();
  const out: AkunRingkas[] = [];
  let pageToken: string | undefined;
  do {
    const res = await auth.listUsers(1000, pageToken);
    for (const u of res.users) {
      const p = peranSchema.safeParse(u.customClaims?.peran);
      out.push({
        uid: u.uid,
        username: u.displayName || u.email?.split("@")[0] || "",
        email: u.email || "",
        peran: p.success ? p.data : null,
        nonaktif: u.disabled,
        nomorAlert: typeof u.customClaims?.nomorAlert === "string" ? u.customClaims.nomorAlert : undefined,
        jabatan: typeof u.customClaims?.jabatan === "string" ? u.customClaims.jabatan : null,
      });
    }
    pageToken = res.pageToken;
  } while (pageToken);
  return out.sort((a, b) => a.username.localeCompare(b.username));
}
