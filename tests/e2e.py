"""Fluxos principais no build de produção. Uso: npm run build && npm run e2e"""
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright, expect

URL = 'http://localhost:4173/receita-quest/'
server = subprocess.Popen(['node_modules/.bin/vite', 'preview', '--port', '4173', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
errors = []
try:
    time.sleep(2.5)
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
        g = ctx.new_page()
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        g.goto(URL)
        expect(g.get_by_role('heading', name='Quartel-General')).to_be_visible()
        g.screenshot(path='/tmp/home.png')
        # disciplina -> aula -> batalha -> feedback
        g.goto(URL + '#/disciplina/port')
        g.get_by_role('link', name='Estudar').first.click()
        g.screenshot(path='/tmp/aula.png')
        g.get_by_role('link', name='Partir para a batalha').click()
        for n in range(4):
            g.locator('.option').first.click()
            g.get_by_role('button', name='Tenho certeza').click()
            expect(g.locator('.feedback')).to_be_visible()
            if n == 0: g.screenshot(path='/tmp/batalha.png', full_page=True)
            g.locator('.feedback button').click()
        expect(g.locator('h1')).to_have_text(__import__('re').compile('Vitória|Recuo'))
        # persiste após recarregar
        g.goto(URL + '#/desempenho'); g.reload()
        expect(g.locator('.stats')).to_contain_text('4')
        # diagnóstico completo até o relatório
        g.goto(URL + '#/simulados')
        g.get_by_role('button', name='Iniciar diagnóstico').click()
        g.locator('.option').first.click()
        g.screenshot(path='/tmp/prova.png', full_page=True)
        g.get_by_role('button', name='Entregar prova').click()
        g.get_by_role('button', name='Confirmar').click()
        expect(g.get_by_text('Correção comentada')).to_be_visible()
        # discursiva
        g.goto(URL + '#/discursivas/dtri-lancamento')
        g.fill('#essay', 'palavra ' * 210)
        g.get_by_role('button', name='Salvar e avaliar').click()
        g.locator('.check input').first.check()
        expect(g.get_by_text('Estimativa: 6 / 30')).to_be_visible()
        # revisão, mapa, inventário, biblioteca
        for route, title in [('revisao', 'Revisões'), ('mapa', 'Mapa de Campanha'), ('inventario', 'Inventário'), ('biblioteca', 'Biblioteca')]:
            g.goto(URL + '#/' + route)
            expect(g.get_by_role('heading', name=title, level=1)).to_be_visible()
        g.goto(URL + '#/mapa'); g.screenshot(path='/tmp/mapa.png')
        # caderno de erros: erra uma questão de propósito e a encontra nas revisões
        g.goto(URL + '#/batalha/aula/dtri-l1')
        data = json.load(open('src/content/dtri.json'))
        stem = g.locator('.stem').inner_text()
        item = next(q for q in data['questions'] if q['stem'] == stem)
        g.locator('.option').filter(has_not_text=item['options'][item['answer']]).first.click()
        g.get_by_role('button', name='Com dúvida').click()
        g.goto(URL + '#/revisao')
        expect(g.get_by_role('heading', name='Caderno de erros')).to_be_visible()
        g.get_by_role('link', name='Refazer meus erros').click()
        expect(g.locator('.question')).to_be_visible()
        # importador de prova (texto fictício de teste, apagado no "zerar" seguinte)
        g.goto(URL + '#/ajustes')
        g.get_by_label('Endereço (https) da prova').fill('https://example.org/prova-de-teste.pdf')
        g.get_by_label('Texto do caderno de prova').fill('1\nEnunciado de teste.\n(A) a\n(B) b\n(C) c\n(D) d\n(E) e')
        g.get_by_label('Gabarito definitivo (ex.').fill('1 C')
        g.get_by_role('button', name='Importar 1 questão').click()
        expect(g.get_by_text('1 questão(ões) importada(s).')).to_be_visible()
        g.goto(URL + '#/batalha/importadas/port')
        expect(g.locator('.badge.gold')).to_contain_text('Oficial FGV')
        # simulado completo disponível com o banco atual
        g.goto(URL + '#/simulados')
        g.screenshot(path='/tmp/simulados.png', full_page=True)
        g.get_by_role('button', name='Iniciar simulado').click()
        expect(g.get_by_role('button', name='Questão 140, em branco')).to_be_visible()
        g.get_by_role('button', name='Abandonar').click(); g.get_by_role('button', name='Confirmar').click()
        # todas as aulas do banco abrem com título; a dtri-l10 tem treino com questões
        import glob
        lessons = [l for p in sorted(glob.glob('src/content/*.json')) for l in json.load(open(p))['lessons']]
        g.goto(URL + '#/ajustes')
        g.get_by_label('Modo livre').check()
        for l in lessons:
            g.goto(URL + '#/aula/' + l['id'])
            expect(g.get_by_role('heading', name=l['title'], exact=True).first).to_be_visible()
        print('aulas abertas:', len(lessons))
        g.goto(URL + '#/aula/dtri-l10')
        expect(g.get_by_text('Conferida apenas em parte')).to_be_visible()
        g.goto(URL + '#/batalha/aula/dtri-l10')
        expect(g.locator('.question')).to_be_visible()
        # backup -> zerar -> restaurar
        g.goto(URL + '#/ajustes')
        with g.expect_download() as dl:
            g.get_by_role('button', name='Exportar backup').click()
        path = '/tmp/backup.json'; dl.value.save_as(path)
        total = len(json.load(open(path))['data']['attempts'])
        assert total >= 5, total
        g.get_by_role('button', name='Zerar progresso').click(); g.get_by_role('button', name='Confirmar').click()
        expect(g.get_by_text('Feito.')).to_be_visible()
        g.locator('input[type=file]').first.set_input_files(path)
        g.get_by_role('button', name='Confirmar').click()
        expect(g.get_by_text('Feito.')).to_be_visible()
        g.reload(); g.goto(URL + '#/desempenho')
        expect(g.locator('.stats')).to_contain_text(str(total))
        # offline e celular
        g.goto(URL); g.evaluate('navigator.serviceWorker.ready.then(()=>true)'); g.reload()
        ctx.set_offline(True); g.reload()
        expect(g.get_by_role('heading', name='Quartel-General')).to_be_visible()
        g.set_viewport_size({'width': 390, 'height': 800}); g.goto(URL + '#/aula/eco-l1'); g.screenshot(path='/tmp/mobile.png')
        g.goto(URL + '#/disciplina/dadm')
        assert g.evaluate('document.documentElement.scrollWidth') <= 390, 'rolagem horizontal no celular'
        # Android: instalável, sem 404 no subcaminho e progresso levado por backup do computador
        android = b.new_context(**p.devices['Pixel 7'])
        m = android.new_page()
        m.on('pageerror', lambda e: errors.append(str(e)))
        m.on('response', lambda r: r.status >= 400 and errors.append(f'{r.status} {r.url}'))
        m.goto(URL); m.evaluate('navigator.serviceWorker.ready.then(()=>true)'); m.reload()
        cdp = android.new_cdp_session(m)
        manifest = cdp.send('Page.getAppManifest')
        assert manifest['url'].endswith('/receita-quest/manifest.webmanifest') and not manifest['errors'], manifest
        problems = [e['errorId'] for e in cdp.send('Page.getInstallabilityErrors')['installabilityErrors']]
        assert problems in ([], ['in-incognito']), problems  # o contexto de teste é anônimo
        cached = m.evaluate("caches.keys().then(k=>caches.open(k[0])).then(c=>c.keys()).then(r=>r.map(x=>new URL(x.url).pathname))")
        assert all(c.startswith('/receita-quest/') for c in cached) and '/receita-quest/icon-512.png' in cached, cached
        m.goto(URL + '#/ajustes')
        m.locator('input[type=file]').first.set_input_files(path)
        m.get_by_role('button', name='Confirmar').click()
        expect(m.get_by_text('Feito.')).to_be_visible()
        m.reload(); m.goto(URL + '#/desempenho')
        expect(m.locator('.stats')).to_contain_text(str(total))
        m.goto(URL + '#/ajustes')
        with m.expect_download() as dl:
            m.get_by_role('button', name='Exportar backup').click()
        dl.value.save_as('/tmp/backup-android.json')
        a, c = (json.load(open(f))['data'] for f in (path, '/tmp/backup-android.json'))
        for k in ('attempts', 'reviews', 'exams', 'essays', 'lessonsRead', 'imported', 'settings'):
            key = lambda x: json.dumps(x, sort_keys=True)
            same = sorted(map(key, a[k])) == sorted(map(key, c[k])) if isinstance(a[k], list) else a[k] == c[k]
            assert same, 'backup diverge em ' + k
        print('android: instalável; backup computador -> celular idêntico')
        b.close()
finally:
    server.terminate()
real = [e for e in errors if 'ERR_INTERNET_DISCONNECTED' not in e]
if real: print('ERROS DE CONSOLE:', real); sys.exit(1)
print('E2E OK')
