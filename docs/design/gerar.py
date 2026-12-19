# Gera propostas.html (3 direções visuais com o mesmo conteúdo).
IMG = "../../public/images/"

def nav(extra=""):
    return f'<header class="nav"><strong class="logo">Brasa Nobre</strong><nav><a>Rodízio</a><a>Cardápio</a><a>Reservas</a></nav><a class="btn small">Fazer pedido</a></header>'

ACTIONS = '<div class="actions"><a class="btn">Reservar mesa</a><a class="btn ghost">Ver cardápio</a></div>'
TITLE = "Picanha no espeto, fogo de verdade"
LEAD = "Rodízio e à la carte no salão. Cardápio para retirar ou receber em casa."

def card(img, name, desc, price, unit):
    photo = f'<img src="{IMG}{img}" alt="">' if img else ""
    cls = "card" if img else "card nophoto"
    return f'<article class="{cls}">{photo}<div class="body"><h3>{name}</h3><p>{desc}</p><div class="row"><span class="price">{price}<small>{unit}</small></span><a class="btn small ghost">Adicionar</a></div></div></article>'

CARDS = [("picanha-fatiada.jpeg", "Picanha", "Fatiada, com capa de gordura tostada e sal grosso. Porção de 400 g.", "R$ 75,96", " por porção"),
         ("picanha-na-chama.jpeg", "Contrafilé", "Peça alta grelhada em fogo forte. Porção de 400 g.", "R$ 59,96", " por porção"),
         ("", "Farofa da casa", "Crocante, com bacon e cebola.", "R$ 18,00", " a porção")]
PLANS = [("Rodízio Tradicional", "Cortes clássicos, buffet e acompanhamentos", "R$ 89,90"),
         ("Rodízio Premium", "Mais ancho, chorizo e carré de cordeiro", "R$ 129,90")]

def plans():
    return "".join(f'<div class="plan"><div><h3>{n}</h3><p>{d}</p></div><span class="price">{p}<small> por adulto</small></span></div>' for n, d, p in PLANS)

def a():
    return f'''<section class="dir a" id="a">{nav()}
<div class="hero" style="--bg:url({IMG}espetos-sobre-brasas.jpeg)"><div class="copy"><h1>{TITLE}</h1><p>{LEAD}</p>{ACTIONS}</div></div>
<div class="wrap"><h2>Da brasa para a mesa</h2><div class="grid">{"".join(card(*c) for c in CARDS)}</div>
<h2>No salão, escolha seu rodízio</h2><div class="plans">{plans()}</div></div></section>'''

def b():
    lines = "".join(f'<li><div class="line"><h3>{n}</h3><i></i><span class="price">{p}</span></div><p>{d}</p></li>' for _, n, d, p, _u in CARDS)
    return f'''<section class="dir b" id="b">{nav()}
<div class="hero"><div class="copy"><h1>{TITLE}</h1><p>{LEAD}</p>{ACTIONS}</div><figure><img src="{IMG}picanha-no-espeto.jpeg" alt=""></figure></div>
<div class="wrap menu"><div><h2>Da brasa para a mesa</h2><ul>{lines}</ul></div><img class="side" src="{IMG}picanha-fatiada.jpeg" alt=""></div>
<div class="wrap"><h2>No salão, escolha seu rodízio</h2><div class="plans">{plans()}</div></div></section>'''

def c():
    rows = "".join(card(*x) for x in CARDS)
    return f'''<section class="dir c" id="c">{nav()}
<div class="hero"><h1>{TITLE}</h1><div class="band" style="--bg:url({IMG}espetos-sobre-brasas.jpeg)"></div><div class="under"><p>{LEAD}</p>{ACTIONS}</div></div>
<div class="wrap"><h2>Da brasa para a mesa</h2><div class="list">{rows}</div>
<h2>No salão, escolha seu rodízio</h2><div class="plans">{plans()}</div></div></section>'''

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{background:#777;color:#eee;font-family:system-ui,sans-serif}
.picker{position:sticky;top:0;z-index:9;display:flex;gap:8px;flex-wrap:wrap;background:#fff;color:#111;padding:10px 16px}
.picker a{color:#111;border:1px solid #999;border-radius:6px;padding:10px 14px;text-decoration:none}
.dir{background:var(--ink);color:var(--text);font-family:var(--sans);margin-bottom:64px;scroll-margin-top:64px;line-height:1.55}
h1,h2,h3{font-family:var(--display);line-height:1.08;font-weight:var(--weight)}
h2{font-size:clamp(1.7rem,3.2vw,2.5rem);margin-bottom:28px}
h3{font-size:1.3rem}
.grid+h2,.list+h2{margin-top:64px}
p{max-width:58ch;color:var(--muted)}
img{display:block;width:100%;object-fit:cover}
.nav{display:flex;align-items:center;gap:32px;padding:18px clamp(16px,5vw,72px);border-bottom:1px solid var(--line)}
.logo{font-family:var(--display);font-size:1.45rem;font-weight:var(--weight);color:var(--accent)}
.nav nav{display:flex;gap:24px;margin-left:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;background:var(--cta);color:var(--cta-text);border:1px solid var(--cta);border-radius:var(--radius);font-weight:700}
.btn.ghost{background:transparent;color:var(--text);border-color:var(--accent)}
.btn.small{min-height:44px;padding:0 16px;font-size:.9rem}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.wrap{padding:64px clamp(16px,5vw,72px) 0}
.wrap:last-child{padding-bottom:72px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px}
.price{font-family:var(--display);font-size:1.35rem;color:var(--accent);white-space:nowrap}
.price small{font-family:var(--sans);font-size:.8rem;color:var(--muted)}
.plan{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}

/* A — Salão à noite */
.a{--ink:#17110e;--panel:#231a15;--text:#f4e9da;--muted:#c4b3a0;--accent:#d29262;--cta:#e2601f;--cta-text:#170b04;--line:#3a2b22;--radius:4px;--display:'Bodoni Moda',serif;--sans:'Figtree',sans-serif;--weight:600}
.a .hero{min-height:600px;display:flex;align-items:flex-end;padding:clamp(16px,5vw,72px);background:linear-gradient(90deg,#17110ef2 0%,#17110ecc 38%,#17110e1a 75%),var(--bg) center/cover}
.a h1{font-size:clamp(2.6rem,5.5vw,4.6rem);max-width:11ch;margin-bottom:20px}
.a .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.a .card{background:var(--panel);border-radius:var(--radius);overflow:hidden;display:flex;flex-direction:column}
.a .card img{aspect-ratio:4/3}
.a .card .body{padding:22px;flex:1;display:flex;flex-direction:column}
.a .card p{margin-top:8px}.a .card .row{margin-top:auto;padding-top:18px}
.a .nophoto{justify-content:flex-end;border:1px solid var(--accent);background:transparent}
.a .nophoto h3{font-size:2.2rem}
.a .nophoto .body{justify-content:flex-end}
.a .plans{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.a .plan{border-top:2px solid var(--accent);padding-top:20px}

/* B — Casa de carnes */
.b{--ink:#2a0f12;--panel:#3a171a;--text:#f6e7c9;--muted:#d6bd9a;--accent:#dba24a;--cta:#dba24a;--cta-text:#2a0f12;--line:#5a2b2b;--radius:999px;--display:'Young Serif',serif;--sans:'Karla',sans-serif;--weight:400}
.b .hero{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center;padding:clamp(24px,5vw,72px)}
.b h1{font-size:clamp(2.6rem,5vw,4.4rem);margin-bottom:24px}
.b .hero p{font-size:1.2rem}
.b figure img{aspect-ratio:4/5;border-radius:999px 999px 8px 8px;max-height:620px}
.b .menu{display:grid;grid-template-columns:1.4fr .6fr;gap:56px;align-items:center}
.b ul{list-style:none;display:grid;gap:28px}
.b .line{display:flex;align-items:baseline;gap:12px}
.b .line i{flex:1;border-bottom:2px dotted var(--accent);opacity:.55}
.b .side{aspect-ratio:3/4;border-radius:999px 999px 8px 8px}
.b .plans{display:grid;gap:16px}
.b .plan{background:var(--panel);padding:24px 32px;border-radius:8px}

/* C — Fogo aberto */
.c{--ink:#1d1b1a;--panel:#2a2725;--text:#f2ede6;--muted:#bcb3a9;--accent:#c98a5e;--cta:#ff7a2f;--cta-text:#1d0d02;--line:#3c3835;--radius:2px;--display:'Big Shoulders Display',sans-serif;--sans:'Source Sans 3',sans-serif;--weight:800}
.c .hero h1{font-size:clamp(3.4rem,9.5vw,9rem);line-height:.92;padding:48px clamp(16px,5vw,72px) 32px;max-width:13ch}
.c .band{height:440px;background:var(--bg) center 55%/cover}
.c .under{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap;padding:28px clamp(16px,5vw,72px);border-bottom:1px solid var(--line)}
.c .under p{font-size:1.25rem}.c .under .actions{margin:0}
.c h2{font-size:clamp(2.2rem,4vw,3.4rem)}.c h3{font-size:1.9rem}
.c .list{display:grid;gap:16px}
.c .card{display:grid;grid-template-columns:240px 1fr;background:var(--panel);min-height:180px}
.c .card img{height:100%}
.c .card .body{padding:24px 28px}
.c .nophoto{grid-template-columns:1fr;border-left:8px solid var(--accent)}
.c .plans{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.c .plan{border:2px solid var(--accent);padding:28px}

@media(max-width:800px){
.nav nav,.nav .btn{display:none}
.a .grid,.a .plans,.b .hero,.b .menu,.c .plans{grid-template-columns:1fr}
.b .side{display:none}
.a .hero{min-height:0;padding-top:250px;background:linear-gradient(180deg,#17110e00 130px,#17110e 270px),var(--bg) center top/auto 270px no-repeat}
.c .card{grid-template-columns:1fr}.c .card img{height:200px}
.c .band{height:260px}
}
"""
FONTS = "https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,600&family=Figtree:wght@400;700&family=Young+Serif&family=Karla:wght@400;700&family=Big+Shoulders+Display:wght@800&family=Source+Sans+3:wght@400;700&display=swap"
html = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Brasa Nobre — propostas visuais</title><link href="{FONTS}" rel="stylesheet"><style>{CSS}</style></head><body>
<div class="picker"><strong style="align-self:center">Escolha a direção:</strong><a href="#a">A — Salão à noite</a><a href="#b">B — Casa de carnes</a><a href="#c">C — Fogo aberto</a></div>
{a()}{b()}{c()}</body></html>'''
open(__file__.replace("gerar.py", "propostas.html"), "w").write(html)
