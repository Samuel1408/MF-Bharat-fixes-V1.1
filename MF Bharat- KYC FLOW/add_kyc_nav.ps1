$files = @('explore.html','calculators.html','amcs.html','nfos.html','learn.html','categories.html','compare.html','kyc.html')

foreach ($file in $files) {
    $content = Get-Content $file -Raw -Encoding UTF8

    # 1. Add Start KYC desktop nav link after Learn & Grow link
    $learnLink = '<a href="learn.html" class="nav-link-item">Learn &amp; Grow</a>'
    $kycNavLink = '<a href="kyc.html" class="nav-link-item" style="color:#F97316;font-weight:600;">&#9679; Start KYC</a>'
    
    if ($content -notlike '*href="kyc.html" class="nav-link-item"*') {
        $content = $content -replace [regex]::Escape($learnLink), ($learnLink + "`n        " + $kycNavLink)
        Write-Host "Desktop nav updated: $file"
    } else {
        Write-Host "Desktop nav already present: $file"
    }

    # 2. Add KYC mobile nav tab before the Tools button
    # Pattern: <span>Learn</span> ... </a> ... <button ... id="toolsNavBtn"
    $kycMobileTab = '<a href="kyc.html" class="mobile-nav-item">' + "`n      " + '<span style="font-size:18px;">&#x1F4DB;</span>' + "`n      " + '<span>KYC</span>' + "`n    " + '</a>' + "`n    "
    
    if ($content -notlike '*href="kyc.html" class="mobile-nav-item"*') {
        $content = $content -replace '(<button class="mobile-nav-item" id="toolsNavBtn")', ($kycMobileTab + '$1')
        Write-Host "Mobile nav updated: $file"
    } else {
        Write-Host "Mobile nav already present: $file"
    }

    Set-Content $file -Value $content -Encoding UTF8 -NoNewline
}

Write-Host "`nAll done!"
