"use client";

import { useMemo, useState } from "react";
import { event } from "@/lib/gtag";

type Route = "catalog" | "product" | "cart" | "checkout";
type Product = {
  id: string;
  brand: string;
  name: string;
  price: number;
  image: string;
  description: string;
  sizes: number[];
};
type CartItem = { product: Product; size: number; quantity: number };

const PRODUCTS: Product[] = [
  ["adidas-ultraboost-5","adidas","Ultraboost 5",699,"Amortiguación premium para running diario."],
  ["adidas-supernova-rise-blue","adidas","Supernova Rise",499,"Comodidad y soporte para carreras diarias."],
  ["adidas-supernova-rise-purple","adidas","Supernova Rise",499,"Espuma Dreamstrike+ orientada a confort."],
  ["adidas-boston-12-white","adidas","Adizero Boston 12",659,"Modelo rápido para media y larga distancia."],
  ["adidas-boston-12-grey","adidas","Adizero Boston 12",659,"Entrenamiento veloz con gran respuesta."],
  ["nike-pegasus-41","Nike","Pegasus 41",649,"Running diario con ReactX y Air Zoom."],
  ["nike-vomero-18","Nike","Vomero 18",699,"Máxima amortiguación para uso diario."],
  ["nike-structure-26","Nike","Structure 26",629,"Mayor estabilidad para corredores."],
  ["nike-journey-run","Nike","Journey Run",429,"Pisada suave y cómoda para todos los días."],
  ["nike-revolution-8","Nike","Revolution 8",299,"Alternativa accesible para entrenamiento ligero."],
  ["asics-gel-nimbus-27","ASICS","GEL-NIMBUS 27",629,"Pisada suave y estable para alto kilometraje."],
  ["asics-novablast-5-white","ASICS","NOVABLAST 5",569,"Geometría orientada a rebote."],
  ["asics-novablast-5-black","ASICS","NOVABLAST 5",569,"Versión oscura con foco en training."],
  ["asics-magic-speed-4","ASICS","MAGIC SPEED 4",649,"Transición propulsiva y rápida."],
  ["asics-gt-2000-13","ASICS","GT-2000 13",589,"Soporte adaptativo y transición balanceada."],
  ["newbalance-1080v14","New Balance","Fresh Foam X 1080v14",699,"Amortiguación Fresh Foam X premium."],
  ["newbalance-880v15","New Balance","Fresh Foam X 880v15",629,"Runner cotidiano con upper estructurado."],
  ["newbalance-860v14","New Balance","Fresh Foam X 860v14",649,"Estabilidad y confort para alto kilometraje."],
  ["newbalance-fuelcell-rebel-v5","New Balance","FuelCell Rebel v5",599,"Perfil ligero y sensación rápida."],
  ["newbalance-more-v6","New Balance","Fresh Foam X More v6",679,"Max cushioning para comodidad extendida."]
].map(([id, brand, name, price, description]) => ({
  id: id as string,
  brand: brand as string,
  name: name as string,
  price: price as number,
  description: description as string,
  image: `/products/${id}.jpg`,
  sizes: [39,40,41,42,43,44]
}));

const fmt = (n:number)=> new Intl.NumberFormat("es-PE",{style:"currency",currency:"PEN",maximumFractionDigits:0}).format(n);

export default function Home() {
  const [route,setRoute] = useState<Route>("catalog");
  const [selectedProduct,setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize,setSelectedSize] = useState<number>(42);
  const [cart,setCart] = useState<CartItem[]>([]);
  const [search,setSearch] = useState("");
  const [addedOpen,setAddedOpen] = useState(false);
  const [thankYouOpen,setThankYouOpen] = useState(false);

  const filtered = useMemo(()=> PRODUCTS.filter(p => `${p.brand} ${p.name}`.toLowerCase().includes(search.toLowerCase())), [search]);
  const cartCount = cart.reduce((a,b)=>a+b.quantity,0);
  const subtotal = cart.reduce((a,b)=>a+b.quantity*b.product.price,0);
  const shipping = 19;
  const total = subtotal + (cart.length ? shipping : 0);

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0]);
    setRoute("product");
    event("select_item", { item_id: product.id, item_name: product.name, item_brand: product.brand });
  };

  const addToCart = () => {
    if (!selectedProduct) return;
    setCart(prev => {
      const found = prev.find(x => x.product.id === selectedProduct.id && x.size === selectedSize);
      if (found) return prev.map(x => x.product.id === selectedProduct.id && x.size === selectedSize ? {...x, quantity: x.quantity + 1} : x);
      return [...prev, { product: selectedProduct, size: selectedSize, quantity: 1 }];
    });
    event("add_to_cart", { currency: "PEN", value: selectedProduct.price, items: [{ item_id: selectedProduct.id, item_name: selectedProduct.name, item_brand: selectedProduct.brand }] });
    setAddedOpen(true);
  };

  const goCart = () => {
    setRoute("cart");
    setAddedOpen(false);
    event("view_cart", { items_in_cart: cartCount });
  };

  const goCheckout = () => {
    setRoute("checkout");
    event("begin_checkout", { currency: "PEN", value: total, items_in_cart: cartCount });
  };

  const finishPurchase = () => {
    event("purchase", { currency: "PEN", value: total, transaction_id: `order_${Date.now()}` });
    setThankYouOpen(true);
    setCart([]);
    setRoute("catalog");
  };

  return (
    <main style={{padding:16, maxWidth:1400, margin:"0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap", marginBottom:16}}>
        <div>
          <h1 style={{margin:"0 0 6px", fontSize:32}}>Sneaker Lab</h1>
          <p style={{margin:0,color:"#4b5563"}}>Lo último de las zapatillas en un solo lugar.</p>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setRoute("catalog")} style={primaryGhost}>Catálogo</button>
          <button onClick={goCart} style={primaryDark}>Carrito ({cartCount})</button>
        </div>
      </header>

      {route === "catalog" && (
        <>
          <section style={{background:"linear-gradient(135deg,#111827,#374151)",color:"white",padding:18,borderRadius:18,marginBottom:16}}>
            <strong style={{fontSize:22}}>Sneaker Lab: Lo último de las zapatillas en un solo lugar. Despachos a todo Perú</strong>
          </section>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar marca o modelo" style={inputStyle} />
          <section className="catalogGrid" style={gridStyle}>
            {filtered.map(product => (
              <article key={product.id} style={cardStyle}>
                <button onClick={()=>openProduct(product)} style={{all:"unset", cursor:"pointer"}}>
                  <img src={product.image} alt={product.name} style={{width:"100%",aspectRatio:"1/1",objectFit:"cover",display:"block"}} />
                </button>
                <div style={{padding:12}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#4f46e5"}}>{product.brand}</div>
                  <button onClick={()=>openProduct(product)} style={{all:"unset",cursor:"pointer",fontWeight:700,fontSize:18,lineHeight:1.2,display:"block",margin:"6px 0"}}>{product.name}</button>
                  <p style={{margin:"0 0 10px",color:"#6b7280",fontSize:14}}>{product.description}</p>
                  <strong style={{fontSize:20}}>{fmt(product.price)}</strong>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {route === "product" && selectedProduct && (
        <section style={{display:"grid",gridTemplateColumns:"minmax(0,1.1fr) minmax(300px,0.9fr)",gap:20}}>
          <div style={panelStyle}><img src={selectedProduct.image} alt={selectedProduct.name} style={{width:"100%",maxHeight:560,objectFit:"cover",borderRadius:16}} /></div>
          <div style={panelStyle}>
            <div style={{fontSize:12,fontWeight:700,color:"#4f46e5"}}>{selectedProduct.brand}</div>
            <h2 style={{margin:"8px 0",fontSize:34}}>{selectedProduct.name}</h2>
            <p style={{color:"#6b7280"}}>{selectedProduct.description}</p>
            <p style={{fontSize:32,fontWeight:800, margin:"8px 0 16px"}}>{fmt(selectedProduct.price)}</p>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
              {selectedProduct.sizes.map(size => <button key={size} onClick={()=>setSelectedSize(size)} style={{...sizeBtn, ...(selectedSize===size? sizeActive:{})}}>{size}</button>)}
            </div>
            <button onClick={addToCart} style={primaryDark}>Agregar al carrito</button>
          </div>
        </section>
      )}

      {route === "cart" && (
        <section style={{display:"grid",gridTemplateColumns:"minmax(0,2fr) minmax(280px,1fr)",gap:20}}>
          <div style={panelStyle}>
            <h2 style={{marginTop:0}}>Carrito</h2>
            {cart.length===0 ? <p>Tu carrito está vacío.</p> : cart.map(item => (
              <div key={`${item.product.id}-${item.size}`} style={{display:"grid",gridTemplateColumns:"80px 1fr auto",gap:12,alignItems:"center",padding:"12px 0",borderBottom:"1px solid #eee"}}>
                <img src={item.product.image} alt={item.product.name} style={{width:80,height:80,objectFit:"cover",borderRadius:10}} />
                <div><strong>{item.product.name}</strong><div style={{color:"#6b7280"}}>Talla {item.size} · Cantidad {item.quantity}</div></div>
                <strong>{fmt(item.product.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <aside style={panelStyle}>
            <h3 style={{marginTop:0}}>Resumen</h3>
            <div style={sumRow}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            <div style={sumRow}><span>Despacho</span><span>{fmt(cart.length?shipping:0)}</span></div>
            <div style={{...sumRow,fontWeight:700}}><span>Total</span><span>{fmt(total)}</span></div>
            <button onClick={goCheckout} disabled={!cart.length} style={{...primaryDark, width:"100%", opacity: cart.length?1:0.5}}>Ir a despacho y pago</button>
          </aside>
        </section>
      )}

      {route === "checkout" && (
        <section style={{display:"grid",gridTemplateColumns:"minmax(0,2fr) minmax(280px,1fr)",gap:20}}>
          <div style={panelStyle}>
            <h2 style={{marginTop:0}}>Despacho y pago</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}>
              <input style={inputStyle} placeholder="Nombre completo" />
              <input style={inputStyle} placeholder="Correo" />
              <input style={inputStyle} placeholder="Dirección" />
              <input style={inputStyle} placeholder="Distrito" />
            </div>
            <button onClick={finishPurchase} style={{...primaryDark, marginTop:16}}>Finalizar compra</button>
          </div>
          <aside style={panelStyle}>
            <h3 style={{marginTop:0}}>Tu orden</h3>
            <div style={sumRow}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            <div style={sumRow}><span>Despacho</span><span>{fmt(cart.length?shipping:0)}</span></div>
            <div style={{...sumRow,fontWeight:700}}><span>Total</span><span>{fmt(total)}</span></div>
          </aside>
        </section>
      )}

      {addedOpen && (
        <Overlay>
          <Modal>
            <h3 style={{marginTop:0}}>Producto agregado a carrito</h3>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <button onClick={()=>{setAddedOpen(false); setRoute("catalog");}} style={primaryGhost}>Seguir comprando</button>
              <button onClick={goCart} style={primaryDark}>Ir al carrito</button>
            </div>
          </Modal>
        </Overlay>
      )}

      {thankYouOpen && (
        <Overlay>
          <Modal>
            <h3 style={{marginTop:0}}>Gracias por tu compra</h3>
            <button onClick={()=>setThankYouOpen(false)} style={primaryDark}>Cerrar</button>
          </Modal>
        </Overlay>
      )}

      <style jsx>{`
        @media (max-width: 900px) {
          section[style*="grid-template-columns: minmax(0,1.1fr)"] ,
          section[style*="grid-template-columns: minmax(0,2fr)"] {
            display: block !important;
          }
        }
        @media (max-width: 700px) {
          .catalogGrid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
      `}</style>
    </main>
  );
}

function Overlay({children}:{children:React.ReactNode}) {
  return <div style={{position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"grid", placeItems:"center", padding:16, zIndex:50}}>{children}</div>;
}
function Modal({children}:{children:React.ReactNode}) {
  return <div style={{background:"white", borderRadius:18, padding:22, width:"100%", maxWidth:420}}>{children}</div>;
}

const gridStyle: React.CSSProperties = { display:"grid", gridTemplateColumns:"repeat(4, minmax(0, 1fr))", gap:16 };
const cardStyle: React.CSSProperties = { background:"white", borderRadius:18, overflow:"hidden", border:"1px solid #e5e7eb", boxShadow:"0 8px 24px rgba(0,0,0,0.06)" };
const panelStyle: React.CSSProperties = { background:"white", borderRadius:18, padding:18, border:"1px solid #e5e7eb" };
const inputStyle: React.CSSProperties = { width:"100%", padding:"12px 14px", borderRadius:12, border:"1px solid #d1d5db", marginBottom:16 };
const primaryDark: React.CSSProperties = { background:"#111827", color:"white", border:0, borderRadius:12, padding:"12px 16px", fontWeight:700, cursor:"pointer" };
const primaryGhost: React.CSSProperties = { background:"white", color:"#111827", border:"1px solid #d1d5db", borderRadius:12, padding:"12px 16px", fontWeight:700, cursor:"pointer" };
const sizeBtn: React.CSSProperties = { background:"white", border:"1px solid #d1d5db", borderRadius:10, padding:"10px 12px", cursor:"pointer" };
const sizeActive: React.CSSProperties = { background:"#111827", color:"white", borderColor:"#111827" };
const sumRow: React.CSSProperties = { display:"flex", justifyContent:"space-between", marginBottom:10 };
