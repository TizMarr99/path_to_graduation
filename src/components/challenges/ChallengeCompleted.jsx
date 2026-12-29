import { Link } from 'react-router-dom'
import { usePlayerState } from '../../hooks/usePlayerState'

function ChallengeCompleted({
  category,
  totalChallenges,
  passedRoom,
  sessionCorrectCount,
  sessionWrongCount,
  unlockedCategoryIds,
}) {
  const { role } = usePlayerState()
  return (
    <section className="space-y-6 rounded-[2rem] border border-amber-300/20 bg-slate-950/75 p-8 shadow-[0_0_90px_rgba(8,145,178,0.08)] backdrop-blur-xl sm:p-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300/80">
          {passedRoom ? 'Sala rischiarata' : 'Sala incompleta'}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {passedRoom ? `Hai attraversato ${category.title}` : `Hai esplorato ${category.title}`}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          Hai chiuso {totalChallenges} prove: {sessionCorrectCount} corrette e {sessionWrongCount} errate.
          {category.id === 'arte-mito-letteratura'
            ? ' Questo percorso e la sua soglia sono provvisori; i giochi definitivi arriveranno in seguito.'
            : passedRoom
            ? ' Hai raggiunto la soglia di 8/12, quindi la Sala delle Serie TV e Film risulta subito sbloccata e il premio resta valido.'
            : ' Non hai raggiunto la soglia di 8/12. Se hai completato tutte le 12 prove, dalla mappa potrai sbloccare la Sala delle Serie TV e Film usando i crediti.'}
        </p>
      </div>

      {unlockedCategoryIds.length ? (
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/8 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/80">
            Contenuto sbloccato
          </p>
          <p className="mt-2 text-sm leading-7 text-cyan-50">
            {unlockedCategoryIds.join(' · ')}
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-amber-300/45 hover:text-amber-100"
          to="/shadows"
        >
          Torna alla mappa
        </Link>
        {role === 'admin' ? <Link className="rounded-full border border-cyan-300/40 px-5 py-3 text-sm text-cyan-100" to="/dev">Gestisci dal pannello admin</Link> : null}
      </div>
    </section>
  )
}

export default ChallengeCompleted
