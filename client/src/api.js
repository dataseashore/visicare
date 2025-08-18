const API = import.meta.env.VITE_API || 'http://localhost:4000';
export async function api(path, opts={}){
  const token = localStorage.getItem('token');
  const headers = Object.assign({ 'Content-Type':'application/json' }, opts.headers||{});
  if (token) headers['Authorization'] = `Bearer ${token}`; // (not enforced on server in this starter)
  const res = await fetch(API + path, Object.assign({}, opts, { headers }));
  if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/pdf')) return res; // caller handles blob
  return res.json();
}
