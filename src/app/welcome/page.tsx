import Link from 'next/link'
import { BookOpen, CalendarDays, FileText } from 'lucide-react'
import { EntryFrame } from '@/components/entry/entry-frame'
import { JupiterScene } from '@/components/entry/jupiter-scene'
import styles from '@/components/entry/entry.module.css'

const portalFeatures = [
  { Icon: CalendarDays, title: 'Timetable & attendance', description: 'Keep up with classes and attendance.' },
  { Icon: BookOpen, title: 'Tests & marks', description: 'Follow assessment results.' },
  { Icon: FileText, title: 'Fees & receipts', description: 'View balances and payment receipts.' },
]

export default function WelcomePage() {
  return (
    <EntryFrame>
      <main>
        <div className={styles.hero} data-jupiter-stage>
          <JupiterScene className={styles.heroScene} />
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>Staff &amp; parent portal</p>
            <h1 className={styles.heroTitle}>Jupiter<br /><em>Classes</em></h1>
            <p className={styles.intro}>Class schedules, attendance, results, and fees in one place.</p>
            <Link className={styles.primaryButton} href="/login">Sign in to your portal</Link>
          </div>
          <p className={styles.schoolDetails}>Standards 5–10 <span>·</span> GSEB &amp; English Medium</p>
        </div>
        <section className={styles.features} aria-label="Portal features">
          {portalFeatures.map(({ Icon, title, description }) => (
            <div className={styles.feature} key={title}>
              <Icon size={21} strokeWidth={1.45} aria-hidden="true" />
              <div><h2>{title}</h2><p>{description}</p></div>
            </div>
          ))}
        </section>
      </main>
    </EntryFrame>
  )
}
