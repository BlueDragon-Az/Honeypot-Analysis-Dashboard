import { useEffect, useState } from 'react'
import Logo from "../assets/Logo.svg";

type NavbarProps = {
  breadcrumbs: string[]
  onLogoClick?: () => void
}

function Navbar({ breadcrumbs, onLogoClick }: NavbarProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      document.documentElement.requestFullscreen()
    }
  }

  return (
    <header className="h-14 shrink-0 flex items-center gap-4 bg-navbar px-4 relative z-10 shadow-[0_2px_4px_--theme(--color-muted/20%)]">
      {/* Logo */}
      <button 
        type='button'
        onClick={onLogoClick}
        title='Back to Dashboard' 
        className="w-8 h-8 rounded-md bg-primary text-background text-[10px] font-semibold flex items-center justify-center"
      >
        <img src={Logo} alt='Logo' className='w-full h-full object-contain' />
      </button>

      {/* Breadcrumb */}
      {/*
        Pill pertama menumpuk di atas pill berikutnya (z-index menurun),
        dan ring gelap di sekelilingnya membentuk garis lengkung pemisah.
      */}
      <nav aria-label="Breadcrumb" className="flex items-center">
        {breadcrumbs.map((item, i) => (
          <span
            key={item}
            style={{ zIndex: breadcrumbs.length - i }}
            className={`relative rounded-full bg-card py-1.5 text-sm font-medium text-accent ring-2 ring-background ${
              i === 0 ? 'px-4' : '-ml-4 pl-7 pr-4'
            }`}
          >
            {item}
          </span>
        ))}
      </nav>

      {/* Aksi kanan */}
      <div className="ml-auto flex items-center gap-6 text-sm">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="text-primary hover:text-accent transition-colors"
        >
          {isFullscreen ? 'Exit full screen' : 'Full screen'}
        </button>
        <button
          type="button"
          className="text-primary hover:text-accent transition-colors"
        >
          Export
        </button>
      </div>
    </header>
  )
}

export default Navbar
