import { useState, useMemo } from "react";

const formatBRL = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const formatDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

const today = () => new Date().toISOString().slice(0, 10);
const monthStart = (ref) => { const d = ref || today(); return d.slice(0, 7) + "-01"; };
const monthEnd = (ref) => {
  const d = ref || today();
  const [y, m] = d.slice(0, 7).split("-").map(Number);
  return new Date(y, m, 0).toISOString().slice(0, 10);
};

const INITIAL_CONTAS = [
  { id: 1, nome: "Nubank",   cor: "#820AD1", icone: "💜" },
  { id: 2, nome: "Itaú",     cor: "#EC7000", icone: "🧡" },
  { id: 3, nome: "Carteira", cor: "#4ADE80", icone: "💵" },
];
const INITIAL_CAT_DESPESA = ["Alimentação","Transporte","Moradia","Saúde","Lazer","Educação","Vestuário","Outros"];
const INITIAL_CAT_RECEITA = ["Salário","Freelance","Investimentos","Presente","Outros"];
const INITIAL_TX = [
  { id:1, tipo:"receita",  descricao:"Salário",      valor:5000, categoria:"Salário",      data:"2026-04-01", contaId:2 },
  { id:2, tipo:"despesa",  descricao:"Aluguel",      valor:1200, categoria:"Moradia",      data:"2026-04-05", contaId:1 },
  { id:3, tipo:"despesa",  descricao:"Supermercado", valor:430,  categoria:"Alimentação",  data:"2026-04-07", contaId:1 },
  { id:4, tipo:"receita",  descricao:"Freelance",    valor:800,  categoria:"Freelance",    data:"2026-04-08", contaId:3 },
  { id:5, tipo:"despesa",  descricao:"Uber",         valor:45,   categoria:"Transporte",   data:"2026-04-09", contaId:1 },
  { id:6, tipo:"despesa",  descricao:"Farmácia",     valor:87,   categoria:"Saúde",        data:"2026-04-11", contaId:1 },
];

const CORES_CONTA  = ["#820AD1","#EC7000","#4ADE80","#60A5FA","#F472B6","#FBBF24","#34D399","#F87171"];
const CAT_COLORS   = ["#4ADE80","#60A5FA","#F472B6","#FBBF24","#A78BFA","#34D399","#FB923C","#818CF8"];
const ICONES_CONTA = ["🏦","💜","🧡","💚","💙","🏧","💳","💰"];

const INPUT = {
  width:"100%", background:"#0d0f14", border:"1px solid #1e2335", borderRadius:10,
  padding:"12px 14px", color:"#f0f0f0", fontFamily:"inherit", fontSize:14, outline:"none", boxSizing:"border-box",
};

export default function FinancasApp() {
  // ── data ──
  const [transacoes, setTransacoes] = useState(INITIAL_TX);
  const [contas,     setContas]     = useState(INITIAL_CONTAS);
  const [catDesp,    setCatDesp]    = useState(INITIAL_CAT_DESPESA);
  const [catRec,     setCatRec]     = useState(INITIAL_CAT_RECEITA);

  // ── filtros ──
  const refDate   = today();                          // today
  const [filtroInicio, setFiltroInicio] = useState(monthStart(refDate));
  const [filtroFim,    setFiltroFim]    = useState(refDate);          // padrão = hoje
  const [filtroConta,  setFiltroConta]  = useState("todas");
  const [periodoRapido, setPeriodoRapido] = useState("ate_hoje");     // "ate_hoje" | "mes_completo"

  const aplicarPeriodo = (tipo) => {
    setPeriodoRapido(tipo);
    const base = filtroInicio; // mantém o mês já escolhido
    if (tipo === "ate_hoje")     { setFiltroFim(refDate); }
    if (tipo === "mes_completo") { setFiltroFim(monthEnd(filtroInicio)); }
  };

  const handleInicioChange = (v) => {
    setFiltroInicio(v);
    if (periodoRapido === "ate_hoje")     setFiltroFim(refDate);
    if (periodoRapido === "mes_completo") setFiltroFim(monthEnd(v));
  };

  // ── modais ──
  const [modal, setModal] = useState(null); // null | "tx" | "contas" | "categorias"
  const [aba,   setAba]   = useState("resumo");

  // ── forms ──
  const blankTx = () => ({ tipo:"despesa", descricao:"", valor:"", categoria:"Outros", data:today(), contaId:contas[0]?.id, editId:null });
  const [form,      setForm]      = useState(blankTx());
  const [formConta, setFormConta] = useState({ editId:null, nome:"", cor:CORES_CONTA[0], icone:"🏦" });
  const [novacat,   setNovaCat]   = useState({ tipo:"despesa", nome:"", editNome:null });

  // ── derived ──
  const filtradas = useMemo(() =>
    transacoes
      .filter(t => t.data >= filtroInicio && t.data <= filtroFim)
      .filter(t => filtroConta === "todas" || t.contaId === filtroConta)
      .sort((a, b) => b.data.localeCompare(a.data)),
    [transacoes, filtroInicio, filtroFim, filtroConta]
  );

  const totalRec  = filtradas.filter(t=>t.tipo==="receita").reduce((s,t)=>s+t.valor,0);
  const totalDesp = filtradas.filter(t=>t.tipo==="despesa").reduce((s,t)=>s+t.valor,0);
  const saldo     = totalRec - totalDesp;

  const saldoPorConta = useMemo(() =>
    contas.map(c => {
      const tx  = transacoes.filter(t => t.contaId===c.id && t.data>=filtroInicio && t.data<=filtroFim);
      const rec = tx.filter(t=>t.tipo==="receita").reduce((s,t)=>s+t.valor,0);
      const des = tx.filter(t=>t.tipo==="despesa").reduce((s,t)=>s+t.valor,0);
      return {...c, saldo:rec-des, receitas:rec, despesas:des};
    }),
    [contas, transacoes, filtroInicio, filtroFim]
  );

  const porCategoria = useMemo(() => {
    const map = {};
    filtradas.filter(t=>t.tipo==="despesa").forEach(t=>{ map[t.categoria]=(map[t.categoria]||0)+t.valor; });
    return Object.entries(map).sort((a,b)=>b[1]-a[1]);
  }, [filtradas]);

  const getConta = id => contas.find(c=>c.id===id) || {nome:"?",cor:"#64748b",icone:"🏦"};

  // ── handlers TX ──
  const handleSaveTx = () => {
    if (!form.descricao || !form.valor) return;
    if (form.editId) {
      setTransacoes(prev=>prev.map(t=>t.id===form.editId?{...form,id:form.editId,valor:parseFloat(form.valor)}:t));
    } else {
      setTransacoes(prev=>[...prev,{...form,id:Date.now(),valor:parseFloat(form.valor)}]);
    }
    setModal(null); setForm(blankTx());
  };
  const handleEdit   = t => { setForm({...t,valor:String(t.valor),editId:t.id}); setModal("tx"); };
  const handleDelTx  = id => setTransacoes(prev=>prev.filter(t=>t.id!==id));

  // ── handlers CONTAS ──
  const handleSaveConta = () => {
    if (!formConta.nome) return;
    if (formConta.editId) {
      setContas(prev=>prev.map(c=>c.id===formConta.editId?{...formConta,id:formConta.editId}:c));
    } else {
      setContas(prev=>[...prev,{...formConta,id:Date.now()}]);
    }
    setFormConta({editId:null,nome:"",cor:CORES_CONTA[0],icone:"🏦"});
  };
  const handleEditConta = c => setFormConta({editId:c.id,nome:c.nome,cor:c.cor,icone:c.icone});
  const handleDelConta  = id => { setContas(prev=>prev.filter(c=>c.id!==id)); setTransacoes(prev=>prev.filter(t=>t.contaId!==id)); };

  // ── handlers CATEGORIAS ──
  const handleSaveCat = () => {
    if (!novacat.nome) return;
    const set = tipo => prev => {
      if (novacat.editNome) return prev.map(c=>c===novacat.editNome?novacat.nome:c);
      return [...prev.filter(c=>c!==novacat.nome), novacat.nome];
    };
    if (novacat.tipo==="despesa") setCatDesp(set("despesa"));
    else setCatRec(set("receita"));
    setNovaCat({tipo:novacat.tipo,nome:"",editNome:null});
  };
  const handleEditCat  = (tipo,nome) => setNovaCat({tipo,nome,editNome:nome});
  const handleDelCat   = (tipo,cat) => {
    if (tipo==="despesa") setCatDesp(prev=>prev.filter(c=>c!==cat));
    else setCatRec(prev=>prev.filter(c=>c!==cat));
  };

  // ── label período ──
  const periodoLabel = `${formatDate(filtroInicio)} → ${formatDate(filtroFim)}`;

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"#0f1117",minHeight:"100vh",color:"#f0f0f0",maxWidth:480,margin:"0 auto",paddingBottom:80}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>

      {/* ── HEADER ── */}
      <div style={{background:"linear-gradient(135deg,#1a1f2e,#0f1117)",padding:"24px 20px 18px",borderBottom:"1px solid #1e2335"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div style={{fontSize:11,color:"#64748b",letterSpacing:2,textTransform:"uppercase"}}>Minhas Finanças</div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setModal("contas")}     style={{background:"#1e2335",color:"#94a3b8",border:"none",borderRadius:10,width:38,height:38,fontSize:17,cursor:"pointer"}}>🏦</button>
            <button onClick={()=>setModal("categorias")} style={{background:"#1e2335",color:"#94a3b8",border:"none",borderRadius:10,width:38,height:38,fontSize:17,cursor:"pointer"}}>🏷️</button>
            <button onClick={()=>{setForm(blankTx());setModal("tx");}}
              style={{background:"#4ADE80",color:"#0f1117",border:"none",borderRadius:50,width:38,height:38,fontSize:22,cursor:"pointer",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
          </div>
        </div>

        {/* Período rápido */}
        <div style={{display:"flex",gap:8,marginBottom:14}}>
          {[["ate_hoje","📅 Início → Hoje"],["mes_completo","📆 Mês completo"]].map(([k,l])=>(
            <button key={k} onClick={()=>aplicarPeriodo(k)}
              style={{flex:1,padding:"8px 0",borderRadius:10,border:"none",fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",
                background:periodoRapido===k?"#4ADE80":"#1e2335",color:periodoRapido===k?"#0f1117":"#94a3b8"}}>
              {l}
            </button>
          ))}
        </div>

        {/* Datas customizáveis */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
          {[["De",filtroInicio,handleInicioChange],["Até",filtroFim,setFiltroFim]].map(([lbl,val,fn])=>(
            <div key={lbl} style={{background:"#141824",borderRadius:10,padding:"10px 12px",border:"1px solid #1e2335"}}>
              <div style={{fontSize:10,color:"#64748b",textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{lbl}</div>
              <input type="date" value={val} onChange={e=>{fn(e.target.value);setPeriodoRapido("custom");}}
                style={{background:"transparent",border:"none",color:"#f0f0f0",fontFamily:"'DM Mono',monospace",fontSize:13,outline:"none",width:"100%",cursor:"pointer"}}/>
            </div>
          ))}
        </div>

        {/* Saldo */}
        <div style={{background:"#141824",borderRadius:16,padding:"16px 20px",marginBottom:12,border:`2px solid ${saldo>=0?"#4ADE8030":"#F4727230"}`}}>
          <div style={{fontSize:11,color:"#64748b",letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>
            {filtroConta==="todas"?"Saldo do período":`Saldo — ${getConta(filtroConta).nome}`}
          </div>
          <div style={{fontSize:30,fontWeight:700,color:saldo>=0?"#4ADE80":"#F47272",fontFamily:"'DM Mono',monospace"}}>{formatBRL(saldo)}</div>
          <div style={{display:"flex",gap:16,marginTop:8}}>
            <span style={{fontSize:12,color:"#4ADE80"}}>↑ {formatBRL(totalRec)}</span>
            <span style={{fontSize:12,color:"#F47272"}}>↓ {formatBRL(totalDesp)}</span>
            <span style={{fontSize:11,color:"#475569",marginLeft:"auto"}}>{periodoLabel}</span>
          </div>
        </div>

        {/* Filtro conta */}
        <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:2}}>
          <button onClick={()=>setFiltroConta("todas")}
            style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:"none",fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",
              background:filtroConta==="todas"?"#4ADE80":"#1e2335",color:filtroConta==="todas"?"#0f1117":"#94a3b8"}}>
            Todas
          </button>
          {contas.map(c=>(
            <button key={c.id} onClick={()=>setFiltroConta(filtroConta===c.id?"todas":c.id)}
              style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:"none",fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",
                background:filtroConta===c.id?c.cor:"#1e2335",color:filtroConta===c.id?"#fff":"#94a3b8"}}>
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
      </div>

      {/* ── ABAS ── */}
      <div style={{display:"flex",borderBottom:"1px solid #1e2335"}}>
        {[["resumo","📊 Resumo"],["contas_det","🏦 Contas"],["historico","📋 Histórico"]].map(([a,l])=>(
          <button key={a} onClick={()=>setAba(a)}
            style={{flex:1,padding:"13px 0",background:"transparent",border:"none",color:aba===a?"#4ADE80":"#64748b",
              fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",
              borderBottom:aba===a?"2px solid #4ADE80":"2px solid transparent"}}>
            {l}
          </button>
        ))}
      </div>

      <div style={{padding:"20px 16px"}}>

        {/* RESUMO */}
        {aba==="resumo" && (
          <>
            <div style={{fontSize:12,color:"#64748b",letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>Despesas por categoria</div>
            {porCategoria.length===0
              ? <div style={{textAlign:"center",color:"#64748b",padding:40}}>Nenhuma despesa no período</div>
              : porCategoria.map(([cat,val],i)=>(
                <div key={cat} style={{marginBottom:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:13}}>
                    <span style={{color:"#cbd5e1"}}>{cat}</span>
                    <span style={{color:CAT_COLORS[i%CAT_COLORS.length],fontFamily:"'DM Mono',monospace",fontWeight:500}}>{formatBRL(val)}</span>
                  </div>
                  <div style={{background:"#1e2335",borderRadius:99,height:6}}>
                    <div style={{background:CAT_COLORS[i%CAT_COLORS.length],height:"100%",width:`${(val/totalDesp*100).toFixed(0)}%`,borderRadius:99,transition:"width .4s"}}/>
                  </div>
                </div>
              ))
            }
          </>
        )}

        {/* CONTAS */}
        {aba==="contas_det" && saldoPorConta.map(c=>(
          <div key={c.id} style={{background:"#141824",borderRadius:14,padding:"16px",marginBottom:12,border:`1px solid ${c.cor}40`}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
              <div style={{width:40,height:40,borderRadius:12,background:`${c.cor}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{c.icone}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:15}}>{c.nome}</div>
                <div style={{fontSize:11,color:"#64748b"}}>{periodoLabel}</div>
              </div>
              <div style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:17,color:c.saldo>=0?"#4ADE80":"#F47272"}}>{formatBRL(c.saldo)}</div>
            </div>
            <div style={{display:"flex",gap:10}}>
              <div style={{flex:1,background:"#0f1117",borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10,color:"#64748b",marginBottom:3}}>Receitas</div>
                <div style={{fontSize:13,color:"#4ADE80",fontFamily:"'DM Mono',monospace"}}>{formatBRL(c.receitas)}</div>
              </div>
              <div style={{flex:1,background:"#0f1117",borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:10,color:"#64748b",marginBottom:3}}>Despesas</div>
                <div style={{fontSize:13,color:"#F47272",fontFamily:"'DM Mono',monospace"}}>{formatBRL(c.despesas)}</div>
              </div>
            </div>
          </div>
        ))}

        {/* HISTÓRICO */}
        {aba==="historico" && (
          filtradas.length===0
            ? <div style={{textAlign:"center",color:"#64748b",padding:40}}>Nenhuma transação no período</div>
            : filtradas.map(t=>{
              const conta=getConta(t.contaId);
              return (
                <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 14px",background:"#141824",borderRadius:12,marginBottom:10,border:"1px solid #1e2335"}}>
                  <div style={{width:40,height:40,borderRadius:12,background:t.tipo==="receita"?"#4ADE8020":"#F4727220",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>
                    {t.tipo==="receita"?"💰":"💸"}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.descricao}</div>
                    <div style={{fontSize:11,color:"#64748b",marginTop:2}}>{t.categoria} · {formatDate(t.data)}</div>
                    <div style={{marginTop:4}}>
                      <span style={{background:`${conta.cor}25`,color:conta.cor,padding:"2px 8px",borderRadius:99,fontSize:10,fontWeight:600}}>{conta.icone} {conta.nome}</span>
                    </div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontFamily:"'DM Mono',monospace",fontWeight:600,fontSize:14,color:t.tipo==="receita"?"#4ADE80":"#F47272"}}>
                      {t.tipo==="receita"?"+":"-"}{formatBRL(t.valor)}
                    </div>
                    <div style={{display:"flex",gap:4,justifyContent:"flex-end",marginTop:4}}>
                      <button onClick={()=>handleEdit(t)}   style={{background:"none",border:"none",color:"#60A5FA",cursor:"pointer",fontSize:13}}>✎</button>
                      <button onClick={()=>handleDelTx(t.id)} style={{background:"none",border:"none",color:"#374151",cursor:"pointer",fontSize:13}}>✕</button>
                    </div>
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* ══════════════════════════════════
          MODAL TRANSAÇÃO
      ══════════════════════════════════ */}
      {modal==="tx" && (
        <Overlay onClose={()=>setModal(null)}>
          <ModalHeader title={form.editId?"Editar transação":"Nova transação"} onClose={()=>setModal(null)}/>

          <Toggle options={[{k:"despesa",l:"💸 Despesa"},{k:"receita",l:"💰 Receita"}]}
            value={form.tipo} onChange={v=>setForm(f=>({...f,tipo:v,categoria:"Outros"}))}
            activeColors={{despesa:"#F47272",receita:"#4ADE80"}}/>

          <Field label="Descrição"><input style={INPUT} type="text" placeholder="Ex: Supermercado" value={form.descricao} onChange={e=>setForm(f=>({...f,descricao:e.target.value}))}/></Field>
          <Field label="Valor (R$)"><input style={INPUT} type="number" placeholder="0,00" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))}/></Field>
          <Field label="Data"><input style={INPUT} type="date" value={form.data} onChange={e=>setForm(f=>({...f,data:e.target.value}))}/></Field>

          <Field label="Conta">
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {contas.map(c=>(
                <button key={c.id} onClick={()=>setForm(f=>({...f,contaId:c.id}))}
                  style={{padding:"7px 14px",borderRadius:99,border:"none",fontFamily:"inherit",fontSize:12,fontWeight:600,cursor:"pointer",
                    background:form.contaId===c.id?c.cor:"#1e2335",color:form.contaId===c.id?"#fff":"#94a3b8"}}>
                  {c.icone} {c.nome}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Categoria">
            <select style={INPUT} value={form.categoria} onChange={e=>setForm(f=>({...f,categoria:e.target.value}))}>
              {(form.tipo==="despesa"?catDesp:catRec).map(c=><option key={c}>{c}</option>)}
            </select>
          </Field>

          <SaveBtn onClick={handleSaveTx} label={form.editId?"Salvar alterações":"Salvar"}/>
        </Overlay>
      )}

      {/* ══════════════════════════════════
          MODAL CONTAS
      ══════════════════════════════════ */}
      {modal==="contas" && (
        <Overlay onClose={()=>setModal(null)}>
          <ModalHeader title="🏦 Gerenciar contas" onClose={()=>setModal(null)}/>

          {/* lista */}
          {contas.map(c=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:"#0f1117",borderRadius:12,marginBottom:10,border:`1px solid ${c.cor}40`}}>
              <div style={{width:36,height:36,borderRadius:10,background:`${c.cor}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{c.icone}</div>
              <div style={{flex:1,fontWeight:600,fontSize:14}}>{c.nome}</div>
              <div style={{width:14,height:14,borderRadius:99,background:c.cor,marginRight:4}}/>
              <button onClick={()=>handleEditConta(c)} style={{background:"none",border:"none",color:"#60A5FA",cursor:"pointer",fontSize:14,marginRight:2}}>✎</button>
              <button onClick={()=>handleDelConta(c.id)} style={{background:"none",border:"none",color:"#374151",cursor:"pointer",fontSize:16}}>✕</button>
            </div>
          ))}

          {/* form adicionar / editar */}
          <div style={{borderTop:"1px solid #1e2335",paddingTop:18,marginTop:4}}>
            <div style={{fontSize:12,color:"#64748b",marginBottom:12,fontWeight:600,textTransform:"uppercase",letterSpacing:1}}>
              {formConta.editId?"Editar conta":"Nova conta"}
            </div>
            <Field label="Nome">
              <input style={INPUT} placeholder="Nome da conta" value={formConta.nome} onChange={e=>setFormConta(p=>({...p,nome:e.target.value}))}/>
            </Field>
            <Field label="Ícone">
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {ICONES_CONTA.map(ic=>(
                  <button key={ic} onClick={()=>setFormConta(p=>({...p,icone:ic}))}
                    style={{width:38,height:38,borderRadius:10,border:formConta.icone===ic?"2px solid #4ADE80":"2px solid #1e2335",background:"#1e2335",fontSize:18,cursor:"pointer"}}>{ic}</button>
                ))}
              </div>
            </Field>
            <Field label="Cor">
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {CORES_CONTA.map(cor=>(
                  <button key={cor} onClick={()=>setFormConta(p=>({...p,cor}))}
                    style={{width:30,height:30,borderRadius:99,background:cor,border:formConta.cor===cor?"3px solid #fff":"3px solid transparent",cursor:"pointer"}}/>
                ))}
              </div>
            </Field>
            <div style={{display:"flex",gap:8}}>
              <SaveBtn onClick={handleSaveConta} label={formConta.editId?"Salvar alterações":"Adicionar conta"}/>
              {formConta.editId && (
                <button onClick={()=>setFormConta({editId:null,nome:"",cor:CORES_CONTA[0],icone:"🏦"})}
                  style={{padding:"13px 16px",background:"#1e2335",color:"#94a3b8",border:"none",borderRadius:12,fontFamily:"inherit",fontSize:14,cursor:"pointer"}}>
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </Overlay>
      )}

      {/* ══════════════════════════════════
          MODAL CATEGORIAS
      ══════════════════════════════════ */}
      {modal==="categorias" && (
        <Overlay onClose={()=>setModal(null)}>
          <ModalHeader title="🏷️ Editar categorias" onClose={()=>setModal(null)}/>

          {[["despesa","💸 Despesas",catDesp],["receita","💰 Receitas",catRec]].map(([tipo,label,cats])=>(
            <div key={tipo} style={{marginBottom:22}}>
              <div style={{fontSize:12,color:"#94a3b8",fontWeight:600,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>{label}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {cats.map(c=>(
                  <div key={c} style={{display:"flex",alignItems:"center",gap:4,background:"#1e2335",borderRadius:99,padding:"5px 10px 5px 14px"}}>
                    <span style={{fontSize:12,color:"#cbd5e1"}}>{c}</span>
                    <button onClick={()=>handleEditCat(tipo,c)}  style={{background:"none",border:"none",color:"#60A5FA",cursor:"pointer",fontSize:12,padding:"0 2px"}}>✎</button>
                    <button onClick={()=>handleDelCat(tipo,c)}   style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:12,padding:"0 2px"}}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{borderTop:"1px solid #1e2335",paddingTop:18}}>
            <div style={{fontSize:12,color:"#64748b",marginBottom:12,fontWeight:600,textTransform:"uppercase",letterSpacing:1}}>
              {novacat.editNome?"Editar categoria":"Nova categoria"}
            </div>
            <Toggle options={[{k:"despesa",l:"💸 Despesa"},{k:"receita",l:"💰 Receita"}]}
              value={novacat.tipo} onChange={v=>setNovaCat(p=>({...p,tipo:v}))}
              activeColors={{despesa:"#F47272",receita:"#4ADE80"}}/>
            <div style={{display:"flex",gap:8,marginTop:14}}>
              <input placeholder="Nome da categoria" value={novacat.nome} onChange={e=>setNovaCat(p=>({...p,nome:e.target.value}))}
                style={{...INPUT,flex:1}}/>
              <button onClick={handleSaveCat}
                style={{padding:"12px 18px",background:"#4ADE80",color:"#0f1117",border:"none",borderRadius:10,fontFamily:"inherit",fontSize:14,fontWeight:700,cursor:"pointer"}}>
                {novacat.editNome?"✓":"＋"}
              </button>
              {novacat.editNome && (
                <button onClick={()=>setNovaCat({tipo:novacat.tipo,nome:"",editNome:null})}
                  style={{padding:"12px 14px",background:"#1e2335",color:"#94a3b8",border:"none",borderRadius:10,fontFamily:"inherit",fontSize:14,cursor:"pointer"}}>
                  ✕
                </button>
              )}
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}

/* ── Shared sub-components ── */
function Overlay({children,onClose}) {
  return (
    <div style={{position:"fixed",inset:0,background:"#000000bb",display:"flex",alignItems:"flex-end",zIndex:100}} onClick={onClose}>
      <div style={{background:"#141824",width:"100%",maxWidth:480,margin:"0 auto",borderRadius:"20px 20px 0 0",
        padding:"24px 20px 40px",maxHeight:"90vh",overflowY:"auto",border:"1px solid #1e2335"}}
        onClick={e=>e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
function ModalHeader({title,onClose}) {
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
      <div style={{fontSize:16,fontWeight:700}}>{title}</div>
      <button onClick={onClose} style={{background:"#1e2335",border:"none",color:"#64748b",width:32,height:32,borderRadius:50,cursor:"pointer",fontSize:16}}>✕</button>
    </div>
  );
}
function Field({label,children}) {
  return (
    <div style={{marginBottom:14}}>
      <label style={{fontSize:11,color:"#64748b",letterSpacing:1,textTransform:"uppercase",display:"block",marginBottom:6}}>{label}</label>
      {children}
    </div>
  );
}
function Toggle({options,value,onChange,activeColors={}}) {
  return (
    <div style={{display:"grid",gridTemplateColumns:`repeat(${options.length},1fr)`,gap:8,marginBottom:18}}>
      {options.map(({k,l})=>(
        <button key={k} onClick={()=>onChange(k)}
          style={{padding:"10px 0",borderRadius:10,border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:600,
            background:value===k?(activeColors[k]||"#4ADE80"):"#1e2335",
            color:value===k?"#0f1117":"#64748b"}}>
          {l}
        </button>
      ))}
    </div>
  );
}
function SaveBtn({onClick,label}) {
  return (
    <button onClick={onClick} style={{flex:1,width:"100%",padding:"14px 0",background:"#4ADE80",color:"#0f1117",border:"none",borderRadius:12,
      fontFamily:"inherit",fontSize:15,fontWeight:700,cursor:"pointer"}}>
      {label}
    </button>
  );
}
