import Link from "next/link";
export default function NotFound() {
  return (
    <div className="ps-page">
      <main id="main-content" tabIndex={-1} className="ps-main ps-not-found">
        <span className="ps-eyebrow">404 · LOTMHPULSE</span>
        <h1>Esse serviço não está por aqui.</h1>
        <p>Escolha um dos serviços disponíveis para consultar o status.</p>
        <Link className="ps-back" href="/">
          ← Ver todos os serviços
        </Link>
      </main>
    </div>
  );
}
