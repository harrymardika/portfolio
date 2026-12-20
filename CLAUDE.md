@AGENTS.md

# Tambahan khusus Claude Code

- Jika permintaan ambigu atau ada beberapa pilihan (desain, cakupan, letak), **tanyakan dulu** dengan pilihan yang jelas sebelum mengubah kode. Jangan menebak lalu menunggu dikoreksi.
- Gunakan **plan mode** untuk tugas yang menyentuh lebih dari 3 file atau mengubah arsitektur.
- Sebelum menyatakan tugas selesai, jalankan verifikasi dari Definition of Done dan laporkan hasilnya apa adanya.
- Setelah perubahan UI, jalankan aplikasi dan lihat hasilnya (skill `run`, atau screenshot dengan Playwright), ukuran desktop dan HP.
- Reviewer: sebelum merge, jalankan subagent `reviewer` (`.claude/agents/reviewer.md`) atau `/code-review`. Untuk perubahan yang menyentuh Docker, CI, atau header keamanan, jalankan juga `/security-review`.
- Kerja paralel dengan subagent mengikuti `AGENTS.md` §2c: rencana Opus, manajer Sonnet, pekerja Haiku paralel. Setiap pekerja di git worktree sendiri dan **tidak pernah mengubah file yang sama** dengan pekerja lain.
