import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './entry.module.css'

export function EntryFrame({ children, signIn = false }: { children: ReactNode; signIn?: boolean }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link href="/welcome" className={styles.brand}>
          <Image src="/logo.jpg" alt="" width={42} height={42} className={styles.brandMark} />
          <span>Jupiter Classes</span>
        </Link>
        {signIn ? (
          <Link href="/welcome" className={styles.headerLink}>Home</Link>
        ) : (
          <Link href="/login" className={styles.headerLink}>Sign in</Link>
        )}
      </header>
      {children}
      <footer className={styles.footer}>
        <span>Jupiter Classes</span>
        <span>Padra, Vadodara</span>
      </footer>
    </div>
  )
}
