import { useEffect, useMemo, useRef, useState } from 'react'
import {
  APPLICATION_STATUSES,
  createApplication,
  filterApplications,
  getDashboardStats,
  loadApplications,
  saveApplications,
} from './applications.js'
import './App.css'

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'saved', label: 'Para me candidatar' },
  { id: 'applied', label: 'Enviadas' },
  { id: 'interview', label: 'Entrevistas' },
  { id: 'offer', label: 'Ofertas' },
  { id: 'closed', label: 'Encerradas' },
]

const EMPTY_FORM = {
  title: '',
  company: '',
  status: 'saved',
  appliedAt: '',
  url: '',
  notes: '',
}

function getInitialState() {
  try {
    return {
      applications: loadApplications(),
      persistenceMessage: 'Salvo automaticamente neste navegador',
      canPersist: true,
    }
  } catch (error) {
    return {
      applications: [],
      persistenceMessage:
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar os dados deste navegador.',
      canPersist: false,
    }
  }
}

function Icon({ name }) {
  const shapes = {
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    plus: <path d="M12 5v14m-7-7h14" />,
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    message: (
      <>
        <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" />
        <path d="M8 11h8M8 14h5" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="8" r="5" />
        <path d="m8.5 12-1 9 4.5-2.5 4.5 2.5-1-9" />
      </>
    ),
    external: (
      <>
        <path d="M14 4h6v6M20 4l-9 9" />
        <path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    sparkle: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {shapes[name]}
    </svg>
  )
}

function formatDate(value) {
  if (!value) return ''

  const date = new Date(value.includes('T') ? value : `${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function StatCard({ icon, label, value, tone }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-topline">
        <span className="stat-icon">
          <Icon name={icon} />
        </span>
        <span className="stat-label">{label}</span>
      </div>
      <strong className="stat-value">{value}</strong>
    </article>
  )
}

function ApplicationCard({ application, onEdit, onDelete }) {
  const statusLabel =
    APPLICATION_STATUSES.find((status) => status.id === application.status)
      ?.label ?? 'Status desconhecido'
  const dateLabel = application.appliedAt
    ? `Candidatura em ${formatDate(application.appliedAt)}`
    : `Adicionada em ${formatDate(application.createdAt)}`

  return (
    <article className="application-card">
      <div className="company-mark" aria-hidden="true">
        {application.company.trim().charAt(0).toLocaleUpperCase('pt-BR')}
      </div>
      <div className="application-main">
        <div className="application-heading">
          <div>
            <h3>{application.title}</h3>
            <p className="company-name">{application.company}</p>
          </div>
          <span className={`status-pill status-${application.status}`}>
            {statusLabel}
          </span>
        </div>
        <div className="application-meta">
          <span>
            <Icon name="clock" />
            {dateLabel}
          </span>
          {application.url && (
            <a href={application.url} target="_blank" rel="noreferrer">
              Ver vaga
              <Icon name="external" />
            </a>
          )}
        </div>
        {application.notes && (
          <p className="application-notes">{application.notes}</p>
        )}
      </div>
      <div className="application-actions">
        <button
          aria-label={`Editar ${application.title} na ${application.company}`}
          className="icon-button"
          onClick={() => onEdit(application)}
          type="button"
        >
          <Icon name="edit" />
        </button>
        <button
          aria-label={`Excluir ${application.title} na ${application.company}`}
          className="icon-button danger-action"
          onClick={() => onDelete(application)}
          type="button"
        >
          <Icon name="trash" />
        </button>
      </div>
    </article>
  )
}

function App() {
  const [initialState] = useState(getInitialState)
  const [applications, setApplications] = useState(initialState.applications)
  const [persistenceMessage, setPersistenceMessage] = useState(
    initialState.persistenceMessage,
  )
  const [canPersist, setCanPersist] = useState(initialState.canPersist)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isFormOpen && !dialog.open) dialog.showModal()
    if (!isFormOpen && dialog.open) dialog.close()
  }, [isFormOpen])

  const visibleApplications = useMemo(
    () =>
      filterApplications(applications, search, activeFilter).sort(
        (first, second) =>
          new Date(second.updatedAt).getTime() -
          new Date(first.updatedAt).getTime(),
      ),
    [applications, search, activeFilter],
  )
  const stats = getDashboardStats(applications)
  const editingApplication = applications.find(
    (application) => application.id === editingId,
  )

  function updateApplications(nextApplications) {
    setApplications(nextApplications)

    if (!canPersist) return

    try {
      saveApplications(nextApplications)
      setPersistenceMessage('Salvo automaticamente neste navegador')
    } catch (error) {
      setCanPersist(false)
      setPersistenceMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar neste navegador.',
      )
    }
  }

  function openCreateForm() {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    setFormError('')
    setIsFormOpen(true)
  }

  function openEditForm(application) {
    setEditingId(application.id)
    setForm({
      title: application.title,
      company: application.company,
      status: application.status,
      appliedAt: application.appliedAt,
      url: application.url,
      notes: application.notes,
    })
    setFormError('')
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setFormError('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    try {
      const application = createApplication(form, {
        id: editingApplication?.id,
        createdAt: editingApplication?.createdAt,
      })

      if (editingApplication) {
        updateApplications(
          applications.map((item) =>
            item.id === editingApplication.id ? application : item,
          ),
        )
      } else {
        updateApplications([application, ...applications])
      }

      closeForm()
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Confira os dados e tente novamente.',
      )
    }
  }

  function handleDelete(application) {
    const confirmed = window.confirm(
      `Excluir a vaga de ${application.title} na ${application.company}?`,
    )
    if (!confirmed) return

    updateApplications(
      applications.filter((item) => item.id !== application.id),
    )
  }

  function handleDialogClick(event) {
    if (event.target === dialogRef.current) closeForm()
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a aria-label="Trilha de Vagas, início" className="brand" href="#">
          <span className="brand-mark">
            <Icon name="briefcase" />
          </span>
          <span>
            trilha<span className="brand-accent"> de vagas</span>
          </span>
        </a>
        <div
          aria-live="polite"
          className={`save-indicator ${canPersist ? '' : 'save-warning'}`}
        >
          <span className="save-dot" />
          {persistenceMessage}
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span />
            SUA BUSCA, COM MAIS CLAREZA
          </p>
          <h1>
            O próximo passo
            <br />
            da sua carreira <span>começa aqui.</span>
          </h1>
          <p className="hero-description">
            Organize oportunidades, acompanhe processos seletivos e mantenha
            cada detalhe importante ao seu alcance.
          </p>
          <button className="primary-button" onClick={openCreateForm} type="button">
            <Icon name="plus" />
            Adicionar vaga
          </button>
        </div>
        <aside className="hero-note">
          <span className="note-icon">
            <Icon name="sparkle" />
          </span>
          <p>
            Um passo de cada vez.
            <strong> Você está construindo seu caminho.</strong>
          </p>
          <div aria-hidden="true" className="note-decoration">
            <span />
            <span />
            <span />
          </div>
        </aside>
      </section>

      <section aria-label="Resumo das candidaturas" className="stats-grid">
        <StatCard
          icon="briefcase"
          label="Vagas salvas"
          tone="violet"
          value={stats.saved}
        />
        <StatCard
          icon="clock"
          label="Processos ativos"
          tone="blue"
          value={stats.active}
        />
        <StatCard
          icon="message"
          label="Entrevistas"
          tone="peach"
          value={stats.interviews}
        />
        <StatCard
          icon="award"
          label="Ofertas"
          tone="green"
          value={stats.offers}
        />
      </section>

      <section aria-labelledby="applications-title" className="list-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SEU PAINEL</p>
            <h2 id="applications-title">Suas oportunidades</h2>
            <p className="section-description">
              {applications.length === 1
                ? '1 oportunidade acompanhada'
                : `${applications.length} oportunidades acompanhadas`}
            </p>
          </div>
          <button
            className="secondary-button"
            onClick={openCreateForm}
            type="button"
          >
            <Icon name="plus" />
            Nova vaga
          </button>
        </div>

        <div className="list-toolbar">
          <label className="search-field">
            <Icon name="search" />
            <span className="visually-hidden">Buscar vagas</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por cargo ou empresa..."
              type="search"
              value={search}
            />
          </label>
          <div aria-label="Filtrar por status" className="filter-list">
            {FILTERS.map((filter) => (
              <button
                aria-pressed={activeFilter === filter.id}
                className={`filter-button ${
                  activeFilter === filter.id ? 'filter-active' : ''
                }`}
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                type="button"
              >
                {filter.label}
                {filter.id === 'all' && (
                  <span className="filter-count">{applications.length}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {visibleApplications.length > 0 ? (
          <div className="application-list">
            {visibleApplications.map((application) => (
              <ApplicationCard
                application={application}
                key={application.id}
                onDelete={handleDelete}
                onEdit={openEditForm}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name={search || activeFilter !== 'all' ? 'search' : 'briefcase'} />
            </span>
            <h3>
              {applications.length === 0
                ? 'Sua jornada começa com uma vaga.'
                : 'Nenhuma oportunidade encontrada.'}
            </h3>
            <p>
              {applications.length === 0
                ? 'Salve uma oportunidade para acompanhar o processo seletivo em um só lugar.'
                : 'Tente outra busca ou escolha um filtro diferente.'}
            </p>
            {applications.length === 0 && (
              <button
                className="secondary-button"
                onClick={openCreateForm}
                type="button"
              >
                <Icon name="plus" />
                Adicionar primeira vaga
              </button>
            )}
          </div>
        )}
      </section>

      <footer className="footer">
        <span>Feito para deixar sua busca um pouco mais leve.</span>
        <span>Seus dados ficam no seu navegador.</span>
      </footer>

      <dialog
        aria-labelledby="form-title"
        className="application-dialog"
        onCancel={(event) => {
          event.preventDefault()
          closeForm()
        }}
        onClick={handleDialogClick}
        ref={dialogRef}
      >
        <form className="application-form" onSubmit={handleSubmit}>
          <div className="dialog-heading">
            <div>
              <p className="eyebrow">{editingApplication ? 'ATUALIZE' : 'NOVA OPORTUNIDADE'}</p>
              <h2 id="form-title">
                {editingApplication ? 'Editar vaga' : 'Adicionar vaga'}
              </h2>
            </div>
            <button
              aria-label="Fechar formulário"
              className="icon-button"
              onClick={closeForm}
              type="button"
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Cargo *</span>
              <input
                autoFocus
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
                placeholder="Ex.: Desenvolvedora Frontend"
                required
                value={form.title}
              />
            </label>
            <label className="form-field">
              <span>Empresa *</span>
              <input
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    company: event.target.value,
                  }))
                }
                placeholder="Ex.: Empresa"
                required
                value={form.company}
              />
            </label>
            <label className="form-field">
              <span>Status</span>
              <select
                onChange={(event) =>
                  setForm((current) => ({ ...current, status: event.target.value }))
                }
                value={form.status}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status.id} value={status.id}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Data da candidatura</span>
              <input
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    appliedAt: event.target.value,
                  }))
                }
                type="date"
                value={form.appliedAt}
              />
            </label>
            <label className="form-field form-full">
              <span>Link da vaga</span>
              <input
                onChange={(event) =>
                  setForm((current) => ({ ...current, url: event.target.value }))
                }
                placeholder="https://..."
                type="url"
                value={form.url}
              />
            </label>
            <label className="form-field form-full">
              <span>Anotações</span>
              <textarea
                maxLength={500}
                onChange={(event) =>
                  setForm((current) => ({ ...current, notes: event.target.value }))
                }
                placeholder="Contato, próximos passos ou detalhes importantes..."
                rows="3"
                value={form.notes}
              />
            </label>
          </div>

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="dialog-actions">
            <button
              className="text-button"
              onClick={closeForm}
              type="button"
            >
              Cancelar
            </button>
            <button className="primary-button" type="submit">
              {editingApplication ? 'Salvar alterações' : 'Salvar vaga'}
            </button>
          </div>
        </form>
      </dialog>
    </main>
  )
}

export default App
