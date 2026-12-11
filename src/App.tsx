import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

type Listing = { id: number; title: string; prime: number; price: number; level: number; description: string; seller: string; country: string; image: string; status: 'Disponible' | 'Vendu' }
type SearchRequest = { id: number; prime: number; budget: number; country: string; details: string; author: string; contact: string }
type Message = { id: number; seller: string; text: string; time: string }

const starterListings: Listing[] = [
  { id: 1, title: 'Compte Prime 8 — Collection rare', prime: 8, price: 85000, level: 78, description: 'Nombreux skins évolutifs, bundles rares et plusieurs emotes.', seller: 'FF MARKET PRO', country: 'Cameroun', image: '🔥', status: 'Disponible' },
  { id: 2, title: 'Compte Prime 6 — Très bien équipé', prime: 6, price: 45000, level: 65, description: 'Armes évolutives, tenues exclusives et bon historique.', seller: 'GAMER STORE', country: 'Cameroun', image: '⚡', status: 'Disponible' },
  { id: 3, title: 'Compte Prime 4 — Petit budget', prime: 4, price: 18000, level: 52, description: 'Compte idéal pour commencer avec plusieurs objets rares.', seller: 'DIGITAL ZONE', country: 'Côte d’Ivoire', image: '💎', status: 'Disponible' }
]
const money = (n: number) => new Intl.NumberFormat('fr-FR').format(n) + ' FCFA'
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}

export default function App() {
  const [tab, setTab] = useState('market')
  const [listings, setListings] = useState<Listing[]>(() => read('ffma_listings', starterListings))
  const [requests, setRequests] = useState<SearchRequest[]>(() => read('ffma_requests', []))
  const [messages, setMessages] = useState<Message[]>(() => read('ffma_messages', []))
  const [primeFilter, setPrimeFilter] = useState('Tous')
  const [maxPrice, setMaxPrice] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [sellerName, setSellerName] = useState(() => localStorage.getItem('ffma_name') || 'FF MARKETING AFRICA')
  const [country, setCountry] = useState(() => localStorage.getItem('ffma_country') || 'Cameroun')
  const [bio, setBio] = useState(() => localStorage.getItem('ffma_bio') || 'Bienvenue dans ma boutique Free Fire.')
  const [phone, setPhone] = useState(() => localStorage.getItem('ffma_phone') || '')
  const [paymentNumber, setPaymentNumber] = useState(() => localStorage.getItem('ffma_payment') || '')
  const [payments, setPayments] = useState<string[]>(() => read('ffma_payments', ['Orange Money', 'MTN Mobile Money', 'Wave']))
  const [newTitle, setNewTitle] = useState('')
  const [newPrime, setNewPrime] = useState('5')
  const [newPrice, setNewPrice] = useState('')
  const [newLevel, setNewLevel] = useState('60')
  const [newDescription, setNewDescription] = useState('')
  const [reqPrime, setReqPrime] = useState('5')
  const [reqBudget, setReqBudget] = useState('')
  const [reqCountry, setReqCountry] = useState('Cameroun')
  const [reqDetails, setReqDetails] = useState('')
  const [reqContact, setReqContact] = useState('')
  const [messageText, setMessageText] = useState('')
  const [messageTarget, setMessageTarget] = useState('Vendeur')
  const [pushState, setPushState] = useState('Notifications non activées')
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [authBusy, setAuthBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) flash('Impossible de vérifier la session Google.')
      setAuthUser(data.session?.user ?? null)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null)
      const displayName = session?.user.user_metadata?.full_name || session?.user.user_metadata?.name
      if (displayName) setSellerName(current => current === 'FF MARKETING AFRICA' ? String(displayName) : current)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const signInWithGoogle = async () => {
    if (!supabase) {
      flash('Connexion Google pas encore configurée : ajoute les variables Supabase dans Vercel.')
      return
    }
    setAuthBusy(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (error) {
      flash('Connexion Google impossible : ' + error.message)
      setAuthBusy(false)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    setAuthBusy(true)
    const { error } = await supabase.auth.signOut()
    setAuthBusy(false)
    flash(error ? 'Erreur lors de la déconnexion.' : 'Tu es déconnecté.')
  }

  useEffect(() => { localStorage.setItem('ffma_listings', JSON.stringify(listings)) }, [listings])
  useEffect(() => { localStorage.setItem('ffma_requests', JSON.stringify(requests)) }, [requests])
  useEffect(() => { localStorage.setItem('ffma_messages', JSON.stringify(messages)) }, [messages])
  useEffect(() => {
    localStorage.setItem('ffma_name', sellerName); localStorage.setItem('ffma_country', country)
    localStorage.setItem('ffma_bio', bio); localStorage.setItem('ffma_phone', phone)
    localStorage.setItem('ffma_payment', paymentNumber); localStorage.setItem('ffma_payments', JSON.stringify(payments))
  }, [sellerName, country, bio, phone, paymentNumber, payments])

  const filtered = useMemo(() => listings.filter(item =>
    item.status === 'Disponible' &&
    (primeFilter === 'Tous' || item.prime === Number(primeFilter)) &&
    (!maxPrice || item.price <= Number(maxPrice)) &&
    (item.title + item.seller + item.description).toLowerCase().includes(search.toLowerCase())
  ), [listings, primeFilter, maxPrice, search])

  const flash = (text: string) => { setNotice(text); window.setTimeout(() => setNotice(''), 3500) }
  const addListing = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newPrice || Number(newPrice) <= 0) return flash('Ajoute un titre et un prix valide.')
    setListings([{ id: Date.now(), title: newTitle, prime: Number(newPrime), price: Number(newPrice), level: Number(newLevel), description: newDescription, seller: sellerName, country, image: '🎮', status: 'Disponible' }, ...listings])
    setNewTitle(''); setNewPrice(''); setNewDescription(''); flash('Ton annonce est publiée sur cet appareil.')
    setTab('market')
  }
  const addRequest = (e: FormEvent) => {
    e.preventDefault()
    if (!reqBudget || Number(reqBudget) <= 0) return flash('Indique ton budget maximum.')
    setRequests([{ id: Date.now(), prime: Number(reqPrime), budget: Number(reqBudget), country: reqCountry, details: reqDetails, author: sellerName, contact: reqContact }, ...requests])
    setReqDetails(''); setReqBudget(''); flash('Demande publiée sur cet appareil.')
    setTab('requests')
  }
  const sendMessage = (e: FormEvent) => {
    e.preventDefault()
    if (!messageText.trim()) return
    setMessages([{ id: Date.now(), seller: messageTarget, text: messageText, time: new Date().toLocaleString('fr-FR') }, ...messages])
    setMessageText(''); flash('Message enregistré localement.')
  }
  const togglePayment = (name: string) => setPayments(old => old.includes(name) ? old.filter(x => x !== name) : [...old, name])
  const whatsappLink = (number: string, text: string) => 'https://wa.me/' + number.replace(/\D/g, '') + '?text=' + encodeURIComponent(text)

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={() => setTab('market')}><span className="brand-mark">FF</span><span>FF MARKETING <b>AFRICA</b><small>LA PLACE DE MARCHÉ GAMING</small></span></a>
      <div className="top-actions"><span className="online-dot">● En ligne</span>{authUser ? <><span className="signed-user">{authUser.user_metadata?.full_name || authUser.email}</span><button className="outline-btn" disabled={authBusy} onClick={signOut}>{authBusy ? 'Patiente...' : 'Déconnexion'}</button></> : <button className="google-btn" disabled={authBusy} onClick={signInWithGoogle}><span className="google-g">G</span>{authBusy ? 'Connexion...' : 'Continuer avec Google'}</button>}<button className="avatar" onClick={() => setTab('profile')}>👤</button></div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">ACHÈTE • VENDS • ÉCHANGE</span><h1>Le marché des comptes<br/><em>Free Fire</em> en Afrique.</h1><p>Trouve le compte qui te correspond ou publie ta recherche. Échange directement avec les vendeurs.</p><div className="hero-actions"><button className="primary-btn" onClick={() => setTab('market')}>Explorer les comptes ↗</button><button className="secondary-btn" onClick={() => setTab('publish')}>＋ Vendre un compte</button></div></div>
        <div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="game-emblem">🔥<strong>FF</strong><small>AFRICA</small></div><span className="float-tag tag-a">⚡ PRIME 8</span><span className="float-tag tag-b">💎 Comptes rares</span></div>
        <div className="hero-stats"><div><b>{listings.length.toString().padStart(2,'0')}</b><span>Annonces</span></div><div><b>{requests.length.toString().padStart(2,'0')}</b><span>Demandes</span></div><div><b>24/7</b><span>Communauté</span></div></div>
      </section>

      <nav className="tabs">
        {[['market','⌕','Marché'],['requests','◈','Demandes de comptes'],['publish','＋','Publier une annonce'],['profile','♙','Mon profil'],['messages','✉','Messages']].map(([id,icon,label]) => <button key={id} className={tab===id?'tab active':'tab'} onClick={() => setTab(id)}><span>{icon}</span>{label}{id==='requests' && requests.length>0 && <i>{requests.length}</i>}</button>)}
      </nav>

      {notice && <div className="toast">✓ {notice}</div>}

      {tab === 'market' && <section className="content-section">
        <div className="section-heading"><div><span className="eyebrow">SÉLECTION DU MOMENT</span><h2>Comptes disponibles</h2><p>Compare les comptes et trouve la meilleure offre.</p></div><span className="result-count">{filtered.length} résultat(s)</span></div>
        <div className="filters"><div className="searchbox"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un compte, vendeur..."/></div><label>Prime<select value={primeFilter} onChange={e=>setPrimeFilter(e.target.value)}><option>Tous</option>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Prime {n}</option>)}</select></label><label>Prix maximum<input type="number" min="0" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder="Ex : 50000"/></label><button className="clear-btn" onClick={()=>{setPrimeFilter('Tous');setMaxPrice('');setSearch('')}}>Réinitialiser</button></div>
        <div className="listing-grid">{filtered.map(item=><article className="listing-card" key={item.id}><div className="listing-visual"><span className="prime-pill">PRIME {item.prime}</span><span className="game-icon">{item.image}</span><span className="level-tag">NIVEAU {item.level}</span></div><div className="listing-body"><div className="seller-line"><span className="seller-avatar">{item.seller.slice(0,1)}</span><span>{item.seller}<small>{item.country}</small></span><span className="verified">✓</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="listing-bottom"><strong>{money(item.price)}</strong><button onClick={()=>{setMessageTarget(item.seller);setTab('messages')}}>Contacter ↗</button></div><button className="wa-link" onClick={()=>flash('Ajoute le numéro WhatsApp du vendeur dans son profil pour démarrer la discussion.')}>WhatsApp du vendeur</button></div></article>)}</div>
        {filtered.length===0 && <div className="empty"><span>🔎</span><h3>Aucun compte trouvé</h3><p>Modifie les filtres ou publie une demande de compte.</p><button className="primary-btn" onClick={()=>setTab('requests')}>Publier une demande</button></div>}
      </section>}

      {tab === 'publish' && <section className="content-section narrow"><div className="section-heading"><div><span className="eyebrow">ESPACE VENDEUR</span><h2>Publier un compte</h2><p>Présente ton compte aux acheteurs de la communauté.</p></div></div><form className="panel form-grid" onSubmit={addListing}><label className="full">Titre de l'annonce<input required value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Ex : Compte Prime 7 avec skins évolutifs"/></label><label>Niveau du compte<input type="number" min="1" max="100" value={newLevel} onChange={e=>setNewLevel(e.target.value)}/></label><label>Rang Prime<select value={newPrime} onChange={e=>setNewPrime(e.target.value)}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Prime {n}</option>)}</select></label><label>Prix (FCFA)<input required type="number" min="1" value={newPrice} onChange={e=>setNewPrice(e.target.value)} placeholder="Ex : 35000"/></label><label>Pays<select value={country} onChange={e=>setCountry(e.target.value)}><option>Cameroun</option><option>Côte d’Ivoire</option><option>Sénégal</option><option>Gabon</option><option>Bénin</option><option>Togo</option><option>Autre</option></select></label><label className="full">Description<textarea value={newDescription} onChange={e=>setNewDescription(e.target.value)} placeholder="Décris les skins, armes évolutives, bundles, niveau..."/></label><div className="form-note full">Ton annonce sera visible dans le marché de cette démonstration sur cet appareil.</div><button className="primary-btn full" type="submit">＋ Publier mon annonce</button></form></section>}

      {tab === 'requests' && <section className="content-section"><div className="section-heading"><div><span className="eyebrow">ACHETEURS ET VENDEURS</span><h2>Demandes de comptes</h2><p>Publie le compte que tu recherches ou réponds aux demandes.</p></div><button className="primary-btn" onClick={()=>document.getElementById('request-form')?.scrollIntoView({behavior:'smooth'})}>＋ Publier ma demande</button></div><form id="request-form" className="panel request-form" onSubmit={addRequest}><h3>Quelle compte recherches-tu ?</h3><div className="form-grid"><label>Prime souhaité<select value={reqPrime} onChange={e=>setReqPrime(e.target.value)}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Prime {n}</option>)}</select></label><label>Budget maximum (FCFA)<input required type="number" min="1" value={reqBudget} onChange={e=>setReqBudget(e.target.value)} placeholder="Ex : 40000"/></label><label>Pays<select value={reqCountry} onChange={e=>setReqCountry(e.target.value)}><option>Cameroun</option><option>Côte d’Ivoire</option><option>Sénégal</option><option>Gabon</option><option>Bénin</option><option>Togo</option><option>Autre</option></select></label><label>Contact (WhatsApp facultatif)<input value={reqContact} onChange={e=>setReqContact(e.target.value)} placeholder="Numéro avec indicatif"/></label><label className="full">Détails de ta recherche<textarea value={reqDetails} onChange={e=>setReqDetails(e.target.value)} placeholder="Skins, armes, bundles ou autres critères..."/></label><button className="primary-btn full">Publier ma demande</button></div></form><div className="section-heading compact"><div><h2>Demandes publiées</h2></div><span className="result-count">{requests.length} demande(s)</span></div><div className="request-list">{requests.map(r=><article className="request-card" key={r.id}><div className="request-rank">P{r.prime}</div><div className="request-info"><h3>Recherche compte Prime {r.prime}</h3><p>{r.details || 'Le demandeur cherche un compte correspondant à son budget.'}</p><small>Par {r.author} · {r.country}</small></div><div className="request-budget"><small>Budget maximum</small><b>{money(r.budget)}</b><button onClick={()=>{setMessageTarget(r.author);setTab('messages')}}>Contacter</button>{r.contact && <a href={whatsappLink(r.contact, 'Bonjour, je réponds à ta demande de compte Free Fire.')} target="_blank" rel="noreferrer">WhatsApp ↗</a>}</div></article>)}</div>{requests.length===0 && <div className="empty small-empty">Aucune demande pour le moment. Sois le premier à publier !</div>}</section>}

      {tab === 'profile' && <section className="content-section narrow"><div className="section-heading"><div><span className="eyebrow">TA BOUTIQUE</span><h2>Profil vendeur</h2><p>Personnalise ta vitrine et tes moyens de paiement.</p></div></div><div className="profile-banner"><div className="profile-big-avatar">FF</div><div><h2>{sellerName}</h2><p>{country} · Vendeur</p></div><span className="verified big-check">✓</span></div><form className="panel form-grid" onSubmit={e=>{e.preventDefault();flash('Profil enregistré sur cet appareil.')}}><h3 className="full">Informations du profil</h3><label className="full">Nom vendeur<input value={sellerName} onChange={e=>setSellerName(e.target.value)} /></label><label>Pays<select value={country} onChange={e=>setCountry(e.target.value)}><option>Cameroun</option><option>Côte d’Ivoire</option><option>Sénégal</option><option>Gabon</option><option>Bénin</option><option>Togo</option><option>Autre</option></select></label><label>WhatsApp vendeur<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Ex : 2376XXXXXXXX"/></label><label className="full">Présentation<textarea value={bio} onChange={e=>setBio(e.target.value)}/></label><h3 className="full">Moyens de paiement acceptés</h3><div className="payment-options full">{['Orange Money','MTN Mobile Money','Wave'].map(p=><label key={p} className="check-option"><input type="checkbox" checked={payments.includes(p)} onChange={()=>togglePayment(p)}/>{p}</label>)}</div><label className="full">Numéro de paiement<input value={paymentNumber} onChange={e=>setPaymentNumber(e.target.value)} placeholder="Numéro auquel envoyer le paiement"/></label><button className="primary-btn full">Enregistrer mon profil</button></form><div className="panel safety-note"><b>🔐 Conseil sécurité</b><p>Ne communique jamais ton mot de passe. Vérifie le paiement reçu avant de transférer un compte. La plateforme ne collecte pas les paiements dans cette version.</p></div>{phone && <a className="whatsapp-main" href={whatsappLink(phone,'Bonjour, je souhaite acheter un compte Free Fire.')} target="_blank" rel="noreferrer">Contacter ma boutique sur WhatsApp ↗</a>}</section>}

      {tab === 'messages' && <section className="content-section narrow"><div className="section-heading"><div><span className="eyebrow">ÉCHANGE DIRECT</span><h2>Messages</h2><p>Écris au vendeur ou à la personne qui recherche un compte.</p></div></div><form className="panel message-compose" onSubmit={sendMessage}><label>Destinataire<input value={messageTarget} onChange={e=>setMessageTarget(e.target.value)} placeholder="Nom du vendeur"/></label><label>Ton message<textarea value={messageText} onChange={e=>setMessageText(e.target.value)} placeholder="Bonjour, ton compte est-il toujours disponible ?"/></label><button className="primary-btn">Envoyer le message</button></form><div className="message-history"><h3>Historique local</h3>{messages.map(m=><article className="message-item" key={m.id}><div className="seller-avatar">✉</div><div><b>À : {m.seller}</b><p>{m.text}</p><small>{m.time}</small></div></article>)}{messages.length===0 && <div className="empty small-empty">Tes messages apparaîtront ici.</div>}</div></section>}

      <section className="notification-strip"><div><span className="notification-icon">🔔</span><div><b>Reste informé des nouvelles demandes</b><p>Autorise les notifications sur cet appareil pour recevoir les alertes prises en charge par ton navigateur.</p></div></div><button className="secondary-btn" onClick={async()=>{if(!('Notification' in window)){setPushState('Non pris en charge par ce navigateur');return}const result=await Notification.requestPermission();setPushState(result==='granted'?'Autorisation accordée sur cet appareil':result==='denied'?'Notifications refusées':'Autorisation en attente')}}>Activer les notifications</button><small>{pushState}</small></section>
    </main>
    <footer><div className="brand"><span className="brand-mark">FF</span><span>FF MARKETING <b>AFRICA</b><small>LA PLACE DE MARCHÉ GAMING</small></span></div><p>© 2026 FF Marketing Africa. Jouez, échangez, évoluez.</p><span>Une communauté de gamers africains.</span></footer>
  </div>
}