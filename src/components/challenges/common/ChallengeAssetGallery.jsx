import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const assetLabels = {
  image: 'Immagine',
  audio: 'Audio',
  video: 'Video',
}

function ChallengeAssetGallery({ assets = [], onAudioPlay, imageClassName = '', onImageLoad, onImageError, zoomStatus, zoomContent, compact = false }) {
  const [expandedAsset, setExpandedAsset] = useState(null)
  const zoomDialog = useRef(null)
  useEffect(() => {
    if (expandedAsset && !zoomDialog.current.open) zoomDialog.current.showModal()
  }, [expandedAsset])
  const isSingleAsset = assets.length === 1

  if (!assets.length) {
    return null
  }

  return (
    <>
      <div className={[
        'grid gap-4',
        isSingleAsset ? 'grid-cols-1' : 'md:grid-cols-2',
      ].join(' ')}>
        {assets.map((asset, index) => {
          const assetId = asset.id ?? `${asset.kind}-${index}`

          return (
            <figure
              key={assetId}
              className={[
                compact ? 'w-full overflow-hidden rounded-2xl' : 'w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70',
                isSingleAsset ? 'mx-auto' : '',
              ].join(' ')}
            >
              {!compact ? <figcaption className="border-b border-slate-800 px-4 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-slate-400">
                {assetLabels[asset.kind] ?? 'Asset'}
              </figcaption> : null}

              <div className={compact ? '' : 'px-4 py-4'}>
                {asset.kind === 'image' ? (
                  <button
                    className="block w-full"
                    onClick={(event) => { event.stopPropagation(); setExpandedAsset(asset) }}
                    type="button"
                  >
                    <img
                      alt={asset.alt ?? ''}
                      className={[
                        'w-full rounded-xl transition hover:scale-[1.01]',
                        imageClassName || 'h-44 bg-slate-950 object-contain sm:h-52',
                      ].join(' ')}
                      onLoad={() => onImageLoad?.(index)}
                      onError={onImageError}
                      src={asset.src}
                      decoding="async"
                    />
                    <span className={`block px-2 text-left text-xs text-cyan-200 ${compact ? 'py-2' : 'mt-3 pb-2 uppercase tracking-[0.24em]'}`}>
                      {compact ? 'Ingrandisci' : 'Tocca per ingrandire'}
                    </span>
                  </button>
                ) : null}

                {asset.kind === 'audio' ? (
                  <audio className="w-full" controls onPlay={onAudioPlay} preload="metadata" src={asset.src} />
                ) : null}

                {asset.kind === 'video' ? (
                  <video
                    className="h-56 w-full rounded-xl object-cover"
                    controls
                    preload="metadata"
                    src={asset.src}
                  />
                ) : null}

                {asset.caption ? (
                  <p className="mt-3 text-sm leading-6 text-slate-300">{asset.caption}</p>
                ) : null}
              </div>
            </figure>
          )
        })}
      </div>

      {expandedAsset ? createPortal(
        <dialog ref={zoomDialog} className="m-auto max-h-[92dvh] w-11/12 max-w-5xl overflow-y-auto rounded-2xl bg-slate-950 p-3 text-slate-100 backdrop:bg-slate-950/85 sm:p-5"
          aria-label="Immagine ingrandita" onClose={() => setExpandedAsset(null)}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return
            const rect = event.currentTarget.getBoundingClientRect()
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
              event.currentTarget.close()
            }
          }}>
          <div className="space-y-3">
            {zoomStatus ? <p role="status" className="text-center text-amber-100">{zoomStatus}</p> : null}
            <div className="sticky top-0 z-10 flex justify-end bg-slate-950/95">
              <button
                className="min-h-11 rounded-full border border-slate-700 px-4 py-2 text-sm text-cyan-100 hover:border-cyan-300/45"
                onClick={() => zoomDialog.current.close()}
                type="button"
              >
                Chiudi
              </button>
            </div>
            <img
              alt={expandedAsset.alt ?? ''}
              className={`${zoomContent ? 'max-h-[55dvh]' : 'max-h-[75dvh]'} w-full rounded-3xl object-contain`}
              src={expandedAsset.src}
            />
            {zoomContent}
            {expandedAsset.caption ? (
              <p className="text-center text-sm leading-6 text-slate-300">{expandedAsset.caption}</p>
            ) : null}
          </div>
        </dialog>, document.body) : null}
    </>
  )
}

export default ChallengeAssetGallery
