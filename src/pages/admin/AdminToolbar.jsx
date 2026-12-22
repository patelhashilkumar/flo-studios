import { IconBriefcase, IconGrid, IconTable } from './AdminIcons'

const TABS = [
  { id: 'all', label: 'All Inquiries', count: 'total' },
  { id: 'message', label: 'Client Messages', count: 'messages' },
  { id: 'job', label: 'Job Applications', count: 'applications' },
  { id: 'starred', label: 'Starred', count: 'starred' },
  { id: 'cms', label: 'Manage Jobs', count: 'jobs' },
]

export default function AdminToolbar({
  counts,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  viewMode,
  setViewMode,
}) {
  return (
    <section className="admin-controls">
      <div className="admin-tabs" role="tablist">
        {TABS.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`admin-tab ${id === 'cms' ? 'admin-tab--cms' : ''} ${activeTab === id ? 'admin-tab--active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            {id === 'cms' && <IconBriefcase />}
            <span>{label}</span> <span className="admin-tab__count">{counts[count]}</span>
          </button>
        ))}
      </div>

      {activeTab !== 'cms' && (
        <div className="admin-filters">
          <div className="admin-search-wrap">
            <input
              type="text"
              placeholder="Search by name, email, service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="admin-search-clear"
                title="Clear search"
                aria-label="Clear search"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-status-select"
          >
            <option value="all">All Workflow Statuses</option>
            <option value="new">New / Unread</option>
            {activeTab !== 'job' && (
              <>
                <option value="reviewed">Reviewed (Inquiries)</option>
                <option value="contacted">Contacted (Inquiries)</option>
              </>
            )}
            {activeTab !== 'message' && (
              <>
                <option value="reviewing">Reviewing (Candidates)</option>
                <option value="interviewing">Interviewing (Candidates)</option>
                <option value="offer">Offer (Candidates)</option>
                <option value="rejected">Rejected (Candidates)</option>
              </>
            )}
            <option value="archived">Archived</option>
          </select>

          <div className="admin-view-toggle" role="group" aria-label="View format">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`admin-view-toggle__btn ${viewMode === 'cards' ? 'admin-view-toggle__btn--active' : ''}`}
              title="Detailed cards view"
              aria-pressed={viewMode === 'cards'}
            >
              <IconGrid />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`admin-view-toggle__btn ${viewMode === 'table' ? 'admin-view-toggle__btn--active' : ''}`}
              title="Dense table view"
              aria-pressed={viewMode === 'table'}
            >
              <IconTable />
              <span>Table</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
