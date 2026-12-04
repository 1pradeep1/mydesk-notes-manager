import { useCallback, useState } from 'react'
import Cropper from 'react-easy-crop'
import { Minus, Plus, X } from 'lucide-react'
import Modal from './Modal'
import { cropToDataUrl } from '../lib/cropImage'
import { primaryBtn, secondaryBtn } from './styles'

export default function AvatarModal({ src, onClose, onSave }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onComplete = useCallback((_, pixels) => setArea(pixels), [])

  const save = async () => {
    if (!area) return
    setBusy(true)
    setError('')
    try {
      const dataUrl = await cropToDataUrl(src, area)
      await onSave(dataUrl)
    } catch (err) {
      setError(err.message || 'Could not save the photo')
      setBusy(false)
    }
  }

  const step = (d) => setZoom((z) => Math.min(3, Math.max(1, +(z + d).toFixed(2))))

  return (
    <Modal onClose={onClose} width="max-w-md">
      <div className="flex items-center justify-between px-6 pt-5">
        <h2 className="text-sm font-semibold">Adjust your image</h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="Close">
          <X size={18} />
        </button>
      </div>

      <div className="relative mx-6 mt-4 h-72 overflow-hidden rounded-xl bg-slate-900">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onComplete}
        />
      </div>

      <div className="flex items-center gap-3 px-6 py-5">
        <button onClick={() => step(-0.2)} className="text-slate-500 hover:text-slate-800" aria-label="Zoom out">
          <Minus size={16} />
        </button>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 accent-blue-600"
        />
        <button onClick={() => step(0.2)} className="text-slate-500 hover:text-slate-800" aria-label="Zoom in">
          <Plus size={16} />
        </button>
      </div>

      {error && <p className="px-6 pb-3 text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50 px-6 py-4">
        <button onClick={onClose} className={secondaryBtn}>
          Cancel
        </button>
        <button onClick={save} disabled={busy || !area} className={primaryBtn}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </Modal>
  )
}
