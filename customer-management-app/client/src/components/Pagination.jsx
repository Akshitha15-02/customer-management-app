export default function Pagination({ meta, onPage }) {
  if (!meta) return null;
  const { page, pages } = meta;
  return (
    <div className="actions" style={{justifyContent:'center', marginTop: 10}}>
      <button className="button secondary" disabled={page<=1} onClick={()=>onPage(page-1)}>Prev</button>
      <span className="badge">Page {page} / {pages||1}</span>
      <button className="button secondary" disabled={pages && page>=pages} onClick={()=>onPage(page+1)}>Next</button>
    </div>
  )
}
