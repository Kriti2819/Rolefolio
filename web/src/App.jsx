// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App


import { useCallback, useEffect, useState } from 'react'
const applicationStatuses = [
  'SAVED',
  'APPLIED',
  'ONLINE_ASSESSMENT',
  'INTERVIEW',
  'HR_ROUND',
  'OFFER',
  'REJECTED',
  'WITHDRAWN',
]


export default function App() {
  const [applications, setApplications] = useState([])
  const [message, setMessage] = useState('Loading...')
  const [isSaving, setIsSaving] = useState(false)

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

  async function createApplication(event) {
  event.preventDefault()

  const form = event.currentTarget
  const fields = new FormData(form)

  setIsSaving(true)
  setMessage('Saving…')

  try {
    const response = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: fields.get('companyName'),
        jobTitle: fields.get('jobTitle'),
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    form.reset()
    await loadApplications()
  } catch (error) {
    setMessage(`Could not save application.`)
  } finally {
    setIsSaving(false)
  }
}
async function updateStatus(event, applicationId) {
  event.preventDefault()

  const fields = new FormData(event.currentTarget)
  const status = fields.get('status')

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
    setMessage('Status updated.')
  } catch (error) {
    setMessage(`Could not update status (${error.message}).`)
  } finally {
    setIsSaving(false)
  }
}

async function deleteApplication(application) {
  const confirmed = window.confirm(
    `Delete the ${application.jobTitle} application at ${application.companyName}?`
  )
  if (!confirmed) return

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
    setMessage('Application deleted.')
  } catch (error) {
    setMessage(`Could not delete application (${error.message}).`)
  } finally {
    setIsSaving(false)
  }
}

  return (
    <main>
      <form onSubmit={createApplication}>
        <label>
          Company name
          <input name="companyName" required maxLength={120} />
        </label>

        <label>
          Job title
          <input name="jobTitle" required maxLength={120} />
        </label>

        <button type="submit" disabled={isSaving}>
          Add application
        </button>
      </form>
      
      <h1>Job applications</h1>
      <button
        type="button"
        onClick={() => {
          setMessage('Loading…')
          loadApplications()
        }}
      >
        Refresh applications
      </button>
      <p role="status">{message}</p>
      <ul>
        {applications.map((application) => (
          <li key={application.id}>
            {application.companyName} · {application.jobTitle} · {application.status} 
            <form onSubmit={(event) => updateStatus(event, application.id)}>
                <label>
                  Status
                  <select name="status" defaultValue={application.status}>
                    {applicationStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="submit" disabled={isSaving}>
                  Save status
                </button>
              </form>
              <button
                type="button"
                onClick={() => deleteApplication(application)}
                disabled={isSaving}
              >
                Delete
              </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
