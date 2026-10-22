# Gera demo/index.html (repo) a partir de scripts/demo-corpo.html e scripts/demo.css.
# Uso: python3 scripts/gerar-demo.py [--artifact PASTA]
import sys, os, shutil, glob
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
corpo = open(os.path.join(raiz, 'scripts/demo-corpo.html'), encoding='utf-8').read()
css = open(os.path.join(raiz, 'scripts/demo.css'), encoding='utf-8').read()
head_cab = "<script>/* aya-kit: modo embutido */try{if(window.self!==window.top){document.documentElement.classList.add('aya-embutido')}}catch(e){document.documentElement.classList.add('aya-embutido')}</script>\n"
def links(base):
    return (f'<link rel="icon" href="{base}logo/favicon.ico" sizes="any">\n'
            f'<link rel="apple-touch-icon" href="{base}logo/apple-touch-icon.png">\n'
            f'<link rel="stylesheet" href="{base}tokens.css">\n'
            f'<link rel="stylesheet" href="{base}aya-components.css">\n')
doc = ('<!doctype html>\n<html lang="pt-BR" data-aya-tema="cafe">\n<head>\n<meta charset="utf-8">\n'
       '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
       '<title>aya-kit 1.0.0 · demo</title>\n' + head_cab + links('../') +
       '<style>\n' + css + '</style>\n</head>\n<body class="aya">\n' + corpo.replace('{{BASE}}', '../') + '\n</body>\n</html>\n')
os.makedirs(os.path.join(raiz, 'demo'), exist_ok=True)
open(os.path.join(raiz, 'demo/index.html'), 'w', encoding='utf-8').write(doc)
print('demo/index.html gerado')
if '--artifact' in sys.argv:
    dest = sys.argv[sys.argv.index('--artifact') + 1]
    os.makedirs(dest, exist_ok=True)
    pagina = ('<title>aya-kit</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + links('') +
              '<style>\nbody{background:var(--aya-fundo);background-image:var(--aya-fundo-gradiente);background-attachment:fixed}\n' + css + '</style>\n'
              '<script>document.documentElement.setAttribute("data-aya-tema","cafe")</script>\n'
              '<div class="aya-app">\n' + corpo.replace('{{BASE}}', '') + '\n</div>\n')
    open(os.path.join(dest, 'index.html'), 'w', encoding='utf-8').write(pagina)
    for d in ('fonts', 'logo', 'js'):
        shutil.copytree(os.path.join(raiz, d), os.path.join(dest, d), dirs_exist_ok=True)
    for f in ('tokens.css', 'aya-components.css'):
        shutil.copy(os.path.join(raiz, f), dest)
    print('artifact em', dest)
