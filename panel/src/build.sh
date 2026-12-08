cd "$(dirname "$0")" && cat p3.js p4.js p5.js p6.js p7.js p9.js p10.js p11.js p12.js p13.js p8.js > all.js && node --check all.js && rm -f all.js.tmp && python3 - <<'P'
css=open('p1.css').read(); html=open('p2.html').read(); js=open('all.js').read()
doc=f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#1a114d">
<title>Kontrol Paneli · Azem Toptan Yönetim Paneli</title>
<!-- İkon seti: referans panelle aynı Font Awesome 6.5.2 (yedek: cdnjs) -->
<link rel="stylesheet" href="https://gaviaworks-dev.github.io/dadahaber-panel-prototip/assets/vendor/fontawesome-6.5.2/css/all.min.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
<style>
{css}
</style>
</head>
<body>
{html}
<script>
{js}
</script>
</body>
</html>
'''
open("../dist/azem-toptan-panel.html","w").write(doc)
print("built",len(doc)//1024,"KB")
P
rm -f all.js
