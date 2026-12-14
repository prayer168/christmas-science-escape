# 一鍵打包並直接部署至 Cloudflare Pages（零流量費，支援全班平板同步播放）
# 請於本機 PowerShell 視窗執行；首次會自動開啟瀏覽器請您點選 Allow 授權 Cloudflare 帳號
Set-Location $PSScriptRoot
npm run build
if ($LASTEXITCODE -eq 0) {
  npx --yes wrangler pages deploy dist --project-name christmas-science-escape --branch main
}
