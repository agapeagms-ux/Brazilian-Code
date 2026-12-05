import { CloudLightning } from 'lucide-react'

interface BrandProps {
  tagline: string
}

export function Brand({ tagline }: BrandProps) {
  return (
    <div className="brand-lockup">
      <div className="brand-mark" aria-hidden="true">
        <CloudLightning size={22} />
      </div>
      <div>
        <strong>
          BRAZILIAN<span> CLOUD</span>
        </strong>
        <small>{tagline}</small>
      </div>
    </div>
  )
}
