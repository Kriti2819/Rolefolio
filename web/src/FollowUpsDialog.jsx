import { useEffect, useRef, useState } from 'react'

export default function FollowUpsDialog({ dateFormatter, onClose }) {
  const dialogRef = useRef(null)
  const [followUps, setFollowUps] = useState([])
  const [message, setMessage] = useState('Loading follow-ups…')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()

    const controller = new AbortController()

    async function loadFollowUps() {
      try {
        const response = await fetch('/api/referrals?followUp=pending', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const { data } = await response.json()
        if (controller.signal.aborted) return

        const sorted = [...data.referrals].sort((first, second) =>
          first.nextFollowUpDate.localeCompare(second.nextFollowUpDate)
        )
        setFollowUps(sorted)
        setMessage(sorted.length ? '' : 'No follow-ups scheduled.')
      } catch (error) {
        if (!controller.signal.aborted) {
          setMessage(`Could not load follow-ups (${error.message}).`)
        }
      }
    }

    loadFollowUps()
    return () => controller.abort()
  }, [])

  return (
    <dialog ref={dialogRef} className="application-dialog" aria-labelledby="follow-ups-title" onClose={onClose}>
      <h2 id="follow-ups-title">Pending follow-ups</h2>
      <p role="status">{message}</p>
      {followUps.length > 0 && (
        <ul>
          {followUps.map((referral) => (
            <li key={referral.id}>
              {referral.contactName} · {referral.application.companyName} ·{' '}
              <time dateTime={referral.nextFollowUpDate.slice(0, 10)}>
                {dateFormatter.format(new Date(referral.nextFollowUpDate))}
              </time>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => dialogRef.current.close()}>Close</button>
    </dialog>
  )
}
