import { useState, useMemo } from "react";

const formatBRL = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const formatDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

const TIPOS = ["Revisão","Troca de óleo","Pneus","Freios","Suspensão","Elétrica","Ar condicionado","Funilaria","Vidros","Documentação","Combustível","Outros"];

const INITIAL_FEITAS = [
  { id:1, tipo:"Troca de óleo", descricao:"Óleo 5W30 + filtro", valor:280, data:"2026-02-10", km:52340, oficina:"Auto Center João" },
  { id:2, tipo:"Pneus", descricao:"4 pneus Michelin aro 15", valor:1800, data:"2025-11-20", km:50100, oficina:"Pneus & Cia" },
  { id:3, tipo:"Revisão", descricao:"Revisão 50k km", valor:650, data:"2025-11-20", km:50000, oficina:"Concessionária XYZ" },
];

const INITIAL_PROXIMAS = [
  { id:1, tipo:"Troca de óleo", descricao:"Trocar a cada 10.000 km", kmAlerta:62340, dataAlerta:"2026-08-10", prioridade:"media" },
  { id:2, tipo:"Revisão", descricao:"Revisão dos 60k km", kmAlerta:60000, dataAlerta:"2026-11-01", prioridade:"baixa" },
  { id:3, tipo:"Freios", descricao:"Verificar pastilhas dianteiras", kmAlerta:55000, dataAlerta:"2026-05-01", prioridade:"alta" },
];

const PRIORIDADE = { alta: { cor:"#F47272", bg:"#F4727215", label:"Urgente" }, media: { cor:"#FBBF24", bg:"#FBBF2415", label:"Em breve" }, baixa: { cor:"#60A5FA", bg:"#60A5FA15", label:"Planejada" } };

export default function CarroApp() {
  const [feitas, setFeitas] = useState(INITIAL_FEITAS);
  const [proximas, setProximas] = useState(INITIAL_PROXIMAS);
  const [aba, setAba] = useState("proximas");
  const [modal, setModal] = useState(null); // null | "feita" | "proxima"
  const [kmAtual, setKmAtual] = useState(53200);
  const [editKm, setEditKm] = useState(false);

  const [formFeita, setFormFeita] = useState({ tipo:"Outros", descricao:"", valor:"", data: new Date().toISOString().slice(0,10), km:"", oficina:"" });
  const [formProxima, setFormProxima] = useState({ tipo:"Outros", descricao:"", kmAlerta:"", dataAlerta:"", prioridade:"media" });

  const totalGasto = feitas.reduce((s,t)=>s+t.valor,0);

  const handleAddFeita = () => {
    if (!formFeita.descricao || !formFeita.valor) return;
    setFeitas(prev=>[...prev,{...formFeita,id:Date.now(),valor:parseFloat(formFeita.valor),km:parseInt(formFeita.km)||0}].sort((a,b)=>b.data.localeCompare(a.data)));
    setModal(null);
    setFormFeita({ tipo:"Outros", descricao:"", valor:"", data: new Date().toISOString().slice(0,10), km:"", oficina:"" });
  };

  const handleAddProxima = () => {
    if (!formProxima.descricao) return;
    setProximas(prev=>[...prev,{...formProxima,id:Date.now(),kmAlerta:parseInt(formProxima.kmAlerta)||0}]);
    setModal(null);
    setFormProxima({ tipo:"Outros", descricao:"", kmAlerta:"", dataAlerta:"", prioridade:"media" });
  };

  const concluir = (item) => {
    setFeitas(prev=>[{id:Date.now(),tipo:item.tipo,descricao:item.descricao,valor:0,data:new Date().toISOString().slice(0,10),km:kmAtual,oficina:""},...prev]);
    setProximas(prev=>prev.filter(p=>p.id!==item.id));
  };

  const proximasOrdenadas = useMemo(()=>[...proximas].sort((a,b)=>{
    const pa = PRIORIDADE[a.prioridade], pb = PRIORIDADE[b.prioridade];
    const order = {alta:0,media:1,baixa:2};
    return order[a.prioridade]-order[b.prioridade];
  }),[proximas]);

  return (
    <div style={{ fontFamily:"'DM Sans', sans-serif", background:"#0d0f14", minHeight:"100vh", color:"#f0f0f0", maxWidth:480, margin:"0 auto", paddingBottom:80 }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#13161f,#0d0f14)", padding:"28px 20px 20px", borderBottom:"1px solid #1c2030" }}>
        <div style={{ fontSize:11, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginBottom:4 }}>Meu Carro</div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontSize:22, fontWeight:700 }}>🚗 Manutenções</div>
          <button onClick={()=>setModal(aba==="proximas"?"proxima":"feita")}
            style={{ background:"#60A5FA", color:"#0d0f14", border:"none", borderRadius:50, width:44, height:44, fontSize:24, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>+</button>
        </div>

        {/* KM + Total */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          <div style={{ background:"#141824", borderRadius:12, padding:"14px 16px", border:"1px solid #1c2030" }}>
            <div style={{ fontSize:10, color:"#64748b", letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>KM atual</div>
            {editKm ? (
              <input type="number" value={kmAtual} onChange={e=>setKmAtual(parseInt(e.target.value)||0)} onBlur={()=>setEditKm(false)} autoFocus
                style={{ background:"transparent", border:"none", color:"#60A5FA", fontFamily:"'DM Mono', monospace", fontSize:18, fontWeight:600, width:"100%", outline:"none" }}/>
            ) : (
              <div onClick={()=>setEditKm(true)} style={{ fontSize:18, fontWeight:600, color:"#60A5FA", fontFamily:"'DM Mono', monospace", cursor:"pointer" }}>
                {kmAtual.toLocaleString("pt-BR")} km ✎
              </div>
            )}
          </div>
          <div style={{ background:"#141824", borderRadius:12, padding:"14px 16px", border:"1px solid #1c2030" }}>
            <div style={{ fontSize:10, color:"#64748b", letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>Total gasto</div>
            <div style={{ fontSize:18, fontWeight:600, color:"#F47272", fontFamily:"'DM Mono', monospace" }}>{formatBRL(totalGasto)}</div>
          </div>
        </div>
      </div>

      {/* Abas */}
      <div style={{ display:"flex", borderBottom:"1px solid #1c2030", background:"#0d0f14" }}>
        {[["proximas","🔔 Próximas"],["historico","📋 Histórico"]].map(([a,l]) => (
          <button key={a} onClick={()=>setAba(a)}
            style={{ flex:1, padding:"14px 0", background:"transparent", border:"none", color: aba===a ? "#60A5FA" : "#64748b",
              fontFamily:"inherit", fontSize:13, fontWeight:600, cursor:"pointer",
              borderBottom: aba===a ? "2px solid #60A5FA" : "2px solid transparent", transition:"all .2s" }}>
            {l}
          </button>
        ))}
      </div>

      <div style={{ padding:"20px 16px" }}>
        {aba === "proximas" && (
          <>
            {proximasOrdenadas.length === 0 ? (
              <div style={{ textAlign:"center", color:"#64748b", padding:40, fontSize:14 }}>Nenhuma manutenção pendente 🎉</div>
            ) : proximasOrdenadas.map(item => {
              const p = PRIORIDADE[item.prioridade];
              const kmFaltam = item.kmAlerta - kmAtual;
              return (
                <div key={item.id} style={{ background:"#141824", borderRadius:14, padding:"16px", marginBottom:12, border:`1px solid ${p.cor}40` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                    <div>
                      <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>{item.tipo}</div>
                      <div style={{ fontSize:12, color:"#94a3b8" }}>{item.descricao}</div>
                    </div>
                    <span style={{ background:p.bg, color:p.cor, fontSize:10, fontWeight:700, padding:"4px 10px", borderRadius:99, letterSpacing:0.5, whiteSpace:"nowrap" }}>{p.label}</span>
                  </div>
                  <div style={{ display:"flex", gap:12, marginBottom:12, flexWrap:"wrap" }}>
                    {item.kmAlerta > 0 && <div style={{ fontSize:11, color:"#64748b" }}>🔢 {item.kmAlerta.toLocaleString("pt-BR")} km {kmFaltam > 0 ? <span style={{color:p.cor}}>({kmFaltam.toLocaleString("pt-BR")} km restantes)</span> : <span style={{color:"#F47272"}}>(já passou!)</span>}</div>}
                    {item.dataAlerta && <div style={{ fontSize:11, color:"#64748b" }}>📅 {formatDate(item.dataAlerta)}</div>}
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={()=>concluir(item)} style={{ flex:1, padding:"8px 0", background:"#60A5FA20", color:"#60A5FA", border:"1px solid #60A5FA40", borderRadius:8, fontFamily:"inherit", fontSize:12, fontWeight:600, cursor:"pointer" }}>✓ Marcar como feita</button>
                    <button onClick={()=>setProximas(prev=>prev.filter(p=>p.id!==item.id))} style={{ padding:"8px 14px", background:"transparent", color:"#374151", border:"1px solid #1c2030", borderRadius:8, fontFamily:"inherit", fontSize:12, cursor:"pointer" }}>✕</button>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {aba === "historico" && (
          <>
            {feitas.length === 0 ? (
              <div style={{ textAlign:"center", color:"#64748b", padding:40, fontSize:14 }}>Nenhuma manutenção registrada</div>
            ) : feitas.sort((a,b)=>b.data.localeCompare(a.data)).map(t => (
              <div key={t.id} style={{ display:"flex", gap:14, padding:"14px 16px", background:"#141824", borderRadius:12, marginBottom:10, border:"1px solid #1c2030" }}>
                <div style={{ width:40, height:40, borderRadius:12, background:"#60A5FA15", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>🔧</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:14, marginBottom:3, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{t.tipo}</div>
                  <div style={{ fontSize:11, color:"#64748b", marginBottom:2 }}>{t.descricao}</div>
                  <div style={{ fontSize:11, color:"#64748b" }}>{formatDate(t.data)} {t.km>0 && `· ${t.km.toLocaleString("pt-BR")} km`} {t.oficina && `· ${t.oficina}`}</div>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontFamily:"'DM Mono', monospace", fontWeight:600, fontSize:14, color:"#F47272" }}>{t.valor>0?formatBRL(t.valor):"—"}</div>
                  <button onClick={()=>setFeitas(prev=>prev.filter(f=>f.id!==t.id))} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:12, marginTop:4 }}>✕</button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Modal Manutenção Feita */}
      {modal === "feita" && (
        <div style={{ position:"fixed", inset:0, background:"#000000bb", display:"flex", alignItems:"flex-end", zIndex:100 }} onClick={()=>setModal(null)}>
          <div style={{ background:"#141824", width:"100%", maxWidth:480, margin:"0 auto", borderRadius:"20px 20px 0 0", padding:"24px 20px 36px", border:"1px solid #1c2030", maxHeight:"85vh", overflowY:"auto" }} onClick={e=>e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <div style={{ fontSize:16, fontWeight:700 }}>🔧 Manutenção feita</div>
              <button onClick={()=>setModal(null)} style={{ background:"#1c2030", border:"none", color:"#64748b", width:32, height:32, borderRadius:50, cursor:"pointer", fontSize:16 }}>✕</button>
            </div>
            {[
              { label:"Tipo", key:"tipo", type:"select", options:TIPOS },
              { label:"Descrição", key:"descricao", type:"text", placeholder:"Ex: Troca de óleo 5W30" },
              { label:"Valor (R$)", key:"valor", type:"number", placeholder:"0,00" },
              { label:"Data", key:"data", type:"date" },
              { label:"KM no momento", key:"km", type:"number", placeholder:"Ex: 52340" },
              { label:"Oficina / Local", key:"oficina", type:"text", placeholder:"Ex: Auto Center João" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:14 }}>
                <label style={{ fontSize:11, color:"#64748b", letterSpacing:1, textTransform:"uppercase", display:"block", marginBottom:6 }}>{f.label}</label>
                {f.type === "select" ? (
                  <select value={formFeita[f.key]} onChange={e=>setFormFeita(p=>({...p,[f.key]:e.target.value}))}
                    style={{ width:"100%", background:"#0d0f14", border:"1px solid #1c2030", borderRadius:10, padding:"12px 14px", color:"#f0f0f0", fontFamily:"inherit", fontSize:14, outline:"none" }}>
                    {f.options.map(o=><option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type} placeholder={f.placeholder} value={formFeita[f.key]}
                    onChange={e=>setFormFeita(p=>({...p,[f.key]:e.target.value}))}
                    style={{ width:"100%", background:"#0d0f14", border:"1px solid #1c2030", borderRadius:10, padding:"12px 14px", color:"#f0f0f0", fontFamily:"inherit", fontSize:14, outline:"none", boxSizing:"border-box" }}/>
                )}
              </div>
            ))}
            <button onClick={handleAddFeita} style={{ width:"100%", padding:"14px 0", background:"#60A5FA", color:"#0d0f14", border:"none", borderRadius:12, fontFamily:"inherit", fontSize:15, fontWeight:700, cursor:"pointer" }}>Salvar</button>
          </div>
        </div>
      )}

      {/* Modal Próxima Manutenção */}
      {modal === "proxima" && (
        <div style={{ position:"fixed", inset:0, background:"#000000bb", display:"flex", alignItems:"flex-end", zIndex:100 }} onClick={()=>setModal(null)}>
          <div style={{ background:"#141824", width:"100%", maxWidth:480, margin:"0 auto", borderRadius:"20px 20px 0 0", padding:"24px 20px 36px", border:"1px solid #1c2030", maxHeight:"85vh", overflowY:"auto" }} onClick={e=>e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <div style={{ fontSize:16, fontWeight:700 }}>🔔 Próxima manutenção</div>
              <button onClick={()=>setModal(null)} style={{ background:"#1c2030", border:"none", color:"#64748b", width:32, height:32, borderRadius:50, cursor:"pointer", fontSize:16 }}>✕</button>
            </div>
            {[
              { label:"Tipo", key:"tipo", type:"select", options:TIPOS },
              { label:"Descrição", key:"descricao", type:"text", placeholder:"Ex: Revisão dos 60k km" },
              { label:"KM alerta", key:"kmAlerta", type:"number", placeholder:"Ex: 60000" },
              { label:"Data limite", key:"dataAlerta", type:"date" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:14 }}>
                <label style={{ fontSize:11, color:"#64748b", letterSpacing:1, textTransform:"uppercase", display:"block", marginBottom:6 }}>{f.label}</label>
                {f.type === "select" ? (
                  <select value={formProxima[f.key]} onChange={e=>setFormProxima(p=>({...p,[f.key]:e.target.value}))}
                    style={{ width:"100%", background:"#0d0f14", border:"1px solid #1c2030", borderRadius:10, padding:"12px 14px", color:"#f0f0f0", fontFamily:"inherit", fontSize:14, outline:"none" }}>
                    {f.options.map(o=><option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type} placeholder={f.placeholder} value={formProxima[f.key]}
                    onChange={e=>setFormProxima(p=>({...p,[f.key]:e.target.value}))}
                    style={{ width:"100%", background:"#0d0f14", border:"1px solid #1c2030", borderRadius:10, padding:"12px 14px", color:"#f0f0f0", fontFamily:"inherit", fontSize:14, outline:"none", boxSizing:"border-box" }}/>
                )}
              </div>
            ))}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:11, color:"#64748b", letterSpacing:1, textTransform:"uppercase", display:"block", marginBottom:8 }}>Prioridade</label>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                {Object.entries(PRIORIDADE).map(([k,v])=>(
                  <button key={k} onClick={()=>setFormProxima(p=>({...p,prioridade:k}))}
                    style={{ padding:"10px 0", borderRadius:10, border:`1px solid ${formProxima.prioridade===k?v.cor:"#1c2030"}`,
                      background: formProxima.prioridade===k ? v.bg : "transparent",
                      color: formProxima.prioridade===k ? v.cor : "#64748b", fontFamily:"inherit", fontSize:12, fontWeight:600, cursor:"pointer" }}>
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleAddProxima} style={{ width:"100%", padding:"14px 0", background:"#60A5FA", color:"#0d0f14", border:"none", borderRadius:12, fontFamily:"inherit", fontSize:15, fontWeight:700, cursor:"pointer" }}>Salvar</button>
          </div>
        </div>
      )}
    </div>
  );
}
