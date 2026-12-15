
import { useCallback, useEffect, useRef, useState } from 'react'
import ApplicationDetailsDialog from './ApplicationDetailsDialog.jsx'
import FollowUpsDialog from './FollowUpsDialog.jsx'


const statusLabels = {
  SAVED: 'Saved',
  APPLIED: 'Applied',
  POTENTIAL_OPPORTUNITY: 'Potential opportunity',
  ONLINE_ASSESSMENT: 'Assessment',
  INTERVIEW: 'Interview',
  HR_ROUND: 'HR round',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}
const appliedDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function ApplicationFields({ application }) {
  return (
    <>
      <label>
        Company name
        <input
          name="companyName"
          defaultValue={application?.companyName ?? ''}
          required
          maxLength={120}
        />
      </label>
      <label>
        Job title
        <input name="jobTitle" defaultValue={application?.jobTitle ?? ''} maxLength={120} />
      </label>
      <label>
        Job URL
        <input name="jobUrl" type="url" defaultValue={application?.jobUrl ?? ''} />
      </label>
      <label>
        Status
        <select name="status" defaultValue={application?.status ?? 'SAVED'}>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Applied date
        <input
          name="appliedAt"
          type="date"
          defaultValue={application?.appliedAt?.slice(0, 10) ?? ''}
        />
      </label>
      <label>
        Job description
        <textarea name="jobDescription" rows={3} defaultValue={application?.jobDescription ?? ''} />
      </label>
      <label>
        Notes
        <textarea name="notes" rows={3} defaultValue={application?.notes ?? ''} />
      </label>
    </>
  )
}


export default function App() {
  const [applications, setApplications] = useState([])
  const [message, setMessage] = useState('Loading...')
  const [isSaving, setIsSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showFollowUps, setShowFollowUps] = useState(false)

  const [notice, setNotice] = useState(null)

function showNotice(text) {
  setNotice({ text, id: Date.now() })
}


useEffect(() => {
  if (!notice) return

  const timer = setTimeout(() => setNotice(null), 2500)
  return () => clearTimeout(timer)
}, [notice])
 
 
  const loadApplications = useCallback(async (signal) => {
  try {
    const response = await fetch('/api/applications', { signal })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const { data } = await response.json()
    setApplications(data.applications)
    setMessage(data.applications.length === 0 ? 'No applications yet.' : '')
  } catch (error) {
    if (signal?.aborted) return
    setMessage(`Could not load applications (${error.message}).`)
  }
}, [])

useEffect(() => {
  const controller = new AbortController()
  loadApplications(controller.signal)
  return () => controller.abort()
}, [loadApplications])

const [detailsApplication, setDetailsApplication] = useState(null)

function openApplicationDetails(application) {
  setDetailsApplication(application)
}

const deleteDialogRef = useRef(null)
const [pendingDelete, setPendingDelete] = useState(null)

function openDeleteDialog(application) {
  setPendingDelete(application)
  deleteDialogRef.current.showModal()
}

const applicationDialogRef = useRef(null)
const [formError, setFormError] = useState('')
const editDialogRef = useRef(null)
const [editingApplication, setEditingApplication] = useState(null)
const [editError, setEditError] = useState('')

useEffect(() => {
  const dialog = editDialogRef.current
  if (editingApplication && !dialog.open) dialog.showModal()
}, [editingApplication])

async function editApplication(event) {
  event.preventDefault()
  if (!editingApplication || isSaving) return

  const changes = {}
  for (const [field, value] of new FormData(event.currentTarget)) {
    const originalValue = field === 'appliedAt'
      ? editingApplication.appliedAt?.slice(0, 10)
      : editingApplication[field]

    if (value === (originalValue ?? '')) continue

    if (field === 'appliedAt') {
      changes[field] = value ? `${value}T00:00:00.000Z` : null
    } else if (field === 'companyName' || field === 'status') {
      changes[field] = value
    } else {
      changes[field] = value.trim() || null
    }
  }

  if (Object.keys(changes).length === 0) {
    editDialogRef.current.close()
    return
  }

  setIsSaving(true)
  setEditError('')

  try {
    const response = await fetch(`/api/applications/${editingApplication.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    })

    if (!response.ok) {
      const result = await response.json().catch(() => null)
      const detail = result?.error?.details?.[0]?.message ?? result?.error?.message
      throw new Error(detail ?? `HTTP ${response.status}`)
    }

    const { data } = await response.json()
    setApplications((current) => current.map((application) =>
      application.id === data.application.id ? data.application : application
    ))
    editDialogRef.current.close()
    showNotice('Application updated.')
  } catch (error) {
    setEditError(`Could not save changes. ${error.message}`)
  } finally {
    setIsSaving(false)
  }
}

async function createApplication(event) {
  event.preventDefault()

  const form = event.currentTarget
  const fields = new FormData(form)
  const appliedDate = fields.get('appliedAt')
  setIsSaving(true)
  setMessage('Saving…')

  try {
    const response = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: fields.get('companyName'),
        jobTitle: fields.get('jobTitle'),
        jobUrl: fields.get('jobUrl').trim() || null,
        status: fields.get('status'),
        appliedAt: appliedDate ? `${appliedDate}T00:00:00.000Z` : null,
        jobDescription: fields.get('jobDescription').trim() || null,
        notes: fields.get('notes').trim() || null,
      }),
    })
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    applicationDialogRef.current.close()
    await loadApplications()
    showNotice('Application saved.')
  } catch (error) {
    setMessage(`Could not save application.`)
  } finally {
    setIsSaving(false)
  }
}
async function updateStatus(applicationId, status) {
  
  setIsSaving(true)
  setMessage('Saving status…')

  try {
    const response = await fetch(`/api/applications/${applicationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const { data } = await response.json()
    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId ? data.application : application
      )
    )
    setMessage('')  
    showNotice('Status updated.')
  } catch (error) {
    setMessage(`Could not update status (${error.message}).`)
  } finally {
    setIsSaving(false)
  }
}

async function deleteApplication(application) {
  

  setIsSaving(true)
  setMessage('Deleting application…')

  try {
    const response = await fetch(`/api/applications/${application.id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    setApplications((current) =>
      current.filter((item) => item.id !== application.id)
    )
    setMessage('')  
    showNotice('Application deleted.')
  } catch (error) {
    setMessage(`Could not delete application (${error.message}).`)
  } finally {
    setIsSaving(false)
  }
}

//Work out which rows to display---filter
const query = searchTerm.trim().toLowerCase()

const visibleApplications = applications.filter((application) => {
  const matchesSearch =
    application.companyName.toLowerCase().includes(query) ||
    (application.jobTitle ?? '').toLowerCase().includes(query)

  const matchesStatus =
    statusFilter === '' || application.status === statusFilter

  return matchesSearch && matchesStatus
})

  return (
    // <main>
    //   <form onSubmit={createApplication}>
    //     <label>
    //       Company name
    //       <input name="companyName" required maxLength={120} />
    //     </label>

    //     <label>
    //       Job title
    //       <input name="jobTitle" required maxLength={120} />
    //     </label>

    //     <button type="submit" disabled={isSaving}>
    //       Add application
    //     </button>
    //   </form>
      
    //   <h1>Job applications</h1>
    //   <button
    //     type="button"
    //     onClick={() => {
    //       setMessage('Loading…')
    //       loadApplications()
    //     }}
    //   >
    //     Refresh applications
    //   </button>
    //   <p role="status">{message}</p>

      <main className="applications-page">
        <header className="applications-heading">

          <h1>Job applications</h1>
          <div className="application-actions">
          <button
            type="button"
            onClick={() => {
              setMessage('Loading…')
              loadApplications()
            }}
          >
            Refresh applications
          </button>
          <button type="button" onClick={() => setShowFollowUps(true)}>
            Follow-ups
          </button>
         
          <button
            type="button"
            disabled={isSaving}
            onClick={() => applicationDialogRef.current.showModal()}
          >
            + Add application
          </button>
          </div>
        </header>
          <dialog
            ref={applicationDialogRef}
            className="application-dialog"
            aria-labelledby="application-dialog-title"
            onClose={(event) => {
              event.currentTarget.querySelector('form').reset()
              setFormError('')
            }}
            onCancel={(event) => {
              if (isSaving) event.preventDefault()
            }}
          >
         <h2 id="application-dialog-title">Add application</h2>
        <form className="application-create-form" onSubmit={createApplication}>
          <ApplicationFields />
          <button type="submit" disabled={isSaving}>Add application</button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => applicationDialogRef.current.close()}
          >
            Cancel
          </button>
        </form>
        </dialog>
        <p role="status">{message}</p>
      <div className="application-filters">
        <label>
          Search
          <input
            type="search"
            placeholder="Company or role"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>

        <label>
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">Select Status</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {applications.length > 0 && visibleApplications.length === 0 && (
        <p>No applications match your filters.</p>
      )}
      <div className="applications-table-wrap">
        <table className="applications-table">
          <thead>
            <tr>
              <th scope="col">Company / Role</th>
              <th scope="col">Status</th>
              <th scope="col">Applied date</th>
              <th scope="col">Job link</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleApplications.map((application) => (
              <tr
                key={application.id}
                className="application-row"
                onClick={(event) => {
                  if (!event.target.closest(':disabled')) openApplicationDetails(application)
                }}
              >
                
                  <td>
                    <strong>{application.companyName}</strong>
                    <div className="application-role">
                      {application.jobTitle || 'Not decided'}
                    </div>
                  
                </td>
                
                <td>
                  <span className="application-status" data-status={application.status}>
                    {statusLabels[application.status]}
                  </span>
                </td>
                <td>
                  {application.appliedAt ? (
                    <time dateTime={application.appliedAt.slice(0, 10)}>
                      {appliedDateFormatter.format(new Date(application.appliedAt))}
                    </time>
                  ) : '—'}
                </td>
                <td>
                  {application.jobUrl ? (
                    <a
                      className="application-job-link"
                      href={application.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                    >
                      View job
                    </a>
                  ) : '—'}
                </td>
                <td>
                  <div className="application-actions">
                        <select
                          aria-label={`Status for ${application.companyName}`}
                          value={application.status}
                          disabled={isSaving}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => updateStatus(application.id, event.target.value)}
                        >
                          {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Edit ${application.jobTitle || 'application'} at ${application.companyName}`}
                          title="Edit application"
                          disabled={isSaving}
                          onClick={(event) => {
                            event.stopPropagation()
                            setEditingApplication(application)
                          }}
                        >
                          <span aria-hidden="true">✎</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${application.jobTitle || 'application'} at ${application.companyName}`}
                          title="Delete application"
                          onClick={(event) => {
                            event.stopPropagation()
                            openDeleteDialog(application)
                          }}
                          disabled={isSaving}
                        >
                          <span aria-hidden="true">🗑︎</span>
                        </button>
                        <button
                          type="button"
                          className="application-details-button"
                          aria-label={`View application details for ${application.companyName}`}
                          aria-haspopup="dialog"
                          onClick={(event) => {
                            event.stopPropagation()
                            openApplicationDetails(application)
                          }}
                        >
                          <span aria-hidden="true">›</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div role="status" className="application-notice-region">
            {notice && (
              <p key={notice.id} className="application-notice">{notice.text}</p>
            )}
          </div>
          <dialog
            ref={editDialogRef}
            className="application-dialog"
            aria-labelledby="edit-dialog-title"
            onClose={() => {
              setEditingApplication(null)
              setEditError('')
            }}
            onCancel={(event) => {
              if (isSaving) event.preventDefault()
            }}
          >
            <h2 id="edit-dialog-title">Edit application</h2>
            <form
              key={editingApplication?.id ?? 'closed'}
              className="application-create-form"
              onSubmit={editApplication}
            >
              <ApplicationFields application={editingApplication} />
              <button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" disabled={isSaving} onClick={() => editDialogRef.current.close()}>
                Cancel
              </button>
            </form>
            <p role="alert">{editError}</p>
          </dialog>
          <dialog
            ref={deleteDialogRef}
            className="delete-dialog"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            onClose={() => setPendingDelete(null)}
          >
            <h2 id="delete-dialog-title">Delete application?</h2>
            <p id="delete-dialog-description">
              Delete the {pendingDelete?.jobTitle || 'untitled'} application at{' '}
              <strong>{pendingDelete?.companyName}</strong>?
            </p>
              
            <div className="delete-dialog-actions">
              <button type="button" onClick={() => deleteDialogRef.current.close()}>
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirm"
                onClick={() => {
                  if (!pendingDelete) return
                  deleteDialogRef.current.close()
                  deleteApplication(pendingDelete)
                }}
              >
                Delete application
              </button>
            </div>
          </dialog>
          {detailsApplication && (
            <ApplicationDetailsDialog
              key={detailsApplication.id}
              application={detailsApplication}
              statusLabel={statusLabels[detailsApplication.status]}
              dateFormatter={appliedDateFormatter}
              onClose={() => setDetailsApplication(null)}
            />
          )}
          {showFollowUps && (
            <FollowUpsDialog
              dateFormatter={appliedDateFormatter}
              onClose={() => setShowFollowUps(false)}
            />
          )}

    </main>
  )
}
