import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, Logo } from '../components/ui';
import { PublicFooter, PublicHeader } from '../components/layout';

const AUDIENCES = [
  { icon: 'atletas', title: 'Atletas', text: 'Perfil esportivo completo, avaliações transparentes, overall calculado com explicação, cartas e conquistas. Seu histórico acompanha você, mesmo ao mudar de academia.' },
  { icon: 'academia', title: 'Academias e clubes', text: 'Gestão de equipes, categorias, profissionais, matrículas, convites, agenda e relatórios em um só lugar.' },
  { icon: 'treinamentos', title: 'Treinadores e preparadores', text: 'Planejamento de sessões, biblioteca de exercícios, prancheta tática interativa e avaliações físicas estruturadas.' },
  { icon: 'olheiros', title: 'Olheiros e analistas', text: 'Busca de talentos com filtros por posição, categoria, região e nível de validação — sempre com proteção de menores.' },
];

export function Landing() {
  const navigate = useNavigate();
  return (
    <div>
      <PublicHeader />
      <section className="relative overflow-hidden">
        <img src="/assets/backgrounds/fundo-institucional-escuro.svg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24 text-center">
          <img src="/assets/brand/logo-vertical.svg" alt="BAIRRO FC" className="w-36 sm:w-44 mx-auto mb-6" />
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">Seu futebol medido,<br />registrado e reconhecido.</h1>
          <p className="label-caps text-lime mt-4">JOGUE • EVOLUA • CONQUISTE</p>
          <p className="text-muted max-w-2xl mx-auto mt-4">
            Do campo de bairro às grandes oportunidades, cada treino, avaliação e conquista faz parte da evolução de um atleta.
            O BAIRRO FC conecta pessoas, profissionais e instituições para tornar o desenvolvimento esportivo mais organizado, acessível e transparente.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <button onClick={() => navigate('/cadastro')} className="bg-accent text-white font-bold px-6 py-3.5 rounded-xl hover:bg-accent2 min-h-[48px]">Criar conta gratuita</button>
            <button onClick={() => navigate('/login')} className="border border-accent text-accent font-bold px-6 py-3.5 rounded-xl hover:bg-accent hover:text-white min-h-[48px]">Entrar</button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-extrabold text-center">Como funciona</h2>
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          {[
            { n: '1', t: 'Crie seu perfil', d: 'Jogador, academia, treinador, preparador, analista, olheiro, clube ou responsável. Sem vínculo obrigatório com academia.' },
            { n: '2', t: 'Registre e avalie', d: 'Treinos, partidas, testes e avaliações em 3 níveis de confiabilidade, com origem e metodologia registradas.' },
            { n: '3', t: 'Evolua e seja reconhecido', d: 'Overall transparente, cartas esportivas, emblemas de conquista e relatórios de evolução.' },
          ].map((s) => (
            <div key={s.n} className="bg-surface border border-line rounded-2xl p-5">
              <div className="num-cond text-4xl text-accent2">{s.n}</div>
              <h3 className="font-bold mt-2">{s.t}</h3>
              <p className="text-muted text-sm mt-1">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-extrabold text-center">Para cada protagonista do futebol</h2>
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {AUDIENCES.map((a) => (
            <div key={a.title} className="bg-surface border border-line rounded-2xl p-5 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand flex items-center justify-center flex-none"><Icon name={a.icon} size={24} /></div>
              <div><h3 className="font-bold">{a.title}</h3><p className="text-muted text-sm mt-1">{a.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { img: '/assets/photos/treino-coletivo-web.webp', cap: 'Treino coletivo' },
            { img: '/assets/photos/analise-tecnica-web.webp', cap: 'Análise técnica' },
            { img: '/assets/photos/partida-noite-web.webp', cap: 'Partida noturna' },
          ].map((p) => (
            <figure key={p.cap} className="rounded-2xl overflow-hidden border border-line">
              <img src={p.img} alt={p.cap} className="w-full h-48 object-cover" loading="lazy" />
              <figcaption className="bg-surface px-4 py-2.5 text-xs text-muted">{p.cap} — foto ilustrativa, não representa atleta real da plataforma.</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-extrabold">A filosofia BAIRRO FC</h2>
        <p className="text-muted max-w-2xl mx-auto mt-3">
          Acreditamos que o futebol de bairro forma atletas, pessoas e comunidades. A plataforma existe para dar visibilidade,
          organização e oportunidade a quem vive o futebol todos os dias — com dados reais, avaliados com transparência e protegidos com responsabilidade.
        </p>
        <button onClick={() => navigate('/sobre')} className="mt-6 border border-accent text-accent font-bold px-6 py-3 rounded-xl hover:bg-accent hover:text-white min-h-[48px]">Conhecer o projeto</button>
      </section>
      <PublicFooter />
    </div>
  );
}

export function Sobre() {
  const navigate = useNavigate();
  return (
    <div>
      <PublicHeader />
      <section className="max-w-3xl mx-auto px-4 py-14">
        <img src="/assets/brand/logo-vertical.svg" alt="BAIRRO FC" className="w-32 mx-auto mb-8" />
        <h1 className="text-3xl font-extrabold text-center">Sobre o BAIRRO FC</h1>
        <p className="label-caps text-lime text-center mt-3">JOGUE • EVOLUA • CONQUISTE</p>
        <div className="space-y-5 mt-8 text-[15px] leading-relaxed">
          <p>
            O BAIRRO FC nasceu da vontade de aproximar oportunidades do futebol de quem muitas vezes não consegue encontrá-las.
            Todos os dias, campos de bairro, escolinhas e projetos sociais revelam talentos extraordinários — mas a trajetória desses atletas
            nem sempre é registrada, reconhecida ou levada adiante.
          </p>
          <p>
            A plataforma foi criada para mudar isso: organizar a rotina de academias, dar ferramentas reais a treinadores e profissionais,
            registrar a evolução de cada jogador com avaliações transparentes e conectar o futebol de bairro ao futebol competitivo.
          </p>
          <p>
            Aqui, o histórico esportivo pertence ao atleta. Avaliações mostram origem, critérios e nível de confiabilidade.
            Menores de idade têm seus dados protegidos, com vínculo e autorização de responsáveis.
            E cada conquista é registrada com critério — nada de números inventados.
          </p>
          <p>
            O BAIRRO FC é uma plataforma independente, construída para servir jogadores, academias, profissionais, clubes e famílias.
            Seu futebol medido, registrado e reconhecido.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-10">
          <button onClick={() => navigate('/cadastro')} className="bg-accent text-white font-bold px-6 py-3.5 rounded-xl hover:bg-accent2 min-h-[48px]">Criar conta</button>
          <button onClick={() => navigate('/login')} className="border border-accent text-accent font-bold px-6 py-3.5 rounded-xl hover:bg-accent hover:text-white min-h-[48px]">Entrar</button>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
