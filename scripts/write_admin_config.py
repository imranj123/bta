"""Writes public/admin/config.php from GitHub secrets (never committed)."""
import json, os
keys = ["ADMIN_PASSWORD", "GH_ADMIN_TOKEN", "GEMINI_API_KEY", "OPENAI_API_KEY",
        "SUPABASE_SERVICE_KEY", "CF_API_TOKEN", "CF_ACCOUNT_ID"]
cfg = {k: os.environ.get(k, "") for k in keys}
cfg.update(REPO="imranj123/bta", SUPABASE_URL="https://hhshpkrbbhucmzcdsnhe.supabase.co",
           MEDIA="https://pub-b733805ea310402eaacba76cf02e66da.r2.dev", SITE_HOST="bta.thedifferencedigital.com")
blob = json.dumps(cfg).replace("\\", "\\\\").replace("'", "\\'")
open("public/admin/config.php", "w").write("<?php\nreturn json_decode('" + blob + "', true);\n")
print("admin config written:", {k: bool(v) for k, v in cfg.items()})
