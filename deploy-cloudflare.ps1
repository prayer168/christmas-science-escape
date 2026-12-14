# 一鍵打包並直接部署至 Cloudflare Pages（零流量費，支援全班平板同步播放）
# 首次執行會自動開啟瀏覽器請您登入 Cloudflare 帳號
Set-Location $PSScriptRoot
npm run build
if ($LASTEXITCODE -eq 0) {
  npx wrangler pages deploy dist --project-name christmas-science-escape
}
