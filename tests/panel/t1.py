import sys
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))
PAGES=["kontrol-paneli","raporlar","kategoriler","urunler","markalar","stok","medya","siparisler","teklifler","sevkiyat","cariler","vitrin","kampanyalar","bulten","gelen-kutusu","sayfalar","kullanicilar","roller","izin-gruplari","guvenlik","oturumlar","ayarlar","entegrasyonlar","yasal-metinler","site-istatistikleri","denetim","sistem-sagligi","site-esleme","urun-aktarim","kargo-operasyon","iade-talepleri","ticari-alan","hediye-promosyon","puan","sepet-firsatlari","insertler","musteri-gruplari","fiyat-yonetimi"]
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h,tag in [(1440,900,"d"),(390,844,"m")]:
        pg=b.new_page(viewport={"width":w,"height":h})
        pg.on("pageerror",lambda e: errs.append(f"{tag} PAGEERR {e}"))
        pg.on("console",lambda m: errs.append(f"{tag} CONSOLE {m.text}") if m.type=="error" and "net::" not in m.text and "Failed to load" not in m.text else None)
        pg.route("http*://**",lambda r: r.abort())
        pg.goto(F)
        for s in PAGES:
            pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(120)
            cak=pg.evaluate("[...document.querySelectorAll('#pnlMain [data-cikis],#pnlMain [data-profil],#pnlMain [data-rol],#kbCekmece [data-cikis]')].length")
            if cak: errs.append(f"{tag} GLOBAL-ATTR-CAKISMA {s} {cak}")
            ow=pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
            if ow: errs.append(f"{tag} OVERFLOW {s} {pg.evaluate('document.documentElement.scrollWidth')}")
            if s in ("kontrol-paneli","kategoriler","urunler","siparisler") : pg.screenshot(path=f"/tmp/{tag}-{s}.png",full_page=False)
        pg.close()
    b.close()
print("\n".join(errs) or "NO ERRORS")
