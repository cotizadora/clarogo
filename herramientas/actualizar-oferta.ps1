# ClaroGo! - Actualizar la oferta comercial (precios y láminas de los planes)
# Doble clic en "Actualizar oferta ClaroGo" del escritorio. Muestra los precios que hay hoy en la página,
# se cambian los que correspondan, se escribe la fuente (obligatoria) y se publica. También permite cambiar las láminas.
# Usa la sesión de GitHub que ya tiene este computador (no pide claves).
# Prueba sin publicar: -Prueba -Repo <copia> -Cambios "v500.promo=6990;fuente=Texto"
param([switch]$Prueba, [string]$Repo = '', [string]$Cambios = '')

$ErrorActionPreference = 'Stop'
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$Base = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $Repo) { $Repo = Join-Path $Base 'repo' }
$Url = 'https://github.com/cotizadora/clarogo.git'
$Sitio = 'https://cotizadora.github.io/clarogo/'
$Utf8 = New-Object Text.UTF8Encoding($false)

function AlFrente { $f = New-Object Windows.Forms.Form -Property @{ TopMost = $true; ShowInTaskbar = $false; StartPosition = 'CenterScreen'; Width = 1; Height = 1; Opacity = 0 }; $f.Show(); $f.Activate(); return $f }
function Aviso([string]$texto, [string]$icono = 'Information') { $f = AlFrente; [void][Windows.Forms.MessageBox]::Show($f, $texto, 'ClaroGo! Oferta', 'OK', $icono); $f.Close() }
function GitOk { & git @args; if ($LASTEXITCODE -ne 0) { throw "Git falló: git $($args -join ' ')" } }
function Pesos([int]$n) { '$' + $n.ToString('N0', [Globalization.CultureInfo]::GetCultureInfo('es-CL')) }

# Cada valor editable: clave, texto para mostrar, patrón que lo encuentra en index.html (grupo 1 = el número)
$Campos = @(
  @{ k = 'v500.promo';   g = 'Plan 500';             t = 'Primeros meses';  p = "(?m)(\{id:'v500',[^\r\n]*?promo:)(\d+)" },
  @{ k = 'v500.price';   g = 'Plan 500';             t = 'Luego (fijo)';    p = "(?m)(\{id:'v500',[^\r\n]*?price:)(\d+)" },
  @{ k = 'v800.promo';   g = 'Plan 800';             t = 'Primeros meses';  p = "(?m)(\{id:'v800',[^\r\n]*?promo:)(\d+)" },
  @{ k = 'v800.price';   g = 'Plan 800';             t = 'Luego (fijo)';    p = "(?m)(\{id:'v800',[^\r\n]*?price:)(\d+)" },
  @{ k = 'v1000.promo';  g = 'Plan 1000';            t = 'Primeros meses';  p = "(?m)(\{id:'v1000',[^\r\n]*?promo:)(\d+)" },
  @{ k = 'v1000.price';  g = 'Plan 1000';            t = 'Luego (fijo)';    p = "(?m)(\{id:'v1000',[^\r\n]*?price:)(\d+)" },
  @{ k = 'v500n.price';  g = 'Plan 500 + Netflix';   t = 'Mensual';         p = "(?m)(\{id:'v500n',[^\r\n]*?price:)(\d+)" },
  @{ k = 'meses';        g = 'Planes 500, 800 y 1000'; t = 'Meses promo'; p = "(const PROMO_MESES = )(\d+)"; n = $true },
  @{ k = 'a500.promo';   g = 'Línea adicional del Plan 500';  t = 'Primeros meses'; p = "(?m)(^ 500: \{promo:)(\d+)" },
  @{ k = 'a500.meses';   g = 'Línea adicional del Plan 500';  t = 'Meses (0 = fijo)'; p = "(?m)(^ 500: \{promo:\d+, meses:)(\d+)"; n = $true },
  @{ k = 'a500.luego';   g = 'Línea adicional del Plan 500';  t = 'Luego';          p = "(?m)(^ 500: \{[^\r\n]*?luego:)(\d+)" },
  @{ k = 'a800.promo';   g = 'Línea adicional del Plan 800';  t = 'Primeros meses'; p = "(?m)(^ 800: \{promo:)(\d+)" },
  @{ k = 'a800.meses';   g = 'Línea adicional del Plan 800';  t = 'Meses (0 = fijo)'; p = "(?m)(^ 800: \{promo:\d+, meses:)(\d+)"; n = $true },
  @{ k = 'a800.luego';   g = 'Línea adicional del Plan 800';  t = 'Luego';          p = "(?m)(^ 800: \{[^\r\n]*?luego:)(\d+)" },
  @{ k = 'a1000.promo';  g = 'Línea adicional del Plan 1000'; t = 'Primeros meses'; p = "(?m)(^ 1000:\{promo:)(\d+)" },
  @{ k = 'a1000.meses';  g = 'Línea adicional del Plan 1000'; t = 'Meses (0 = fijo)'; p = "(?m)(^ 1000:\{promo:\d+, meses:)(\d+)"; n = $true },
  @{ k = 'a1000.luego';  g = 'Línea adicional del Plan 1000'; t = 'Luego';          p = "(?m)(^ 1000:\{[^\r\n]*?luego:)(\d+)" },
  @{ k = 'mayor.promo';  g = 'Plan Persona Mayor';   t = 'Primeros meses';  p = "(const PLAN_MAYOR = \{[^\r\n]*?promo: )(\d+)" },
  @{ k = 'mayor.meses';  g = 'Plan Persona Mayor';   t = 'Meses promo'; p = "(const PLAN_MAYOR = \{[^\r\n]*?meses: )(\d+)"; n = $true },
  @{ k = 'mayor.price';  g = 'Plan Persona Mayor';   t = 'Luego (fijo)';    p = "(const PLAN_MAYOR = \{[^\r\n]*?price: )(\d+)" },
  @{ k = 'p500.mono';    g = 'PNG 500 GB (más IVA)';  t = '1 línea';        p = "(\{id:'p500',[^\r\n]*?mono:)(\d+)" },
  @{ k = 'p500.multi';   g = 'PNG 500 GB (más IVA)';  t = '2 o más líneas'; p = "(\{id:'p500',[^\r\n]*?multi:)(\d+)" },
  @{ k = 'p500.full';    g = 'PNG 500 GB (más IVA)';  t = 'Precio de lista'; p = "(\{id:'p500',[^\r\n]*?full:)(\d+)" },
  @{ k = 'p800.mono';    g = 'PNG 800 GB (más IVA)';  t = '1 línea';        p = "(\{id:'p800',[^\r\n]*?mono:)(\d+)" },
  @{ k = 'p800.multi';   g = 'PNG 800 GB (más IVA)';  t = '2 o más líneas'; p = "(\{id:'p800',[^\r\n]*?multi:)(\d+)" },
  @{ k = 'p800.full';    g = 'PNG 800 GB (más IVA)';  t = 'Precio de lista'; p = "(\{id:'p800',[^\r\n]*?full:)(\d+)" },
  @{ k = 'p1000.mono';   g = 'PNG 1000 GB (más IVA)'; t = '1 línea';        p = "(\{id:'p1000',[^\r\n]*?mono:)(\d+)" },
  @{ k = 'p1000.multi';  g = 'PNG 1000 GB (más IVA)'; t = '2 o más líneas'; p = "(\{id:'p1000',[^\r\n]*?multi:)(\d+)" },
  @{ k = 'p1000.full';   g = 'PNG 1000 GB (más IVA)'; t = 'Precio de lista'; p = "(\{id:'p1000',[^\r\n]*?full:)(\d+)" }
)
# Láminas que se pueden reemplazar
$Laminas = @(
  @{ k = 'plan-500';           t = 'Plan 500' },
  @{ k = 'plan-800';           t = 'Plan 800' },
  @{ k = 'plan-1000';          t = 'Plan 1000' },
  @{ k = 'plan-500-netflix';   t = 'Plan 500 + Netflix' },
  @{ k = 'plan-persona-mayor'; t = 'Plan Persona Mayor' },
  @{ k = 'png-tabla';          t = 'Tabla PNG' }
)

function LeerValores([string]$html) {
  $v = @{}
  foreach ($c in $Campos) {
    $m = [regex]::Match($html, $c.p)
    if (-not $m.Success) { throw "No encontré el valor '$($c.g): $($c.t)' en la página. Avísale a quien mantiene el código." }
    $v[$c.k] = [int]$m.Groups[2].Value
  }
  return $v
}
function RutaLamina([string]$html, [string]$k) {
  $m = [regex]::Match($html, "ofertas/" + [regex]::Escape($k) + "\.(webp|jpg|jpeg|png)")
  if ($m.Success) { return $m.Value } else { return $null }
}

# Ventana para editar
function Ventana($v, [string]$html) {
  $f = New-Object Windows.Forms.Form
  $f.Text = 'ClaroGo! Actualizar oferta comercial'; $f.StartPosition = 'CenterScreen'; $f.TopMost = $true
  $f.Width = 900; $f.Height = 760; $f.AutoScroll = $true; $f.Font = New-Object Drawing.Font('Segoe UI', 9.5)
  $y = 12
  $tit = New-Object Windows.Forms.Label -Property @{ Left = 14; Top = $y; Width = 850; Height = 40; Text = "Estos son los precios que tiene hoy ClaroGo!. Cambia solo los que correspondan (en pesos, sin puntos). Los que no toques quedan igual." }
  $f.Controls.Add($tit); $y += 44
  $cajas = @{}; $grupo = ''; $col = 0
  foreach ($c in $Campos) {
    if ($c.g -ne $grupo) {
      if ($grupo) { $y += 30 }
      $grupo = $c.g; $col = 0
      $l = New-Object Windows.Forms.Label -Property @{ Left = 14; Top = $y + 4; Width = 230; Height = 22; Text = $grupo; Font = (New-Object Drawing.Font('Segoe UI', 9.5, [Drawing.FontStyle]::Bold)) }
      $f.Controls.Add($l)
    }
    $x = 250 + $col * 205
    $l2 = New-Object Windows.Forms.Label -Property @{ Left = $x; Top = $y + 4; Width = 105; Height = 22; Text = $c.t; TextAlign = 'MiddleRight' }
    $tb = New-Object Windows.Forms.TextBox -Property @{ Left = $x + 108; Top = $y + 2; Width = 80; Text = [string]$v[$c.k] }
    $f.Controls.Add($l2); $f.Controls.Add($tb); $cajas[$c.k] = $tb; $col++
  }
  $y += 44
  $l = New-Object Windows.Forms.Label -Property @{ Left = 14; Top = $y; Width = 850; Height = 22; Text = 'Láminas (opcional): elige una imagen nueva solo si cambió la gráfica del plan.'; Font = (New-Object Drawing.Font('Segoe UI', 9.5, [Drawing.FontStyle]::Bold)) }
  $f.Controls.Add($l); $y += 28
  $elegidas = @{}; $i = 0
  foreach ($lm in $Laminas) {
    if (-not (RutaLamina $html $lm.k)) { continue }
    $x = 14 + ($i % 3) * 285; if ($i -gt 0 -and $i % 3 -eq 0) { $y += 36 }
    $b = New-Object Windows.Forms.Button -Property @{ Left = $x; Top = $y; Width = 270; Height = 30; Text = "$($lm.t): sin cambio"; Tag = $lm }
    $b.Add_Click({
      $d = New-Object Windows.Forms.OpenFileDialog -Property @{ Filter = 'Imágenes (*.webp;*.jpg;*.jpeg;*.png)|*.webp;*.jpg;*.jpeg;*.png'; Title = "Lámina nueva: $($this.Tag.t)" }
      if ($d.ShowDialog() -eq 'OK') { $elegidas[$this.Tag.k] = $d.FileName; $this.Text = "Nueva: $($this.Tag.t): " + [IO.Path]::GetFileName($d.FileName) }
    })
    $f.Controls.Add($b); $i++
  }
  $y += 46
  $l = New-Object Windows.Forms.Label -Property @{ Left = 14; Top = $y; Width = 850; Height = 22; Text = 'Fuente del cambio (obligatoria). Por ejemplo: Lámina "Planes 5G" de Comercial del 15-12-2026.'; Font = (New-Object Drawing.Font('Segoe UI', 9.5, [Drawing.FontStyle]::Bold)) }
  $f.Controls.Add($l); $y += 26
  $fuente = New-Object Windows.Forms.TextBox -Property @{ Left = 14; Top = $y; Width = 840 }
  $f.Controls.Add($fuente); $y += 44
  $ok = New-Object Windows.Forms.Button -Property @{ Left = 560; Top = $y; Width = 180; Height = 36; Text = 'Revisar y publicar' }
  $no = New-Object Windows.Forms.Button -Property @{ Left = 750; Top = $y; Width = 104; Height = 36; Text = 'Cancelar'; DialogResult = 'Cancel' }
  $ok.Add_Click({
    foreach ($k in $cajas.Keys) {
      $t = ($cajas[$k].Text -replace '[\$\.\s]', '')
      if ($t -notmatch '^\d{1,6}$') { [void][Windows.Forms.MessageBox]::Show($f, "Revisa el valor: '$($cajas[$k].Text)'. Escribe solo números.", 'ClaroGo! Oferta'); $cajas[$k].Focus(); return }
    }
    if ($fuente.Text.Trim().Length -lt 5) { [void][Windows.Forms.MessageBox]::Show($f, 'Escribe la fuente del cambio (de dónde salen los precios).', 'ClaroGo! Oferta'); $fuente.Focus(); return }
    $f.DialogResult = 'OK'; $f.Close()
  })
  $f.Controls.Add($ok); $f.Controls.Add($no); $f.AcceptButton = $ok; $f.CancelButton = $no
  if ($f.ShowDialog() -ne 'OK') { return $null }
  $nuevo = @{}; foreach ($k in $cajas.Keys) { $nuevo[$k] = [int]($cajas[$k].Text -replace '[\$\.\s]', '') }
  return @{ Valores = $nuevo; Fuente = $fuente.Text.Trim(); Laminas = $elegidas }
}

# Aplica los cambios a index.html y README.md. Devuelve la lista de cambios en texto.
function Aplicar([string]$repo, $antes, $res) {
  $pIndex = Join-Path $repo 'index.html'; $pReadme = Join-Path $repo 'README.md'
  $html = [IO.File]::ReadAllText($pIndex, $Utf8)
  $lista = New-Object Collections.ArrayList
  foreach ($c in $Campos) {
    $a = $antes[$c.k]; $b = $res.Valores[$c.k]
    if ($a -eq $b) { continue }
    $html = ([regex]$c.p).Replace($html, ('${1}' + $b), 1)
    $fa = if ($c.n) { [string]$a } else { Pesos $a }; $fb = if ($c.n) { [string]$b } else { Pesos $b }
    [void]$lista.Add("$($c.g), $($c.t.ToLower()): $fa a $fb")
  }
  foreach ($k in $res.Laminas.Keys) {
    $vieja = RutaLamina $html $k; $origen = $res.Laminas[$k]
    $ext = [IO.Path]::GetExtension($origen).ToLower(); if ($ext -eq '.jpeg') { $ext = '.jpg' }
    $nueva = "ofertas/$k$ext"
    if ($vieja -ne $nueva) {
      $html = $html.Replace($vieja, $nueva)
      $pv = Join-Path $repo $vieja; if (Test-Path $pv) { Remove-Item $pv -Force }
    }
    Copy-Item $origen (Join-Path $repo $nueva) -Force
    [void]$lista.Add("Lámina nueva: $nueva")
  }
  if ($lista.Count -eq 0) { return $lista }
  # Fuente visible en la página
  $fuenteJs = $res.Fuente.Replace('\', '').Replace("'", [string][char]0x2019)
  $html = [regex]::Replace($html, "const FUENTE_PLANES = '[^'\r\n]*';", "const FUENTE_PLANES = '$fuenteJs';", 1)
  # Versión: sube el último número
  $mv = [regex]::Match($html, "const APP_VERSION = '(\d+)\.(\d+)\.(\d+)';")
  $ver = "$($mv.Groups[1].Value).$($mv.Groups[2].Value).$([int]$mv.Groups[3].Value + 1)"
  $html = $html.Replace($mv.Value, "const APP_VERSION = '$ver';")
  [IO.File]::WriteAllText($pIndex, $html, $Utf8)
  # README: entrada nueva arriba del historial, con fecha y fuente
  $rd = [IO.File]::ReadAllText($pReadme, $Utf8)
  $nl = if ($rd.Contains("`r`n")) { "`r`n" } else { "`n" }
  $entrada = "$nl### $ver ($(Get-Date -Format 'dd-MM-yyyy'))$nl- Oferta comercial actualizada desde el escritorio (Actualizar oferta ClaroGo). Fuente: $($res.Fuente).$nl" + (($lista | ForEach-Object { "  - $_" }) -join $nl) + $nl
  $marca = '## Historial de cambios'
  $p = $rd.IndexOf($marca); if ($p -lt 0) { throw 'No encontré el historial de cambios en el README.' }
  $p += $marca.Length; $rd = $rd.Substring(0, $p) + $nl + $entrada.TrimEnd() + $rd.Substring($p)
  [IO.File]::WriteAllText($pReadme, $rd, $Utf8)
  $script:Version = $ver
  return $lista
}

try {
  # Prueba automática (sin ventanas ni GitHub)
  if ($Prueba) {
    $html = [IO.File]::ReadAllText((Join-Path $Repo 'index.html'), $Utf8); $antes = LeerValores $html
    $res = @{ Valores = $antes.Clone(); Fuente = 'Prueba'; Laminas = @{} }
    foreach ($par in ($Cambios -split ';')) { if (-not $par) { continue }; $kv = $par -split '=', 2; if ($kv[0] -eq 'fuente') { $res.Fuente = $kv[1] } elseif ($kv[0] -like 'lamina.*') { $res.Laminas[$kv[0].Substring(7)] = $kv[1] } else { $res.Valores[$kv[0]] = [int]$kv[1] } }
    $l = Aplicar $Repo $antes $res
    Write-Host "Valores leidos: $($antes.Count). Cambios: $($l.Count). Version: $script:Version"; $l | ForEach-Object { Write-Host " - $_" }
    exit
  }

  # 1. Copia al día del sitio
  Write-Host 'Preparando la copia del sitio...'
  if (-not (Test-Path (Join-Path $Repo '.git'))) { GitOk clone -q $Url $Repo }
  GitOk -C $Repo config user.name 'cotizadora'
  GitOk -C $Repo config user.email '290839906+cotizadora@users.noreply.github.com'
  GitOk -C $Repo fetch -q origin main
  GitOk -C $Repo checkout -q -f -B main origin/main
  $html = [IO.File]::ReadAllText((Join-Path $Repo 'index.html'), $Utf8)
  $antes = LeerValores $html

  # 2. Editar
  $res = Ventana $antes $html
  if (-not $res) { exit }
  $cambiaAlgo = $res.Laminas.Count -gt 0; foreach ($c in $Campos) { if ($antes[$c.k] -ne $res.Valores[$c.k]) { $cambiaAlgo = $true } }
  if (-not $cambiaAlgo) { Aviso 'No cambiaste ningún valor ni lámina. No se publicó nada.'; exit }

  # 3. Confirmar
  $vista = foreach ($c in $Campos) { if ($antes[$c.k] -ne $res.Valores[$c.k]) { $fa = if ($c.n) { [string]$antes[$c.k] } else { Pesos $antes[$c.k] }; $fb = if ($c.n) { [string]$res.Valores[$c.k] } else { Pesos $res.Valores[$c.k] }; "• $($c.g), $($c.t.ToLower()): $fa → $fb" } }
  $vista = @($vista) + @($res.Laminas.Keys | ForEach-Object { "• Lámina nueva: $_" })
  $f = AlFrente; $resp = [Windows.Forms.MessageBox]::Show($f, "Estos cambios se publicarán para todos:`n`n" + ($vista -join "`n") + "`n`nFuente: $($res.Fuente)`n`n¿Publicar?", 'ClaroGo! Oferta', 'YesNo', 'Question'); $f.Close()
  if ($resp -ne 'Yes') { exit }

  # 4. Aplicar y publicar
  $lista = Aplicar $Repo $antes $res
  GitOk -C $Repo add -A index.html README.md ofertas
  Write-Host 'Publicando...'
  GitOk -C $Repo commit -q -m "ClaroGo! $($script:Version): oferta comercial actualizada (desde el escritorio)"
  $subido = $false
  for ($k = 0; $k -lt 3 -and -not $subido; $k++) {
    & git -C $Repo push -q origin main
    if ($LASTEXITCODE -eq 0) { $subido = $true } else { Start-Sleep -Seconds 3; GitOk -C $Repo pull -q --rebase origin main }
  }
  if (-not $subido) { throw 'No se pudo subir a GitHub. Revisa la conexión a internet e inténtalo de nuevo.' }

  # 5. Esperar a que esté en línea
  Write-Host 'Publicado. Esperando que el sitio se actualice (uno o dos minutos)...'
  $ok = $false
  for ($i = 0; $i -lt 24; $i++) {
    Start-Sleep -Seconds 10
    try { $t = (Invoke-WebRequest -UseBasicParsing -Uri ($Sitio + '?v=' + (Get-Random)) -Headers @{ 'Cache-Control' = 'no-cache' }).Content; if ($t -match [regex]::Escape("const APP_VERSION = '$($script:Version)'")) { $ok = $true; break } } catch {}
    Write-Host '.' -NoNewline
  }
  Write-Host ''
  if ($ok) { Aviso "Listo. La oferta nueva ya está en línea para todos (ClaroGo! $($script:Version))." }
  else { Aviso 'La oferta quedó publicada, pero el sitio está tardando en mostrarla. Revísala en unos minutos.' 'Warning' }
  Start-Process ($Sitio + '#oferta')
} catch {
  if ($Prueba) { Write-Host ("ERROR: " + $_.Exception.Message + " (linea " + $_.InvocationInfo.ScriptLineNumber + ")") } else { Aviso ("No se pudo actualizar la oferta.`n`n" + $_.Exception.Message) 'Error' }
  exit 1
}
