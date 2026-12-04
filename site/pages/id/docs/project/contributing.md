---
title: "Kontribusi"
description: "Cara berkontribusi ke Rails Anything."
---

# Kontribusi

Issue dan pull request dipersilakan di [GitHub](https://github.com/akkisavi/rails-anything).

Sebelum membuka pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Jangan pernah memalsukan hasil.** Tidak boleh ada angka hardcode atau UI untuk fitur yang belum
  ada; beri label "planned" pada hal yang belum selesai.
- Mengubah semantik gate memerlukan spec dan satu baris di `docs/decisions.md`.
- Menambahkan bahasa memerlukan recorder, entri registry, dan spec: lihat
  `docs/ADDING_A_LANGUAGE.md` di repository.
