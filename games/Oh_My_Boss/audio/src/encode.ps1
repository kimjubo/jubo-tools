# WAV를 Windows 기본 변환기로 MP3로 바꾼다: encode.ps1 <폴더> [이름...]
param([string]$Dir, [Parameter(ValueFromRemainingArguments = $true)][string[]]$Names)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime], [Windows.Media.Transcoding.MediaTranscoder, Windows.Media, ContentType = WindowsRuntime], [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$op = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$act = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Wait-Op($o, $t) { $k = $op.MakeGenericMethod($t).Invoke($null, @($o)); $k.Wait(); $k.Result }
$Dir = (Resolve-Path $Dir).Path; $folder = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($Dir)) ([Windows.Storage.StorageFolder])
foreach ($f in Get-ChildItem $Dir -Filter *.wav | Where-Object { -not $Names -or $Names -contains $_.BaseName }) {
  $src = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
  $dst = Wait-Op ($folder.CreateFileAsync($f.BaseName + '.mp3', [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::High); $p.Audio.SampleRate = 44100
  if ($f.BaseName -eq 'sfx') { $p.Audio.ChannelCount = 2; $p.Audio.Bitrate = 256000 } elseif ($f.BaseName -like 'air*') { $p.Audio.ChannelCount = 2; $p.Audio.Bitrate = 192000 } else { $p.Audio.ChannelCount = 2; $p.Audio.Bitrate = 192000 }
  $job = Wait-Op ((New-Object Windows.Media.Transcoding.MediaTranscoder).PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if (-not $job.CanTranscode) { throw "$($f.Name): $($job.FailureReason)" }
  $act.MakeGenericMethod([double]).Invoke($null, @($job.TranscodeAsync())).Wait()
  "$($f.BaseName) $((Get-Item (Join-Path $Dir ($f.BaseName + '.mp3'))).Length)"
}
