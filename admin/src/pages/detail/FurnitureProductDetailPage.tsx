import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api';
import StatusPill from '../../components/StatusPill';

export default function FurnitureProductDetailPage() {
  const { id } = useParams(); const navigate = useNavigate(); const [product, setProduct] = useState<any>(null); const [error, setError] = useState('');
  useEffect(() => { api.get(`/furniture-products/${id}`).then((res) => setProduct(res.data)).catch((err) => setError(err.message)); }, [id]);
  if (error) return <div className="empty"><strong>{error}</strong><button className="link" onClick={() => navigate('/products')}>Back to products</button></div>;
  if (!product) return <div className="loading-row">Loading product…</div>;
  return <div><button className="link" onClick={() => navigate('/products')}><ArrowLeft size={15}/> Back to products</button><div className="detail-card"><div className="detail-image">{product.imageUrl && <img src={product.imageUrl} alt={product.name}/>}</div><div className="detail-info"><div className="eyebrow">Furniture product · #{product.id}</div><h2>{product.name}</h2><StatusPill value={product.isActive ? 'active' : 'inactive'}/><div className="detail-price">{product.price ? `₹${Number(product.price).toLocaleString('en-IN')}` : 'Price unavailable'}</div><dl className="detail-grid"><dt>Merchant</dt><dd>{product.merchant || '—'}</dd><dt>Category</dt><dd>{product.category || '—'}</dd><dt>Color</dt><dd>{product.color || '—'}</dd><dt>Material</dt><dd>{product.material || '—'}</dd><dt>Style</dt><dd>{product.style || '—'}</dd><dt>Source</dt><dd>{product.source}</dd></dl><a className="button primary" href={product.productUrl} target="_blank" rel="noreferrer">Open original product <ExternalLink size={15}/></a></div></div></div>;
}
