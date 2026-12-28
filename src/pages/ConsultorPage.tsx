import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { OfficialSources } from '../components/OfficialSources'
import { createAdvisor, QUICK_PROMPTS, type AdvisorReply } from '../lib/advisor'
import { cashSummary } from '../lib/cash'
import { askEmdia, FAQ_TOPICS, FAQ_VERIFIED_DATE, searchFaq } from '../lib/faq'
import { formatBRL, formatPercent, parseBRL } from '../lib/money'
import { BUSINESS_CATEGORIES, sectorGuide } from '../lib/sectors'
import { bestSupplierId, MAX_SUPPLIERS, supplierSearchLinks } from '../lib/suppliers'
import type { BusinessCategory, FaqItem } from '../lib/types'
import { useAppState } from '../state/AppState'

const advisor = createAdvisor()

type ChatItem = {
  id: string
  role: 'user' | 'bot'
  text: string
  reply?: AdvisorReply
}

export function ConsultorPage() {
  const {
    store,
    saveBusinessCategory,
    saveCity,
    addSupplier,
    deleteSupplier,
  } = useAppState()
  const [cityDraft, setCityDraft] = useState<string | null>(null)
  const cityValue = cityDraft ?? store.city
  const [input, setInput] = useState('')
  const [chat, setChat] = useState<ChatItem[]>([])
  const [productQuery, setProductQuery] = useState('')
  const [supplierDraft, setSupplierDraft] = useState({
    name: '',
    contact: '',
    unitPrice: '',
    minOrder: '',
    deliveryDays: '',
    notes: '',
  })
  const [faqQuery, setFaqQuery] = useState('')
  const [topic, setTopic] = useState<(typeof FAQ_TOPICS)[number]>('Todos')
  const [openId, setOpenId] = useState<string | null>(null)

  const guide = sectorGuide(store.businessCategory)
  const summary = cashSummary(store.entries, store.expenses)
  const margin = summary.gross > 0 ? (summary.profit / summary.gross) * 100 : 0
  const links = supplierSearchLinks(store.city, productQuery || guide?.supplierQuery || '')
  const bestId = bestSupplierId(store.suppliers)
  const faq = useMemo(() => searchFaq(faqQuery, topic), [faqQuery, topic])
  const askedFaq = useMemo(() => askEmdia(input), [input])

  function ask(message: string) {
    const trimmed = message.trim()
    if (!trimmed) return
    const reply = advisor.reply(trimmed, { store })
    setChat((current) => [
      ...current,
      { id: crypto.randomUUID(), role: 'user', text: trimmed },
      { id: crypto.randomUUID(), role: 'bot', text: reply.text, reply },
    ])
    setInput('')
  }

  function saveSupplier() {
    const unitPrice = parseBRL(supplierDraft.unitPrice)
    const minOrder = parseBRL(supplierDraft.minOrder || '0')
    const deliveryDays = Number(supplierDraft.deliveryDays.replace(',', '.'))
    if (!supplierDraft.name.trim() || unitPrice === null || minOrder === null || !Number.isFinite(deliveryDays)) {
      window.alert('Preencha nome, preço unitário, pedido mínimo e prazo em dias.')
      return
    }
    addSupplier({
      name: supplierDraft.name.trim(),
      contact: supplierDraft.contact.trim(),
      unitPrice,
      minOrder,
      deliveryDays,
      notes: supplierDraft.notes.trim(),
    })
    setSupplierDraft({ name: '', contact: '', unitPrice: '', minOrder: '', deliveryDays: '', notes: '' })
  }

  return (
    <>
      <section className="hero">
        <p className="badge">Consultor EmDia</p>
        <h1 className="page-title">Guia do ramo, preço e fornecedor.</h1>
        <p className="lede">
          Pergunte como no balcão. O consultor olha o seu perfil, a cidade e o Caixa. Tudo fica neste aparelho.
        </p>
      </section>

      <section className="card">
        <h2>Categoria do comércio</h2>
        <p className="muted">O ramo fica salvo e monta o guia de impostos de 2027.</p>
        <div className="choice-grid">
          {BUSINESS_CATEGORIES.map((item) => (
            <button
              key={item.id}
              className="choice"
              type="button"
              aria-pressed={store.businessCategory === item.id}
              onClick={() => saveBusinessCategory(item.id as BusinessCategory)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="cidade">Cidade / região</label>
          <input
            id="cidade"
            value={cityValue}
            placeholder="Ex.: Campinas/SP"
            onChange={(event) => setCityDraft(event.target.value)}
            onBlur={() => {
              if (cityValue.trim() !== store.city) saveCity(cityValue)
              setCityDraft(null)
            }}
          />
        </div>
      </section>

      {guide ? (
        <section className="card">
          <p className="badge">Guia Fiscal 2027 do Ramo</p>
          <h2>{guide.label}</h2>
          <p className="lede">{guide.dasSummary}</p>
          <div className="stat-grid">
            <div className="stat">
              <span>Margem bruta de referência</span>
              <strong>{guide.margin.gross}</strong>
            </div>
            <div className="stat profit">
              <span>Margem líquida saudável</span>
              <strong>{guide.margin.net}</strong>
            </div>
            <div className="stat">
              <span>Seu lucro no Caixa</span>
              <strong className="money">{formatBRL(summary.profit)}</strong>
            </div>
            <div className="stat">
              <span>Sua margem atual</span>
              <strong>{formatPercent(margin)}</strong>
            </div>
          </div>
          <p className="muted">{guide.margin.note}</p>
          <div>
            <h3>CNAE (código da atividade)</h3>
            <ul className="steps">
              {guide.cnaes.map((cnae) => (
                <li key={cnae.code}>
                  {cnae.code} · {cnae.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>O que muda em 2027</h3>
            <ul className="steps">
              {guide.reformHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Nota fiscal</h3>
            <ul className="steps">
              {guide.invoiceRules.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <p className="banner">Escolha o ramo para abrir o guia fiscal 2027 da sua atividade.</p>
      )}

      <section className="card">
        <h2>Consultor EmDia</h2>
        <p className="muted">
          O consultor funciona neste aparelho, sem internet paga. Ele lê o seu perfil, o ramo, a cidade e o Caixa.
        </p>
        <div className="chip-wrap">
          {QUICK_PROMPTS.map((prompt) => (
            <button key={prompt} className="chip-btn" type="button" onClick={() => ask(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
        <div className="chat-log" aria-live="polite">
          {chat.length === 0 ? (
            <p className="empty">Toque num atalho ou escreva como falaria no balcão.</p>
          ) : (
            chat.map((item) => (
              <article key={item.id} className={item.role === 'user' ? 'bubble user' : 'bubble bot'}>
                {item.reply ? <strong>{item.reply.title}</strong> : null}
                <p>{item.text}</p>
                {item.reply ? (
                  <>
                    <ol className="steps">
                      {item.reply.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <div className="chip-wrap">
                      {item.reply.actions.map((action) =>
                        action.to ? (
                          <Link key={action.label} className="chip-btn" to={action.to}>
                            {action.label}
                          </Link>
                        ) : null,
                      )}
                    </div>
                    {item.reply.sources ? <OfficialSources sources={item.reply.sources} /> : null}
                  </>
                ) : null}
              </article>
            ))
          )}
        </div>
        <div className="chat-compose">
          <input
            className="search-input"
            value={input}
            placeholder="Ex.: como acho atacado de arroz?"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') ask(input)
            }}
          />
          <button className="btn btn-primary" type="button" onClick={() => ask(input)}>
            Enviar
          </button>
        </div>
      </section>

      <section className="card" id="fornecedores">
        <h2>Buscador e comparador de fornecedores</h2>
        <div className="field">
          <label htmlFor="produto-busca">Produto ou categoria</label>
          <input
            id="produto-busca"
            value={productQuery}
            placeholder={guide?.supplierQuery ?? 'Ex.: arroz, embalagem, peça'}
            onChange={(event) => setProductQuery(event.target.value)}
          />
        </div>
        <div className="chip-wrap">
          <a className="chip-btn" href={links.maps} target="_blank" rel="noreferrer">
            Google Maps
          </a>
          <a className="chip-btn" href={links.google} target="_blank" rel="noreferrer">
            Fornecedores CNPJ
          </a>
          <a className="chip-btn" href={links.sebrae} target="_blank" rel="noreferrer">
            Sebrae
          </a>
        </div>
        <p className="muted">Os links abrem a busca da sua cidade. O comparador abaixo fica salvo neste aparelho, até {MAX_SUPPLIERS} fornecedores.</p>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="forn-nome">Nome</label>
            <input id="forn-nome" value={supplierDraft.name} onChange={(event) => setSupplierDraft({ ...supplierDraft, name: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="forn-contato">WhatsApp / contato</label>
            <input id="forn-contato" value={supplierDraft.contact} onChange={(event) => setSupplierDraft({ ...supplierDraft, contact: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="forn-preco">Preço unitário</label>
            <input id="forn-preco" inputMode="decimal" value={supplierDraft.unitPrice} onChange={(event) => setSupplierDraft({ ...supplierDraft, unitPrice: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="forn-minimo">Pedido mínimo</label>
            <input id="forn-minimo" inputMode="decimal" value={supplierDraft.minOrder} onChange={(event) => setSupplierDraft({ ...supplierDraft, minOrder: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="forn-prazo">Prazo de entrega (dias)</label>
            <input id="forn-prazo" inputMode="numeric" value={supplierDraft.deliveryDays} onChange={(event) => setSupplierDraft({ ...supplierDraft, deliveryDays: event.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="forn-notas">Notas</label>
            <input id="forn-notas" value={supplierDraft.notes} onChange={(event) => setSupplierDraft({ ...supplierDraft, notes: event.target.value })} />
          </div>
        </div>
        <button className="btn btn-primary" type="button" onClick={saveSupplier} disabled={store.suppliers.length >= MAX_SUPPLIERS}>
          Salvar fornecedor
        </button>
        {store.suppliers.length === 0 ? <p className="empty">Nenhum fornecedor salvo ainda.</p> : null}
        <div className="entry-list">
          {store.suppliers.map((supplier) => (
            <article key={supplier.id} className={supplier.id === bestId ? 'entry best-supplier' : 'entry'}>
              <div className="entry-top">
                <div>
                  <strong>{supplier.name}</strong>
                  <p className="muted">
                    {supplier.contact || 'Sem contato'} · mínimo {formatBRL(supplier.minOrder)} · {supplier.deliveryDays} dia{supplier.deliveryDays === 1 ? '' : 's'}
                  </p>
                </div>
                <strong className="money">{formatBRL(supplier.unitPrice)}</strong>
              </div>
              {supplier.id === bestId ? <span className="pill">Melhor custo-benefício</span> : null}
              {supplier.notes ? <p className="muted">{supplier.notes}</p> : null}
              <button className="btn btn-ghost" type="button" onClick={() => deleteSupplier(supplier.id)}>
                Remover
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Base de perguntas 2027</h2>
        <p className="muted fontes-note">
          Todas as respostas citam a norma ou portal oficial do governo · conferido em {FAQ_VERIFIED_DATE}
        </p>
        <input
          className="search-input"
          value={faqQuery}
          onChange={(event) => setFaqQuery(event.target.value)}
          placeholder="Buscar por limite, DAS, contador..."
        />
        <div className="filter-row">
          {FAQ_TOPICS.map((item) => (
            <button key={item} className="chip-btn" type="button" aria-pressed={topic === item} onClick={() => setTopic(item)}>
              {item}
            </button>
          ))}
        </div>
        {askedFaq.length > 0 && input.trim() ? (
          <div className="faq-list">
            {askedFaq.map((item) => (
              <FaqCard key={`ask-${item.id}`} item={item} open={openId === item.id} onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))} />
            ))}
          </div>
        ) : null}
        <div className="faq-list">
          {faq.map((item) => (
            <FaqCard key={item.id} item={item} open={openId === item.id} onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))} />
          ))}
        </div>
      </section>
    </>
  )
}

function FaqCard({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  return (
    <article className="faq-item">
      <button className="choice" type="button" aria-expanded={open} onClick={onToggle}>
        {item.question}
      </button>
      {open ? (
        <>
          <p className="badge">{item.topic}</p>
          <p className="lede">{item.answer}</p>
          <ol className="steps">
            {item.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <OfficialSources sources={item.sources} />
        </>
      ) : null}
    </article>
  )
}
