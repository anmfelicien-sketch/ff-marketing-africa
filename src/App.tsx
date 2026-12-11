import { useEffect, useMemo, useState } from 'react'

type Move = { id:number; name:string; type:string; rarity:string; description:string; icon:string; color:string; duration:string }
const moves:Move[] = [
 {id:1,name:'Dragon Fist',type:'Poings',rarity:'Légendaire',description:'Une frappe spectaculaire entourée d’une aura de dragon.',icon:'🐉',color:'fire',duration:'Aperçu 2,4 s'},
 {id:2,name:'Flamme du Phénix',type:'Emotes',rarity:'Légendaire',description:'Une pose flamboyante avec des ailes de feu.',icon:'🔥',color:'ember',duration:'Aperçu 3 s'},
 {id:3,name:'Pas Fantôme',type:'Mouvements',rarity:'Épique',description:'Un déplacement rapide avec une traînée lumineuse.',icon:'👻',color:'ice',duration:'Aperçu 1,8 s'},
 {id:4,name:'Éveil du Tonnerre',type:'Animations',rarity:'Légendaire',description:'Une animation électrique pleine d’énergie.',icon:'⚡',color:'storm',duration:'Aperçu 2,6 s'},
 {id:5,name:'Danse Cosmique',type:'Emotes',rarity:'Rare',description:'Une danse stylisée aux couleurs de la galaxie.',icon:'🌌',color:'cosmic',duration:'Aperçu 4 s'},
 {id:6,name:'Impact Titan',type:'Poings',rarity:'Épique',description:'Une posture puissante avec un effet d’impact.',icon:'👊',color:'gold',duration:'Aperçu 2 s'},
 {id:7,name:'Glisse Éclair',type:'Mouvements',rarity:'Rare',description:'Une glissade rapide avec un éclat lumineux.',icon:'💨',color:'ice',duration:'Aperçu 1,5 s'},
 {id:8,name:'Aura du Dragon',type:'Animations',rarity:'Légendaire',description:'Une aura mystique qui entoure le personnage.',icon:'✨',color:'fire',duration:'Aperçu 3,2 s'}
]
const categories=['Tout','Favoris','Légendaires','Poings','Mouvements','Emotes','Animations']
export default function App(){
 const [category,setCategory]=useState('Tout')
 const [search,setSearch]=useState('')
 const [favorites,setFavorites]=useState<number[]>(()=>{try{return JSON.parse(localStorage.getItem('felicien-mod-z-favorites')||'[]')}catch{return []}})
 useEffect(()=>{localStorage.setItem('felicien-mod-z-favorites',JSON.stringify(favorites))},[favorites])
 const [active,setActive]=useState<Move|null>(moves[0])
 const filtered=useMemo(()=>moves.filter(m=>(category==='Tout'||(category==='Favoris'?favorites.includes(m.id):category==='Légendaires'?m.rarity==='Légendaire':m.type===category))&&(m.name+' '+m.description).toLowerCase().includes(search.toLowerCase())),[category,search,favorites])
 const toggle=(id:number)=>setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])
 return <div className="site">
  <header className="header"><a className="logo" href="#"><span className="logo-mark">FM</span><span>FELICIEN <b>MOD Z</b><small>UNIVERS DES MOUVEMENTS & EFFETS</small></span></a><nav><a href="#catalogue">Catalogue</a><a href="#apropos">À propos</a></nav><button className="fav-top" onClick={()=>{setCategory('Favoris');document.getElementById('catalogue')?.scrollIntoView({behavior:'smooth'})}}>★ Favoris {favorites.length}</button></header>
  <main>
   <section className="hero"><div className="hero-copy"><span className="kicker">COLLECTION GAMING • ÉDITION 2026</span><h1>Réveille ton<br/><em>style légendaire.</em></h1><p>Explore les mouvements, emotes et effets inspirés de l’univers gaming. Découvre chaque animation avec un aperçu visuel.</p><a className="cta" href="#catalogue">Explorer le catalogue <span>↗</span></a><div className="hero-meta"><span><b>08</b> animations présentées</span><span><b>04</b> catégories</span><span><b>100%</b> aperçu visuel</span></div></div><div className="hero-visual"><div className="halo"></div><div className="hero-symbol">🐉</div><span className="float f1">✦ MYTHIQUE</span><span className="float f2">DRAGON FIST</span></div></section>
   <section id="catalogue" className="catalogue"><div className="section-head"><div><span className="kicker">LE COMPENDIUM</span><h2>Catalogue des effets</h2><p>Choisis une catégorie ou recherche une animation.</p></div><span className="count">{filtered.length} éléments</span></div>
    <div className="toolbar"><div className="search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une animation..."/></div><div className="filters">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'filter active':'filter'}>{c}</button>)}</div></div>
    <div className="cards">{filtered.map(m=><article className="move-card" key={m.id}><button className={'art '+m.color} onClick={()=>setActive(m)} aria-label={'Voir '+m.name}><span className="rarity">{m.rarity}</span><span className="art-icon">{m.icon}</span><span className="art-label">APERÇU VISUEL</span></button><div className="card-info"><div className="card-top"><span>{m.type}</span><button className={favorites.includes(m.id)?'heart selected':'heart'} onClick={()=>toggle(m.id)} aria-label="Ajouter aux favoris">{favorites.includes(m.id)?'♥':'♡'}</button></div><h3>{m.name}</h3><p>{m.description}</p><button className="view" onClick={()=>setActive(m)}>Voir l’animation <span>→</span></button></div></article>)}</div>
    {filtered.length===0&&<div className="empty">Aucun résultat. Essaie un autre mot-clé.</div>}
   </section>
   <section className="feature" id="apropos"><div className="feature-icon">✦</div><div><span className="kicker">FELICIEN MOD Z</span><h2>Le style avant tout.</h2><p>Un catalogue simple pour découvrir et comparer des concepts d’animations gaming. Les aperçus sont illustratifs et n’altèrent pas les fichiers du jeu.</p></div></section>
  </main>
  <footer><div className="logo"><span className="logo-mark">FM</span><span>FELICIEN <b>MOD Z</b><small>UNIVERS GAMING</small></span></div><span>© 2026 FELICIEN MOD Z · Projet indépendant, non affilié à Garena.</span></footer>
  {active&&<div className="modal-backdrop" onClick={()=>setActive(null)}><section className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setActive(null)}>×</button><div className={'modal-art '+active.color}><span className="modal-emoji">{active.icon}</span><span className="pulse"></span></div><span className="kicker">{active.rarity} · {active.type}</span><h2>{active.name}</h2><p>{active.description}</p><div className="preview-note"><span className="live-dot"></span> {active.duration} · animation illustrative</div><button className="cta modal-fav" onClick={()=>toggle(active.id)}>{favorites.includes(active.id)?'Retirer des favoris':'Ajouter aux favoris'} ★</button></section></div>}
 </div>
}