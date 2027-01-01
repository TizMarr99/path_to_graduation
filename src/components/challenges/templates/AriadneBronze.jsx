// The catalog keeps its stable symbol IDs. Each atlas uses one row-major grid.
export default function Bronze({ image }) {
  const id = Number(image.match(/s-(\d+)-bronzo/)?.[1])
  if (!(id >= 1 && id <= 23)) return <img src={image} alt="" />
  const first = id <= 16
  const side = first ? 4 : 3
  const index = id - (first ? 1 : 17)
  const pitch = first ? 312 : 403
  const diameter = first ? 302 : 394
  const offset = (axis, start) => (start + axis * pitch - diameter / 2) / (1254 - diameter) * 100
  return <span aria-hidden="true" className="ariadne-bronze" style={{
    backgroundImage: `url(/arte-mito/le-storie/filo/${first ? 'segni' : 'sigilli'}.webp)`,
    backgroundSize: `${125400 / diameter}%`,
    backgroundPosition: `${offset(index % side, first ? 157 : 220)}% ${offset(Math.floor(index / side), first ? 161 : 213)}%`,
  }} />
}
