# ScaryTube station (PC-Mint)

Canonical home for the Linux Mint broadcast software, separate from ScaryTube's browser skin and the independent Horror Nightshift player.

## Import status

Awaiting an exact source-only snapshot from the running PC-Mint installation. Do not replace the running installation with an older package or assume these documentation files constitute an installed station release.

## Runtime boundaries

- Station and admin: local service on port 8797.
- Public gateway: separate service on port 8798.
- Public HLS output and media library remain on PC-Mint/NAS.
- Keep the current public-library approval gate, admin authentication, gateway allowlist, and viewer limits intact.
- Never publish live environment files, service overrides, admin token, rotation state, media, HLS output, logs, or credentials.
- Public repository: review every source file for embedded secrets and private infrastructure details before committing. Store deployment-specific values outside Git.
- No automatic deploy or service restart on repository changes until a validated deployment mechanism is explicitly added.

Import the exact current Python/HTML sources first, verify syntax, and document the installed baseline. Develop changes in Git with tested backups and rollback.
