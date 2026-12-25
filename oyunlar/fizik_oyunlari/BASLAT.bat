@echo off
rem  FIZIK OYUNLARI - BASLAT  (c) 2026 Safak Ulusoy. Tum haklari saklidir.
rem  Programi acar; istenirse bulundugu depoya (USB, disk) kaydeder.
chcp 65001 >nul
set "FZ_BAT=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:FZ_BAT,[Text.Encoding]::UTF8); iex $t.Substring($t.IndexOf('#PS'+'>')+4)"
if errorlevel 1 pause
exit /b
#PS>
$ErrorActionPreference='Stop'
function Ozet($a,$m){ $u=[Text.Encoding]::UTF8; $h=New-Object Security.Cryptography.HMACSHA256(,$u.GetBytes($a)); (($h.ComputeHash($u.GetBytes($m)) | ForEach-Object { $_.ToString('x2') }) -join '') }
function Koda($h){ $A='0123456789ABCDEFGHJKMNPQRSTVWXYZ'; $k=''; for($i=0;$i -lt 20;$i++){ $k+=$A[[Convert]::ToInt32($h.Substring($i*2,2),16) -band 31]; if($i%4 -eq 3 -and $i -lt 19){$k+='-'} }; $k }
function DepoOku($harf){
  $no=$null; $ad=''; $tur='Disk'
  try { $d=Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$harf'"; $no=$d.VolumeSerialNumber; $ad=$d.VolumeName; if($d.DriveType -eq 2){$tur='USB bellek'} } catch {}
  if(-not $no){ try { $s=(New-Object -ComObject Scripting.FileSystemObject).GetDrive($harf).SerialNumber; $no=('{0:X8}' -f $s) } catch {} }
  try { $g=Get-Partition -DriveLetter $harf[0] -ErrorAction Stop | Get-Disk; if($g.BusType){ $tur=[string]$g.BusType }; if($g.FriendlyName){ $ad=$g.FriendlyName } } catch {}
  if(-not $no -or $no -match '^0+$'){ return $null }
  $no=$no.PadLeft(8,'0').ToUpper(); @{ no=$no.Substring(0,4)+'-'+$no.Substring(4,4); ad=("$tur · $ad ($harf)" -replace '[^\p{L}\p{N} .:()·_-]','') }
}
function Calistir($kok,$depo,$cevap,$ac){
  $S1='b7e3c1a95d2f4e60'; $S2='9a41d7c2e8f03b56'; $u8=New-Object Text.UTF8Encoding($false)
  $html=$null; $hedef=@()
  foreach($f in Get-ChildItem -LiteralPath $kok -File | Where-Object { $_.Extension -eq '.html' }){ if([IO.File]::ReadAllText($f.FullName).Contains('/*DEPO_KAYIT*/')){ $hedef+=$f.FullName; if(-not $html){$html=$f.FullName} } }
  $g=Join-Path (Join-Path $kok 'konular') 'guvenlik.js'; $x=Join-Path $kok 'index.html'
  if((Test-Path -LiteralPath $g) -and (Test-Path -LiteralPath $x)){ $hedef+=$g; if(-not $html){$html=$x} }
  if(-not $html){ throw 'Program dosyası bulunamadı. BASLAT dosyası programla aynı klasörde durmalı.' }
  $kod=Koda (Ozet $S1 ('depo|'+$depo.no)); $oz=(Ozet $S2 ('depo-izin|'+$kod)).Substring(0,40)
  Write-Host ''; Write-Host "  Bulunduğu depo : $($depo.ad)"
  $bos=@($hedef | Where-Object { [IO.File]::ReadAllText($_) -match 'const DEPO = \[/\*DEPO_KAYIT\*/\]' })
  if($bos.Count){
    if(-not $cevap){ Write-Host '  Kaydederseniz program YALNIZ BU DEPODA çalışır, başka yere kopyalanırsa açılmaz.'; $cevap=Read-Host '  Bu depoya kaydedilsin mi? (E / H)' }
    if($cevap -match '^[eE]'){ foreach($f in $bos){ $t=[IO.File]::ReadAllText($f); $t=$t.Replace('const DEPO = [/*DEPO_KAYIT*/]',"const DEPO = ['$oz', /*DEPO_KAYIT*/]"); $y="$f.yeni"; [IO.File]::WriteAllText($y,$t,$u8); if((Get-Item -LiteralPath $y).Length -lt (Get-Item -LiteralPath $f).Length){ throw 'Kayıt yazılamadı.' }; Move-Item -LiteralPath $y -Destination $f -Force }; Write-Host '  Kaydedildi.' }
  }
  $t=[long]([DateTime]::UtcNow-[DateTime]'1970-01-01').TotalMilliseconds; $im=Ozet $S2 "$kod|$t"
  [IO.File]::WriteAllText((Join-Path $kok 'depo.js'),"window.FZ_DEPO={k:'$kod',ad:'$($depo.ad)',t:$t,i:'$im'};",$u8)
  if($ac){ Start-Process -FilePath $html }
  $html
}
if(-not $env:FZ_DENE){
  try { $yol=$env:FZ_BAT; if($yol -match '^\\\\'){ throw 'Program ağ klasöründe çalışmaz; USB belleğe ya da diske koyun.' }
    $d=DepoOku $yol.Substring(0,2).ToUpper(); if(-not $d){ throw 'Deponun kimlik numarası okunamadı.' }
    [void](Calistir (Split-Path -Parent $yol) $d $null $true)
  } catch { Write-Host "  HATA: $($_.Exception.Message)" -ForegroundColor Red; exit 1 }
}
