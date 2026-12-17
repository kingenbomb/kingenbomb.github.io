import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function AtlasLink({ id, className }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  return <Link to={id ? '/?item=' + encodeURIComponent(id) : '/'}
    className={className || 'atlas-back'}
    onClick={e => {
      if (state?.fromAtlas && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        e.preventDefault();
        navigate(-1);
      }
    }}>
    {state?.fromAtlas ? '← 返回图鉴' : id ? '查看图鉴与推荐' : '灵感图鉴'}
  </Link>;
}
