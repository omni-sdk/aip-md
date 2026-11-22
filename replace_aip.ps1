$repos = @("E:\dev\aip-python","E:\dev\aip-cpp")
$exclude = '\\(\.git|\.venv|\.venv310|__pycache__|node_modules|logs|workspace|build|dist|target|lib)\\'
$exts = @(".py",".cpp",".h",".hpp",".c",".cc",".md",".json",".xml",".bat",".txt",".yaml",".yml",".cmake",".sh",".js",".aip",".aip",".in",".cfg",".toml")
foreach ($repo in $repos) {
  if (-not (Test-Path $repo)) { Write-Output ("MISSING " + $repo); continue }
  Write-Output ("=== REPO " + $repo)
  $files = Get-ChildItem -Path $repo -Recurse -File | Where-Object {
    $exts -contains $_.Extension.ToLower() -and $_.FullName -notmatch $exclude
  }
  $n = 0
  foreach ($f in $files) {
    $c = [IO.File]::ReadAllText($f.FullName)
    $o = $c
    $c = $c.Replace("Agent Interaction Protocol","Agent Interaction Protocol")
    $c = $c.Replace("AIP","AIP")
    $c = $c.Replace("Aip","Aip")
    $c = $c.Replace("aip","aip")
    if ($c -ne $o) {
      [IO.File]::WriteAllText($f.FullName, $c)
      $n++
      Write-Output ("FIX " + $f.FullName)
    }
  }
  Write-Output ("COUNT " + $repo + " = " + $n)
}