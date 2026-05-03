import { useState } from 'react';
import { useAuth } from '../state/auth';

export default function StartAuctionPage() {
  const { user } = useAuth();
  const [make, setMake] = useState('Maruti');
  const [model, setModel] = useState('Baleno');
  const [year, setYear] = useState(2019);
  const [vin, setVin] = useState('VIN-DEMO-0001');
  const [basePrice, setBasePrice] = useState('250000');
  const [reservePrice, setReservePrice] = useState('300000');
  const [startTime, setStartTime] = useState(new Date().toISOString());
  const [endTime, setEndTime] = useState(new Date(Date.now()+7*24*3600*1000).toISOString());
  const [image, setImage] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const uploadImage = async () => {
    if (!image) return;
    const form = new FormData();
    form.append('file', image);
    const res = await fetch('/api/files', { method: 'POST', body: form });
    const data = await res.json();
    setImgUrl(data.url);
  };

  const createAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!user) { setMsg('Please sign in'); return; }
    const carRes = await fetch('/api/cars', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerId: user.id, make, model, year, vin })
    });
    if (!carRes.ok) { setMsg('Failed to create car'); return; }
    const car = await carRes.json();
    const aucRes = await fetch('/api/auctions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carId: car.carId, sellerId: user.id, basePrice, reservePrice, startTime, endTime })
    });
    if (!aucRes.ok) { setMsg('Failed to create auction'); return; }
    const auc = await aucRes.json();
    setMsg('Auction created: ' + auc.auctionId);
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Start an Auction</h1>
      <form onSubmit={createAuction} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
        <div style={{ fontWeight: 600 }}>Car</div>
        <input value={make} onChange={e=>setMake(e.target.value)} placeholder="Make" required />
        <input value={model} onChange={e=>setModel(e.target.value)} placeholder="Model" required />
        <input type="number" value={year} onChange={e=>setYear(parseInt(e.target.value,10))} placeholder="Year" required />
        <input value={vin} onChange={e=>setVin(e.target.value)} placeholder="VIN" required />
        <div>
          <input type="file" accept="image/*" onChange={e=>setImage(e.target.files?.[0] || null)} />
          <button type="button" onClick={uploadImage} disabled={!image}>Upload Image</button>
          {imgUrl && <span style={{ marginLeft: 8 }}>Uploaded: {imgUrl}</span>}
        </div>
        <div style={{ fontWeight: 600, marginTop: 8 }}>Auction</div>
        <input type="number" value={basePrice} onChange={e=>setBasePrice(e.target.value)} placeholder="Base Price" />
        <input type="number" value={reservePrice} onChange={e=>setReservePrice(e.target.value)} placeholder="Reserve Price" />
        <input type="datetime-local" value={startTime.slice(0,16)} onChange={e=>setStartTime(new Date(e.target.value).toISOString())} />
        <input type="datetime-local" value={endTime.slice(0,16)} onChange={e=>setEndTime(new Date(e.target.value).toISOString())} />
        <button type="submit">Create Auction</button>
      </form>
      {msg && <div style={{ marginTop: 8 }}>{msg}</div>}
    </div>
  );
}


