import { useState, useEffect } from 'react';
import { Sun, Wind, Cpu, Search, Activity, MapPin, ShoppingBag, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import './App.css';

interface Product {
  id: number;
  name: string;
  price: string;
  tags: string[];
  heat: number;
  image?: string;
}

export default function AuraRetail() {
  const [npuEnabled, setNpuEnabled] = useState(false);
  const [latency, setLatency] = useState(210);
  const [vibe, setVibe] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [context, setContext] = useState({
    location: 'Chennai',
    temperature_celsius: 34,
    current_event: 'Diwali Approaching',
    weather_condition: 'Humid'
  });

  const [products, setProducts] = useState<Product[]>([
    { 
      id: 1, 
      name: "Linen Air Max Shirt", 
      price: "₹2,499", 
      tags: ["Breathable", "Chennai Heat"], 
      heat: 95,
      image: "https://images.unsplash.com/photo-1594932224491-9941966bba58?q=80&w=500" 
    },
    { 
      id: 2, 
      name: "Ryzen Tech-Knit Shorts", 
      price: "₹1,899", 
      tags: ["NPU Optimized", "Dry-Fit"], 
      heat: 40,
      image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=500" 
    },
    { 
      id: 3, 
      name: "Ultra-Light Cotton Kurta", 
      price: "₹3,200", 
      tags: ["Festive", "Linen"], 
      heat: 80,
      image: "https://images.unsplash.com/photo-1589310243389-96a5483213a8?q=80&w=500" 
    },
    { 
      id: 4, 
      name: "AMD Performance Sneakers", 
      price: "₹5,999", 
      tags: ["High-Traction", "Light"], 
      heat: 20,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=500" 
    }
  ]);

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/storefront');
        const data = await res.json();
        if (Array.isArray(data)) {
          const formattedProducts = data.map((p: any) => ({
            id: p.id,
            name: p.name,
            price: `₹${p.price.toLocaleString()}`,
            tags: p.tags ? p.tags.split(',').map((t: string) => t.trim()) : [],
            heat: Math.floor(Math.random() * 20) + 80 // Initial high match
          }));
          setProducts(formattedProducts);
        }
      } catch (e) {
        console.error("Storefront fetch failed:", e);
      }
    };

    const fetchContext = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/context');
        const data = await res.json();
        if (data) setContext(data);
      } catch (e) {
        console.error("Context fetch failed:", e);
      }
    };

    fetchInitial();
    fetchContext();
  }, []);

  const toggleNPU = async () => {
    setIsSearching(true);
    const next = !npuEnabled;
    try {
      await fetch('http://localhost:8000/api/v1/settings/npu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next })
      });
      const hwRes = await fetch('http://localhost:8000/api/v1/heatmap');
      const hwData = await hwRes.json();
      if (hwData && Array.isArray(hwData) && hwData.length > 0) {
        setLatency(hwData[0].inference_latency_ms);
      }
      setNpuEnabled(next);
    } catch (e) {
      console.error("NPU toggle failed: ", e);
    }
    setIsSearching(false);
  };

  const handleVibeSearch = async () => {
    if (!vibe.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/search/vibe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: vibe })
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        const formattedProducts = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: `₹${p.price.toLocaleString()}`,
          tags: p.tags ? p.tags.split(',').map((t: string) => t.trim()) : [],
          heat: Math.floor(Math.random() * 60) + 40
        }));
        setProducts(formattedProducts);
      }
    } catch (e) {
      console.error("Search failed: ", e);
    }
    setIsSearching(false);
  };

  useEffect(() => {
    let interval: any;
    if (npuEnabled) {
      interval = setInterval(async () => {
        try {
          const res = await fetch('http://localhost:8000/api/v1/heatmap');
          const data = await res.json();
          if (data && data.length > 0) {
            setLatency(data[0].inference_latency_ms);
          }
        } catch (e) {
          console.warn("Live monitoring failed:", e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [npuEnabled]);

  return (
    <div className="aura-root">
      {/* ── Context Banner ── */}
      <div className="context-banner">
        <MapPin size={16} />
        <span>
          {context.location} Status: {context.temperature_celsius}°C &amp; {context.weather_condition} •{' '}
          <strong>{context.current_event}</strong>
        </span>
      </div>

      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <h1>
            Aura<span className="accent">Retail</span>
            <span className="subtitle">AI</span>
          </h1>
        </div>

        <div className="npu-widget-wrap">
          <div className={`npu-widget ${npuEnabled ? 'active' : ''}`}>
            <div className="npu-icon-wrap">
              <Cpu size={20} className={npuEnabled ? 'pulse' : ''} />
            </div>
            <div className="npu-label">
              <span className="npu-title">AMD Ryzen™ AI</span>
              <span className={`npu-status ${npuEnabled ? 'on' : ''}`}>
                {npuEnabled ? 'XDNA™ ACCELERATED' : 'STANDBY'}
              </span>
            </div>
            <button className={`toggle-btn ${npuEnabled ? 'on' : ''}`} onClick={toggleNPU}>
              <motion.div
                className="toggle-thumb"
                animate={{ x: npuEnabled ? 22 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main Grid ── */}
      <main className="main-grid">
        {/* Left column — search + products */}
        <div className="col-left">
          {/* Vibe search */}
          <div className="search-bar-wrap">
            <Search className="search-icon" size={22} />
            <input
              className="search-input"
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVibeSearch()}
              placeholder="Tell me the vibe… e.g. 'breathable for a Nungambakkam meeting'"
            />
            <button className="search-go" onClick={handleVibeSearch} disabled={isSearching}>
              {isSearching ? <span className="search-loader" /> : 'Go'}
            </button>
          </div>

          {/* Product grid */}
          <div className="product-grid">
            {products.map((p, idx) => (
              <motion.div
                key={p.id}
                className="product-card"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08, type: 'spring', stiffness: 260, damping: 20 }}
              >
                <div className="relative h-56 bg-slate-50 rounded-[1.5rem] mb-5 overflow-hidden">
                  <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                  <div className="card-badge">
                    <Zap size={10} /> MATCH {p.heat}%
                  </div>
                  <div className="card-hover-overlay">
                    <button className="quick-add-btn">Quick Add</button>
                  </div>
                </div>
                <div className="card-body">
                  <div className="card-header">
                    <h3>{p.name}</h3>
                    <span className="card-price">{p.price}</span>
                  </div>
                  <div className="card-tags">
                    {p.tags.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {/* Heat bar */}
                  <div className="heat-bar-track">
                    <motion.div
                      className="heat-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${p.heat}%` }}
                      transition={{ delay: idx * 0.08 + 0.3, duration: 0.6 }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right column — dashboard */}
        <div className="col-right">
          {/* Latency card */}
          <div className="dash-card latency-card">
            <div className="dash-card-header">
              <Activity size={20} className="icon-rose" />
              <h2>Inference Latency</h2>
            </div>
            <div className="latency-value-wrap">
              <span className={`latency-num ${npuEnabled ? 'fast' : ''}`}>{latency}</span>
              <span className="latency-unit">ms</span>
            </div>
            <div className="latency-bar-track">
              <motion.div
                className="latency-bar-fill"
                animate={{
                  width: npuEnabled ? '7%' : '80%',
                  backgroundColor: npuEnabled ? '#0d9488' : '#f43f5e',
                }}
                transition={{ duration: 0.6 }}
              />
            </div>
            <p className="latency-label">
              {npuEnabled ? '🟢 NPU Active — Ultra-low latency' : '🔴 CPU Mode — Normal latency'}
            </p>
          </div>

          {/* Live context card */}
          <div className="dash-card context-card">
            <div className="context-glow" />
            <div className="dash-card-header">
              <Sun size={20} className="icon-amber" />
              <h2>Live Context</h2>
            </div>
            <ul className="context-list">
              <li>
                <span>Weather</span>
                <span className="context-value">
                  <Sun size={14} className="icon-amber" /> {context.temperature_celsius}°C
                </span>
              </li>
              <li>
                <span>Condition</span>
                <span className="context-value">
                  <Wind size={14} className="icon-sky" /> {context.weather_condition}
                </span>
              </li>
              <li className="highlight">
                <span>Event</span>
                <span className="context-value accent">{context.current_event}</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}