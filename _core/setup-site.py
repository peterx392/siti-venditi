import sys, re, json, os
s = sys.argv[1]
root = f'/home/claude/sites/{s}'
def rd(p): return open(f'{root}/{p}').read()
def wr(p, t):
    os.makedirs(os.path.dirname(f'{root}/{p}'), exist_ok=True); open(f'{root}/{p}', 'w').write(t)

# 1. layout radice: solo html/body; header e footer passano nel gruppo (sito)
t = rd('app/layout.tsx')
t = t.replace('import { Footer } from "@/components/Footer";\nimport { Header } from "@/components/Header";\nimport { JsonLd } from "@/components/JsonLd";\n', '')
t = t.replace('import { organizationSchema, websiteSchema } from "@/lib/schema";\n', '')
t = re.sub(r'<body>.*?</body>', '<body>{children}</body>', t, flags=re.S)
wr('app/layout.tsx', t)
wr('app/(sito)/layout.tsx', '''import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/schema";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#contenuto" className="skip-link">
        Vai al contenuto
      </a>
      <Header />
      <main id="contenuto">{children}</main>
      <Footer />
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
    </>
  );
}
''')
# 2. 404 con header e footer
t = rd('app/not-found.tsx')
if 'Header' not in t:
    t = t.replace('import Link from "next/link";', 'import Link from "next/link";\nimport { Footer } from "@/components/Footer";\nimport { Header } from "@/components/Header";')
    t = t.replace('  return (\n    <section', '  return (\n    <>\n    <Header />\n    <main id="contenuto">\n    <section', 1)
    t = t.replace('    </section>\n  );\n}', '    </section>\n    </main>\n    <Footer />\n    </>\n  );\n}')
    wr('app/not-found.tsx', t)
# 3. header: link Accedi
t = rd('components/Header.tsx')
if '/accedi' not in t:
    t = t.replace('''          <Link href="/contatti" className="btn btn-ghost btn-sm nav-desktop-only">
            {site.header.secondary}
          </Link>''', '''          <Link href="/accedi" className="nav-link nav-desktop-only">
            Accedi
          </Link>
          <Link href="/contatti" className="btn btn-ghost btn-sm nav-desktop-only">
            {site.header.secondary}
          </Link>''')
    t = t.replace('[...nav, { href: "/contatti", label: "Contatti" }]', '[...nav, { href: "/contatti", label: "Contatti" }, { href: "/accedi", label: "Accedi" }]')
    wr('components/Header.tsx', t)
# 4. robots: area riservata fuori dagli indici
t = rd('app/robots.ts')
print('robots has disallow:', 'disallow' in t)
# 5. package.json
p = json.loads(rd('package.json'))
p['dependencies']['stripe'] = '23.2.0'
wr('package.json', json.dumps(p, indent=2) + '\n')
# 6. gitignore
g = rd('.gitignore') if os.path.exists(f'{root}/.gitignore') else ''
if '.data' not in g: wr('.gitignore', g.rstrip() + '\n.data/\n')
print('ok', s)
