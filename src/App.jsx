import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { allComponents, categories } from './registry';
import AtlasLink from './atlas/AtlasLink.jsx';
import CategoryBrowse from './pages/CategoryBrowse.jsx';

const RsuiteSection = lazy(() => import('./rsuite/RsuiteSection.jsx'));
const ProApp = lazy(() => import('./pro/ProApp.jsx'));

const Atlas = lazy(() => import('./atlas/Atlas.jsx'));

function NotFound() {
  return (
    <div className="content-inner">
      <header className="page-header">
        <p className="page-kicker">404</p>
        <h1>Component not found</h1>
        <p className="page-lead">
          This component has not been ported yet. <Link to="/">Back to the playground</Link>.
        </p>
      </header>
    </div>
  );
}

function ComponentPage() {
  const { categorySlug, slug } = useParams();
  const category = categories.find(item => item.slug === categorySlug);
  const entry = category?.items.find(item => item.slug === slug);
  if (!category || !entry) return <NotFound />;
  const Demo = entry.demo;
  return (
    <div className="content-inner">
      <header className="page-header page-header--component">
        <p className="page-kicker">{category.name}</p>
        <h1>{entry.name}</h1>
        <AtlasLink id={'bits:' + entry.slug} />
      </header>
      <Suspense fallback={<div className="page-loading">Loading {entry.name}…</div>}>
        <Demo />
      </Suspense>
    </div>
  );
}

export default function App() {
  const total = allComponents.length;
  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    if (location.pathname !== '/') window.scrollTo(0, 0);
  }, [location.pathname]);
  if (location.pathname === '/') {
    return <Suspense fallback={<div className="page-loading">正在加载灵感图鉴…</div>}><Atlas /></Suspense>;
  }
  if (location.pathname === '/rsuite' || location.pathname.startsWith('/rsuite/')) {
    return (
      <Suspense fallback={<div className="page-loading">Loading React Suite…</div>}>
        <RsuiteSection />
      </Suspense>
    );
  }
  if (location.pathname === '/pro' || location.pathname.startsWith('/pro/')) {
    return (
      <Suspense fallback={<div className="page-loading">Loading React Bits Pro…</div>}>
        <ProApp />
      </Suspense>
    );
  }
  return (
    <div className="site">
      <aside className="sidebar" data-menu={open}>
        <Link to="/" className="sidebar-brand">
          ← 灵感图鉴
        </Link>
        <button className="bits-menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>
          {open ? '收起目录' : '组件目录'}
        </button>
        <div className="sidebar-scroll">
          <div className="sidebar-group">
            <p className="sidebar-heading">
              Browse
              <span className="sidebar-count">{categories.length}</span>
            </p>
            <nav className="sidebar-nav">
              {categories.map(category => (
                <NavLink
                  key={`browse-${category.slug}`}
                  to={`/c/${category.slug}`}
                  className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
                >
                  {category.name}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="sidebar-group">
            <p className="sidebar-heading">
              More libraries
              <span className="sidebar-count">2</span>
            </p>
            <nav className="sidebar-nav">
              <NavLink
                to="/rsuite"
                className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
              >
                React Suite UI
              </NavLink>
              <NavLink
                to="/pro/docs/components"
                className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
              >
                React Bits Pro
              </NavLink>
            </nav>
          </div>
          {categories.map(category => (
            <div key={category.slug} className="sidebar-group">
              <p className="sidebar-heading">
                {category.name}
                <span className="sidebar-count">{category.items.length}</span>
              </p>
              <nav className="sidebar-nav">
                {category.items.map(entry => (
                  <NavLink
                    key={entry.slug}
                    to={`/${category.slug}/${entry.slug}`}
                    className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
                  >
                    {entry.name}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
        <div className="sidebar-foot">
          <p>
            {total} components · MIT + Commons Clause (c) David Haz ·{' '}
            <a href="https://reactbits.dev" target="_blank" rel="noreferrer">
              reactbits.dev
            </a>
          </p>
        </div>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/c/:category" element={<CategoryBrowse />} />
          <Route path="/:categorySlug/:slug" element={<ComponentPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
