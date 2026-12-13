import { useEffect, useRef, useState } from 'react'

function DateLabel({ date, formatter, fallback }) {
  if (!date) return fallback

  return <time dateTime={date.slice(0, 10)}>{formatter.format(new Date(date))}</time>
}

export default function ApplicationDetailsDialog({ application, statusLabel, dateFormatter, onClose }) {
  const dialogRef = useRef(null)
  const [referrals, setReferrals] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [editingReferral, setEditingReferral] = useState(null)
  const [pendingDeletion, setPendingDeletion] = useState(null)
  const referralsUrl = `/api/applications/${application.id}/referrals`

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()

    const controller = new AbortController()

    async function loadReferrals() {
      try {
        const response = await fetch(referralsUrl, { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const { data } = await response.json()
        if (!controller.signal.aborted) setReferrals(data.referrals)
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(`Could not load referrals. ${error.message}`)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadReferrals()
    return () => controller.abort()
  }, [referralsUrl])

  function openReferralForm(referral = {}) {
    setEditingReferral(referral)
    setPendingDeletion(null)
    setError('')
  }

  async function saveReferral(event) {
    event.preventDefault()
    if (isSaving || !editingReferral) return

    const fields = new FormData(event.currentTarget)
    const referralId = editingReferral.id
    const url = referralId ? `${referralsUrl}/${referralId}` : referralsUrl
    setIsSaving(true)
    setError('')

    try {
      const response = await fetch(url, {
        method: referralId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: fields.get('contactName').trim(),
          contact: fields.get('contact').trim() || null,
          nextFollowUpDate: fields.get('nextFollowUpDate') || null,
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        const detail = result?.error?.details?.[0]?.message ?? result?.error?.message
        throw new Error(detail ?? `HTTP ${response.status}`)
      }

      const saved = result.data.referral
      setReferrals((current) => referralId
        ? current.map((referral) => referral.id === referralId ? saved : referral)
        : [...current, saved]
      )
      setEditingReferral(null)
    } catch (error) {
      setError(`Could not save referral. ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteReferral(referralId) {
    if (isSaving) return

    setIsSaving(true)
    setError('')
    try {
      const response = await fetch(`${referralsUrl}/${referralId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      setReferrals((current) => current.filter((referral) => referral.id !== referralId))
      setPendingDeletion(null)
    } catch (error) {
      setError(`Could not delete referral. ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="application-dialog application-details-dialog"
      aria-labelledby="details-dialog-title"
      onClose={onClose}
      onCancel={(event) => {
        if (isSaving) event.preventDefault()
      }}
    >
      <header className="details-header">
        <div>
          <h2 id="details-dialog-title">{application.companyName}</h2>
          <p className="details-role">{application.jobTitle || 'Not decided'}</p>
          <span className="application-status" data-status={application.status}>{statusLabel}</span>
        </div>
        <button type="button" className="details-icon" aria-label="Close application details" disabled={isSaving} onClick={() => dialogRef.current.close()}>×</button>
      </header>

      <dl className="details-metadata">
        <div>
          <dt>Applied on</dt>
          <dd><DateLabel date={application.appliedAt} formatter={dateFormatter} fallback="Not recorded" /></dd>
        </div>
        <div>
          <dt>Job posting</dt>
          <dd>
            {application.jobUrl ? (
              <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">View job posting ↗</a>
            ) : 'No link added'}
          </dd>
        </div>
      </dl>

      <section className="details-section" aria-label="Application information">
        <h3>Job description</h3>
        <p className="details-text">{application.jobDescription || 'No description added.'}</p>
        <h3>Notes</h3>
        <p className="details-text">{application.notes || 'No notes added.'}</p>
      </section>

      <section className="details-section" aria-labelledby="details-referrals-title">
        <div className="details-referral-heading">
          <h3 id="details-referrals-title">
            Referrals{!isLoading && !loadError && ` (${referrals.length})`}
          </h3>
          <button type="button" disabled={isLoading || isSaving || Boolean(loadError)} onClick={() => openReferralForm()}>
            + Add referral
          </button>
        </div>

        {isLoading && <p role="status">Loading referrals…</p>}
        {loadError && <p role="alert">{loadError}</p>}
        {error && <p role="alert" className="details-error">{error}</p>}

        {editingReferral && (
          <form className="details-referral-form" key={editingReferral.id ?? 'new'} onSubmit={saveReferral}>
            <h4>{editingReferral.id ? 'Edit referral' : 'Add referral'}</h4>
            <label>
              Contact name
              <input name="contactName" required maxLength={120} defaultValue={editingReferral.contactName ?? ''} autoFocus />
            </label>
            <label>
              Contact details
              <input name="contact" defaultValue={editingReferral.contact ?? ''} />
            </label>
            <label>
              Follow-up date
              <input name="nextFollowUpDate" type="date" defaultValue={editingReferral.nextFollowUpDate?.slice(0, 10) ?? ''} />
            </label>
            <div className="details-referral-actions">
              <button type="button" disabled={isSaving} onClick={() => {
                setEditingReferral(null)
                setError('')
              }}>Cancel</button>
              <button type="submit" className="details-primary" disabled={isSaving}>
                {isSaving ? 'Saving…' : editingReferral.id ? 'Save changes' : 'Add referral'}
              </button>
            </div>
          </form>
        )}

        {!isLoading && !loadError && referrals.length === 0 && <p>No referrals yet.</p>}
        {referrals.length > 0 && (
          <ul className="details-referral-list">
            {referrals.map((referral) => (
              <li className="details-referral-card" key={referral.id}>
                <div>
                  <strong>{referral.contactName}</strong>
                  {referral.contact && <p className="details-contact">{referral.contact}</p>}
                  <p className="details-follow-up">
                    Follow-up: <DateLabel date={referral.nextFollowUpDate} formatter={dateFormatter} fallback="Not scheduled" />
                  </p>
                </div>
                {pendingDeletion === referral.id ? (
                  <div className="details-referral-actions">
                    <button type="button" disabled={isSaving} onClick={() => {
                      setPendingDeletion(null)
                      setError('')
                    }}>Cancel</button>
                    <button type="button" className="details-danger" disabled={isSaving} onClick={() => deleteReferral(referral.id)}>
                      Delete referral
                    </button>
                  </div>
                ) : (
                  <div className="details-referral-actions">
                    <button type="button" className="details-icon" aria-label={`Edit referral for ${referral.contactName}`} title="Edit referral" disabled={isSaving} onClick={() => openReferralForm(referral)}>✎</button>
                    <button type="button" className="details-icon" aria-label={`Delete referral for ${referral.contactName}`} title="Delete referral" disabled={isSaving} onClick={() => {
                      setEditingReferral(null)
                      setPendingDeletion(referral.id)
                      setError('')
                    }}>🗑︎</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </dialog>
  )
}
