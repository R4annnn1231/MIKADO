"""Uji asap antarmuka MIKAdO di Chromium dengan Supabase tiruan (tests/mock_supabase.js).
Jalankan dari akar proyek:  python3 tests/ui_smoke.py   (butuh playwright). Tidak menguji RLS/server nyata."""
import http.server, threading, socketserver, json, sys, os, functools
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='.')
class Q(H.func): 
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory='.')); port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start(); B=f'http://127.0.0.1:{port}/'
mock=open('tests/mock_supabase.js').read(); hasil=[]; galat=[]
def cek(n,c,info=''):
    hasil.append(c); print(('LULUS ' if c else 'GAGAL ')+n+(' — '+str(info) if (info and not c) else ''))
with sync_playwright() as p:
    br=p.chromium.launch()
    def baru(role):
        ctx=br.new_context(viewport={'width':1280,'height':900}); pg=ctx.new_page()
        pg.on('pageerror',lambda e:galat.append(str(e))); pg.on('console',lambda m: galat.append(m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
        pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'supabase-js' in r.request.url else r.fulfill(body='',content_type='text/css') if 'fonts.g' in r.request.url else r.fulfill(body='window.__cdn=1',content_type='application/javascript') if 'chart.js' in r.request.url else r.continue_())
        pg.goto(B+'index.html'); pg.evaluate(f"localStorage.setItem('mock_role','{role}')"); return pg
    pg=baru('admin')
    pg.goto(B+'dashboard.html'); pg.wait_for_selector('h1'); cek('Dashboard admin tampil',pg.inner_text('h1')=='Dashboard')
    cek('Dashboard: total anak = 1',pg.inner_text('.statistik .panel b')=='1')
    # pengukuran: tambah
    pg.goto(B+'pengukuran.html?cari=000001'); pg.wait_for_selector('#f')
    pg.evaluate("window.Chart=function(c,cfg){window.__chart=cfg}")
    cek('Posisi default 12-24 bln = telentang',pg.input_value('#pos')=='telentang')
    pg.fill('#tgl','2026-11-15'); pg.fill('#bb','9.5'); pg.fill('#tb','74.0'); pg.click('#simpan'); pg.wait_for_selector('table tbody tr')
    st=pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).status_gizi")
    cek('status_gizi tersimpan 1 baris',len(st)==1,st)
    if st: print('   status:',st[0]['bb_u'],'|',st[0]['tb_u'],'|',st[0]['bb_tb'],'|',st[0]['imt_u'],'|',st[0]['tren'][:30])
    # Verifikasi independen: anak L usia 14 bln, 9.5 kg, 74.0 cm (panjang telentang)
    D=json.load(open('assets/data/gizi_standar_permenkes_2_2020.json'))
    r=D['standar']['bbu_L']['baris']['14']; print('   BB/U L 14 bln:',r)
    cek('BB/U sesuai tabel (9.5 antara -1SD..+1SD => Berat Normal)', r[2]<=9.5<=r[4] and st[0]['bb_u']=='Berat Normal', (r,st[0]['bb_u']))
    # tambah ke-2: tren naik
    pg.fill('#tgl','2026-11-30'); pg.fill('#bb','9.9'); pg.fill('#tb','75.0'); pg.click('#simpan'); pg.wait_for_timeout(500)
    st=pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).status_gizi"); cek('2 pengukuran => 2 status',len(st)==2)
    cfg=pg.evaluate("window.__chart?{n:window.__chart.data.datasets.length,t:window.__chart.data.datasets.map(d=>d.label)}:null"); cek('Grafik dibangun (7 dataset)',cfg and cfg['n']==7,cfg)
    # validasi: tanggal sebelum lahir
    pg.fill('#tgl','2025-01-01'); pg.fill('#bb','5'); pg.fill('#tb','60'); pg.click('#simpan'); pg.wait_for_timeout(300)
    cek('Tanggal sebelum lahir ditolak',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).pengukuran"))==2)
    # status gizi page
    pg.goto(B+'gizi.html?cari=000001'); pg.wait_for_selector('.indeks-kartu'); cek('Kartu indeks: 4 (0-60 bln)',pg.locator('.indeks-kartu .panel').count()==4)
    cek('Rekomendasi kosong tampil ajakan', 'Belum ada menu' in pg.inner_text('body'))
    # identitas + tambah anak NIK salah
    pg.goto(B+'identitas.html'); pg.wait_for_selector('#f'); pg.fill('#nik','123'); pg.fill('#nama','X'); pg.fill('#lahir','2024-01-01'); pg.select_option('#jk','L'); pg.fill('#ortu','Y'); pg.fill('#pos','Z'); pg.fill('#alamat','A'); pg.click('#f [type=submit]'); pg.wait_for_timeout(300)
    cek('NIK 3 digit ditolak',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).anak"))==1)
    pg.fill('#nik','1234567890123456'); pg.click('#f [type=submit]'); pg.wait_for_timeout(400)
    cek('NIK 16 digit diterima',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).anak"))==2)
    # riwayat & perkembangan & audit & profil
    pg.goto(B+'riwayat.html?cari=000001'); pg.wait_for_selector('#f'); pg.check('input[value="BCG"]'); pg.click('#f [type=submit]'); pg.wait_for_timeout(400)
    cek('Riwayat tersimpan',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).riwayat_kesehatan"))==1)
    pg.goto(B+'perkembangan.html?cari=000001'); pg.wait_for_selector('#f'); pg.check('input[value="KP1"]'); pg.click('#f [type=submit]'); pg.wait_for_timeout(400)
    cek('Perkembangan tersimpan',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).pencapaian_perkembangan"))==1)
    pg.goto(B+'audit.html?cari=000001'); pg.wait_for_selector('.statistik'); cek('Audit tampil 2 pengukuran', pg.locator('.statistik b').first.inner_text()=='2')
    pg.goto(B+'audit.html?cari=000001&t1=2026-11-20'); pg.wait_for_selector('.statistik'); cek('Audit filter tanggal => 1', pg.locator('.statistik b').first.inner_text()=='1')
    pg.goto(B+'profil.html'); pg.wait_for_selector('#fu'); cek('Profil tampil',True)
    # hapus pengukuran
    pg.goto(B+'pengukuran.html?cari=000001'); pg.wait_for_selector('[data-h]'); pg.click('[data-h] >> nth=0'); pg.click('dialog button[value=ya]'); pg.wait_for_timeout(600)
    cek('Hapus pengukuran => 1 sisa',len(pg.evaluate("JSON.parse(localStorage.getItem('mock_db')).pengukuran"))==1)
    # ponsel
    pg.set_viewport_size({'width':390,'height':800}); pg.goto(B+'dashboard.html'); pg.wait_for_selector('.rel nav')
    lebar=pg.evaluate("document.documentElement.scrollWidth"); cek('Ponsel 390px tanpa scroll horizontal',lebar<=392,lebar)
    cek('Ponsel: navigasi di bawah',pg.evaluate("getComputedStyle(document.querySelector('.rel')).position")=='fixed')
    pg.screenshot(path='/tmp/mobile.png')
    # ortu
    po=baru('ortu'); po.goto(B+'pengukuran.html'); po.wait_for_selector('h1'); cek('Ortu: tanpa formulir tambah',po.locator('#f').count()==0)
    po.goto(B+'identitas.html'); po.wait_for_selector('h1'); cek('Ortu: tanpa formulir identitas',po.locator('#f').count()==0)
    # tanpa login
    pn=baru('none'); pn.goto(B+'dashboard.html'); pn.wait_for_timeout(600); cek('Tanpa login => ke index',pn.url.endswith('index.html'))
    pg.set_viewport_size({'width':1280,'height':900}); pg.goto(B+'pengukuran.html?cari=000001'); pg.wait_for_selector('table'); pg.screenshot(path='/tmp/desktop.png',full_page=True)
    br.close()
print('\nGALAT KONSOL/JS:',galat if galat else 'tidak ada'); print(f'HASIL: {sum(hasil)}/{len(hasil)} lulus'); sys.exit(0 if all(hasil) and not galat else 1)
