param([string]$关键词='', [datetime]$基准日=(Get-Date),[int]$天数=30)
$ErrorActionPreference='Stop'
$files=Get-ChildItem -LiteralPath $PSScriptRoot -Filter '02-公开作品数据-*.json' | Sort-Object Name -Descending
$a=Get-Content -LiteralPath ($files|Select-Object -First 1).FullName -Raw -Encoding UTF8 | ConvertFrom-Json
$d=Get-Content -LiteralPath "$PSScriptRoot/03-脚本索引.json" -Raw -Encoding UTF8 |ConvertFrom-Json
$pattern=(($关键词 -split '[,，、\s]+'|Where-Object {$_}|ForEach-Object {[regex]::Escape($_)}) -join '|')
$end=$基准日.Date.AddDays(1)
$start=$end.AddDays(-$天数)
$sorted=@($a|Where-Object {[datetime]$_.发布时间 -lt $end}|Sort-Object 发布时间 -Descending)
"有效公开作品 $($sorted.Count) 条，最新记录 $($sorted[0].发布时间)。最新记录后未覆盖。"
"日期  播放  主页访问  标题（近$天数 天或最近30条或命中关键词）"
$i=0
foreach($r in $sorted){
$i++
if($i -le 30 -or [datetime]$r.发布时间 -ge $start -or ($pattern -and $r.作品名称 -match $pattern)){
"$($r.发布时间.Substring(0,10))  $($r.播放量)  $($r.主页访问量)  $(($r.作品名称 -split '#')[0].Trim())"
}}
if($pattern){
"稿件线索（未确认发布）"
$seen=@{}
foreach($r in $d){
if($seen.ContainsKey($r.text)){continue}
$seen[$r.text]=1
$m=[regex]::Match($r.text,$pattern)
if($m.Success -or $r.path -match $pattern){
$s=[math]::Max(0,$m.Index-30)
"D$($r.id) $($r.path) "+($r.text.Substring($s,[math]::Min(115,$r.text.Length-$s)) -replace '\s+',' ')
}}
}
